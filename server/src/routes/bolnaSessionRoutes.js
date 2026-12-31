
const express = require("express");
const router = express.Router();

// Basic in-memory rate limit: 5 session requests per IP per minute.
const sessionRequests = new Map();

router.post("/", async (req, res) => {
  try {
    // Only accept calls initiated from an approved frontend.
    const origin = req.get("origin");

    const allowedOrigins = (
      process.env.ALLOWED_ORIGINS || "http://localhost:5173"
    )
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (!origin || !allowedOrigins.includes(origin)) {
      return res.status(403).json({
        success: false,
        message: "This website is not allowed to start calls.",
      });
    }

    // Limit repeated session creation.
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();

    const recentRequests = (sessionRequests.get(ip) || []).filter(
      (time) => now - time < 60_000
    );

    if (recentRequests.length >= 5) {
      res.set("Retry-After", "60");

      return res.status(429).json({
        success: false,
        message: "Too many call attempts. Please try again shortly.",
      });
    }

    recentRequests.push(now);
    sessionRequests.set(ip, recentRequests);

    // Select the agent using an allowlisted voice name.
    // The browser never supplies an arbitrary Bolna agent ID.
    const selectedVoice = String(req.query.voice || "tripti").toLowerCase();

    if (!["tripti", "kabir"].includes(selectedVoice)) {
      return res.status(400).json({
        success: false,
        message: "Invalid voice selection.",
      });
    }

    const agentId =
      selectedVoice === "kabir"
        ? process.env.BOLNA_AGENT_ID_KABIR
        : process.env.BOLNA_AGENT_ID;

    if (!process.env.BOLNA_API_KEY || !agentId) {
      return res.status(503).json({
        success: false,
        message: "Voice service is not configured yet.",
      });
    }

    // Keep only the supported dynamic voice settings.
    const incomingUserData = req.body?.user_data || {};
    console.log("Aria settings received:", {
  tone: incomingUserData.aria_tone,
  language: incomingUserData.aria_language,
  replyLength: incomingUserData.aria_reply_length,
  customInstructionsPresent:
    typeof incomingUserData.aria_custom_instructions === "string",
});

    const validTones = ["Friendly", "Formal", "Empathetic"];
    const validLanguages = [
      "Auto-detect",
      "English",
      "Hindi",
      "Hinglish",
    ];
    const validReplyLengths = ["Short", "Detailed"];

    const userData = {};

    if (validTones.includes(incomingUserData.aria_tone)) {
      userData.aria_tone = incomingUserData.aria_tone;
    }

    if (validLanguages.includes(incomingUserData.aria_language)) {
      userData.aria_language = incomingUserData.aria_language;
    }

    if (validReplyLengths.includes(incomingUserData.aria_reply_length)) {
      userData.aria_reply_length = incomingUserData.aria_reply_length;
    }

    if (typeof incomingUserData.aria_custom_instructions === "string") {
      userData.aria_custom_instructions =
        incomingUserData.aria_custom_instructions.slice(0, 500);
    }

    // Ask Bolna to create a session for the selected agent.
    const bolnaResponse = await fetch(
      "https://api.bolna.ai/web-call/session",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.BOLNA_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          agent_id: agentId,
          ...(Object.keys(userData).length > 0
            ? { user_data: userData }
            : {}),
        }),
      }
    );

    const responseText = await bolnaResponse.text();

    let responseData;

    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = {
        message: "Bolna returned an unreadable response.",
      };
    }

    return res.status(bolnaResponse.status).json(responseData);
  } catch (error) {
    console.error("Bolna session error:", error.message);

    return res.status(502).json({
      success: false,
      message: "Unable to connect to the voice service. Please try again.",
    });
  }
});

module.exports = router;
