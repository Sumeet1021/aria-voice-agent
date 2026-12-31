const Call = require("../models/Call");

const API_BASE = "https://api.bolna.ai";

const TERMINAL_STATUSES = new Set([
  "completed",
  "no-answer",
  "busy",
  "failed",
  "canceled",
  "stopped",
  "error",
  "balance-low",
]);

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function getExtractionEntries(extractedData = {}) {
  const entries = [];

  for (const [category, fields] of Object.entries(extractedData)) {
    if (!fields || typeof fields !== "object") continue;

    for (const [name, result] of Object.entries(fields)) {
      const value =
        result && typeof result === "object"
          ? result.objective ?? result.subjective
          : result;

      if (value !== undefined && value !== null && value !== "") {
        entries.push({
          label: `${category} ${name}`.toLowerCase(),
          value,
        });
      }
    }
  }

  return entries;
}

function findExtraction(entries, pattern) {
  return entries.find((entry) => pattern.test(entry.label))?.value;
}

function normalizeBoolean(value) {
  if (typeof value === "boolean") return value;

  return ["yes", "true", "verified", "resolved", "1"].includes(
    String(value).trim().toLowerCase()
  );
}

function normalizeVerificationStatus(value) {
  const status = String(value || "").trim().toLowerCase();

  if (status === "yes") return "Yes";
  if (status === "no") return "No";

  if (status === "not applicable" || status === "not_applicable") {
    return "Not Applicable";
  }

  return null;
}

function normalizeResolution(value) {
  const outcome = String(value || "").trim().toLowerCase();

  if (outcome.startsWith("resolved")) return "Resolved";
  if (outcome.startsWith("unresolved")) return "Unresolved";
  if (outcome.startsWith("transferred")) return "Transferred";
  if (outcome.startsWith("in progress")) return "In Progress";

  return null;
}

function normalizeLanguage(value) {
  const language = String(value || "").toLowerCase();

  if (language.includes("hinglish")) return "Hinglish";
  if (language.includes("hindi")) return "Hindi";
  if (language.includes("english")) return "English";

  return null;
}

function normalizeSpeaker(role) {
  const value = String(role || "").toLowerCase();

  if (value === "user" || value === "customer") return "Customer";
  if (value === "assistant" || value === "agent") return "Aria";
  if (value === "system") return "System";

  return null;
}
function inferIntentFromText(transcript = [], summary = "") {
  const transcriptText = transcript
    .map((item) => item.message || "")
    .join(" ");

  const text = `${transcriptText} ${summary}`.toLowerCase();

  const intentRules = [
    {
      intent: "Damaged or Defective Product",
      pattern: /\b(damaged|damage|broken|cracked|leaking|defective|wrong item|missing item)\b/,
    },
    {
      intent: "Order Cancellation",
      pattern: /\b(cancel|cancellation|cancel my order|stop my order)\b/,
    },
    {
      intent: "Return or Refund",
      pattern: /\b(return|refund|money back|exchange)\b/,
    },
    {
      intent: "Order Status",
      pattern: /\b(order status|where is my order|tracking|track my order|shipment status|out for delivery|shipped)\b/,
    },
    {
      intent: "Delivery Policy",
      pattern: /\b(delivery policy|shipping charge|delivery charge|free shipping|free delivery|delivery time|how long.*deliver)\b/,
    },
    {
      intent: "Product Review",
      pattern: /\b(review|rating|feedback|rate this product)\b/,
    },
    {
      intent: "Medical Advice",
      pattern: /\b(medicine|medication|prescription|dermatologist|diagnosis|medical advice)\b/,
    },
    {
      intent: "Product Information",
      pattern: /\b(ingredients|ingredient|how to use|benefits|product details)\b/,
    },
  ];

  for (const rule of intentRules) {
    if (rule.pattern.test(text)) {
      return rule.intent;
    }
  }

  return "Unknown";
}
function getMessageTimestamp(item, callStartAt) {
  if (item.ts) {
    const date = new Date(item.ts);
    if (!Number.isNaN(date.getTime())) return date;
  }

  if (
    typeof item.ts_ms === "number" &&
    callStartAt
  ) {
    const start = new Date(callStartAt);

    if (!Number.isNaN(start.getTime())) {
      return new Date(start.getTime() + item.ts_ms);
    }
  }

  return undefined;
}

async function getCompletedExecution(executionId) {
  const apiKey = process.env.BOLNA_API_KEY;

  if (!apiKey) {
    throw new Error("BOLNA_API_KEY is not configured.");
  }

  for (let attempt = 1; attempt <= 8; attempt += 1) {
    const response = await fetch(
      `${API_BASE}/executions/${encodeURIComponent(executionId)}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (response.status === 404 && attempt < 8) {
      await sleep(5000);
      continue;
    }

    if (!response.ok) {
      throw new Error(
        `Bolna execution API returned HTTP ${response.status}.`
      );
    }

    const execution = await response.json();

    if (TERMINAL_STATUSES.has(execution.status)) {
      return execution;
    }

    if (attempt < 8) {
      await sleep(5000);
    }
  }

  return null;
}

async function enrichBolnaExecution(executionId) {
  try {
    // Wait until Bolna finishes its post-call processing.
    const execution = await getCompletedExecution(executionId);

    if (!execution) {
      console.warn("Bolna execution enrichment timed out:", executionId);
      return;
    }

    // Get structured transcript and tool-call information.
    const debugResponse = await fetch(
      `${API_BASE}/executions/${encodeURIComponent(executionId)}/debug`,
      {
        headers: {
          Authorization: `Bearer ${process.env.BOLNA_API_KEY}`,
        },
        signal: AbortSignal.timeout(20000),
      }
    );

    let debug = {};

    if (debugResponse.ok) {
      debug = await debugResponse.json();
    }

    const progression = debug.progression || {};
    const rawTranscript = Array.isArray(progression.transcript)
      ? progression.transcript
      : [];

    const structuredTranscript = rawTranscript
      .filter((item) => item.kind === "message" && item.text)
      .map((item) => {
        const speaker = normalizeSpeaker(item.role);

        if (!speaker) return null;

        const message = {
          speaker,
          message: String(item.text).trim(),
        };

        const timestamp = getMessageTimestamp(
          item,
          progression.call_start_at
        );

        if (timestamp) {
          message.timestamp = timestamp;
        }

        return message;
      })
      .filter(Boolean);

    const toolNames = [
      ...rawTranscript.map((item) => item.tool_name),
      ...(Array.isArray(debug.logs)
        ? debug.logs.map((item) => item.tool_name)
        : []),
    ].filter(
      (name) => typeof name === "string" && name.trim()
    );

    const toolsUsed = [...new Set(toolNames)];

    const extractedData = getExtractionEntries(
      execution.extracted_data || {}
    );

    const update = {};

    if (structuredTranscript.length > 0) {
      update.transcript = structuredTranscript;
    }

    if (toolsUsed.length > 0) {
      update.toolsUsed = toolsUsed;
    }

    if (Number.isFinite(Number(execution.conversation_duration))) {
      update.durationSeconds = Number(execution.conversation_duration);
    }

    const summary =
      execution.summary ||
      execution.extracted_data?.General?.["Call Summary"]?.subjective;

    if (typeof summary === "string" && summary.trim()) {
      update.summary = summary.trim();
    }

    const customerName = findExtraction(
      extractedData,
      /customer.*name|customer name/
    );

    const orderId = findExtraction(
      extractedData,
      /order.*id|order number/
    );

    const intent = findExtraction(
      extractedData,
      /intent|reason for call/
    );

    const language = normalizeLanguage(
      findExtraction(extractedData, /language/)
    );

 const verificationStatusRaw = findExtraction(
  extractedData,
  /verification status|verification/
);

const callOutcomeRaw = findExtraction(
  extractedData,
  /call outcome|outcome/
);

    const sentiment = findExtraction(
      extractedData,
      /sentiment/
    );

    if (typeof customerName === "string" && customerName.trim()) {
      update.customerName = customerName.trim();
    }

    if (
      typeof orderId === "string" &&
      /^ORD-\d+$/i.test(orderId.trim())
    ) {
      update.orderId = orderId.trim().toUpperCase();
    }

   const inferredIntent = inferIntentFromText(
  structuredTranscript,
  summary || ""
);

if (
  typeof intent === "string" &&
  intent.trim() &&
  intent.trim().toLowerCase() !== "unknown"
) {
  update.intent = intent.trim();
} else if (inferredIntent !== "Unknown") {
  update.intent = inferredIntent;
}
    if (language) update.language = language;

   const verificationStatus =
  normalizeVerificationStatus(verificationStatusRaw);

if (verificationStatus) {
  update.verificationStatus = verificationStatus;
  update.verified = verificationStatus === "Yes";
}

const resolution = normalizeResolution(callOutcomeRaw);

if (resolution) {
  update.resolution = resolution;

  if (resolution === "Transferred") {
    update.handoff = true;
  }
}

    if (
      ["Positive", "Neutral", "Negative"].includes(sentiment)
    ) {
      update.sentiment = sentiment;
    }

    const handoffRequested =
  toolsUsed.some((toolName) =>
    toolName.includes("transfer_to_human")
  ) ||
  execution.termination_reason === "call_transferred";

    if (handoffRequested) {
      update.handoff = true;
      update.resolution = "Transferred";
    }

    const savedCall = await Call.findOneAndUpdate(
      { callId: executionId },
      { $set: update },
      { new: true }
    );

    if (savedCall) {
      console.log("Bolna execution enriched:", executionId);
    }
  } catch (error) {
    console.error(
      "Bolna execution enrichment failed:",
      error.message
    );
  }
}

module.exports = { enrichBolnaExecution };