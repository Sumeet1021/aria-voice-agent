const express = require("express");
const router = express.Router();

const Call = require("../models/Call");

// Save a call record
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

    if (!callId || !Array.isArray(transcript)) {
      return res.status(400).json({
        success: false,
        message: "Call ID and transcript are required.",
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

    return res.status(201).json({
      success: true,
      message: "Call record saved successfully.",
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

// Get call history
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

module.exports = router;