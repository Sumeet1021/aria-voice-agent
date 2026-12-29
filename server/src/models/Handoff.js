const mongoose = require("mongoose");

const handoffSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      default: "Unknown",
      trim: true,
    },
    orderId: {
      type: String,
      default: "",
      trim: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    conversationSummary: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Resolved"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Handoff", handoffSchema);