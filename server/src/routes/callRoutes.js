const express = require("express");
const router = express.Router();

const Call = require("../models/Call");
const {
  enrichBolnaExecution,
} = require("../services/bolnaExecutionService");

// Save a browser call record and start background enrichment.
router.post("/", async (req, res) => {
  try {
    const {
      callId,
      customerName,
      orderId,
      intent,
      language,
      transcript,
      toolsUsed,
      verified,
      resolution,
      handoff,
      sentiment,
      summary,
      durationSeconds,
    } = req.body;

    if (
      !callId ||
      typeof callId !== "string" ||
      callId.length > 200 ||
      !Array.isArray(transcript)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid call ID and transcript are required.",
      });
    }

    const call = await Call.create({
      callId,
      customerName,
      orderId,
      intent,
      language,
      transcript,
      toolsUsed,
      verified,
      resolution,
      handoff,
      sentiment,
      summary,
      durationSeconds,
    });

    // Enrich after saving. Do not make the browser wait for Bolna.
    setImmediate(() => {
      enrichBolnaExecution(callId).catch((error) => {
        console.error("Background enrichment error:", error.message);
      });
    });

    return res.status(201).json({
      success: true,
      message: "Call record saved. Bolna enrichment started.",
      call,
    });
  } catch (error) {
    console.error("Call record error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save call record.",
    });
  }
});

// Get call history.
router.get("/", async (req, res) => {
  try {
    const calls = await Call.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: calls.length,
      calls,
    });
  } catch (error) {
    console.error("Call history error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch call history.",
    });
  }
});
// Get one call record by its call ID.
router.get("/:callId", async (req, res) => {
  try {
    const callId = String(req.params.callId || "").trim();

    if (!callId || callId.length > 200) {
      return res.status(400).json({
        success: false,
        message: "Invalid call ID.",
      });
    }

    const call = await Call.findOne({ callId });

    if (!call) {
      return res.status(404).json({
        success: false,
        message: "Call record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      call,
    });
  } catch (error) {
    console.error("Call details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch call details.",
    });
  }
});
module.exports = router;