
const express = require("express");
const router = express.Router();

const Call = require("../models/Call");
const Handoff = require("../models/Handoff");

// Public, read-only dashboard data.
// Do not expose customer phone numbers or conversation transcripts.

// Fetch call history
router.get("/calls", async (req, res) => {
  try {
    const calls = await Call.find()
      .select("callId customerName intent resolution createdAt")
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
      message: "Unable to fetch call history.",
    });
  }
});

// Fetch handoff information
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
      message: "Unable to fetch handoff requests.",
    });
  }
});

// Fetch top customer query reasons
router.get("/top-reasons", async (req, res) => {
  try {
    const reasons = await Call.aggregate([
      {
        $match: {
          intent: {
            $nin: ["Unknown", "", null],
          },
        },
      },
      {
        $group: {
          _id: "$intent",
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      reasons: reasons.map((item) => ({
        intent: item._id,
        count: item.count,
      })),
    });
  } catch (error) {
    console.error("Dashboard top reasons error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch top customer query reasons.",
    });
  }
});

// Fetch calls needing follow-up
router.get("/follow-ups", async (req, res) => {
  try {
    const followUps = await Call.find({
      $or: [
        { resolution: "Unresolved" },
        { resolution: "Transferred" },
        { resolution: "In Progress" },
        { handoff: true },
      ],
    })
      .select(
        "callId customerName orderId intent resolution handoff summary createdAt"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: followUps.length,
      followUps,
    });
  } catch (error) {
    console.error("Dashboard follow-ups error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch calls needing follow-up.",
    });
  }
});

module.exports = router;
