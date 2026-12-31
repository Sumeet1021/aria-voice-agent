
const express = require("express");
const router = express.Router();

const Handoff = require("../models/Handoff");
const requireToolSecret = require("../middleware/requireToolSecret");

// Protect all handoff endpoints
router.use(requireToolSecret);

// Create a human handoff request
router.post("/", async (req, res) => {
  console.log("Handoff POST request received.");

  try {
    const {
      customerName,
      orderId,
      reason,
      conversationSummary,
    } = req.body;

    console.log("Handoff request details:", {
      customerName: customerName || "Unknown",
      orderId: orderId || "Not provided",
      reason: reason || "Not provided",
      hasConversationSummary: Boolean(conversationSummary),
    });

    if (!reason || !conversationSummary) {
      console.log("Handoff rejected: Required fields missing.");

      return res.status(400).json({
        success: false,
        message: "Reason and conversation summary are required.",
      });
    }

    const handoff = await Handoff.create({
      customerName: customerName || "Unknown",
      orderId: orderId || "",
      reason,
      conversationSummary,
    });

    console.log(
      "Handoff saved successfully. MongoDB ID:",
      handoff._id
    );

    return res.status(201).json({
      success: true,
      message: "Human handoff request created successfully.",
      handoff,
    });
  } catch (error) {
    console.error("Handoff creation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create handoff request right now.",
    });
  }
});

// Get all human handoff requests
router.get("/", async (req, res) => {
  try {
    const handoffs = await Handoff.find().sort({ createdAt: -1 });

    console.log("Handoff records fetched:", handoffs.length);

    return res.status(200).json({
      success: true,
      count: handoffs.length,
      handoffs,
    });
  } catch (error) {
    console.error("Handoff retrieval error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch handoff requests.",
    });
  }
});

module.exports = router;
