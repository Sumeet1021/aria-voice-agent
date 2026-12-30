const express = require("express");
const router = express.Router();

const Call = require("../models/Call");
const Handoff = require("../models/Handoff");

// Public, read-only dashboard data.
// Do not expose customer phone numbers or conversation transcripts.

router.get("/calls", async (req, res) => {
  try {
    const calls = await Call.find()
      .select("callId intent resolution createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: calls.length,
      calls,
    });
  } catch (error) {
    console.error("Dashboard calls error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard calls.",
    });
  }
});

router.get("/handoffs", async (req, res) => {
  try {
    const handoffs = await Handoff.find()
      .select("reason status createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: handoffs.length,
      handoffs,
    });
  } catch (error) {
    console.error("Dashboard handoffs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard handoffs.",
    });
  }
});

module.exports = router;