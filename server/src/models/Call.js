const mongoose = require("mongoose");

const callSchema = new mongoose.Schema(
  {
    callId: {
      type: String,
      required: true,
      unique: true,
    },
    customerName: {
      type: String,
      default: "Unknown",
    },
    orderId: {
      type: String,
      default: "",
    },
    intent: {
      type: String,
      default: "Unknown",
    },
    language: {
      type: String,
      enum: ["English", "Hindi", "Hinglish", "Unknown"],
      default: "Unknown",
    },
    transcript: [
      {
        speaker: {
          type: String,
          enum: ["Customer", "Aria", "System"],
          required: true,
        },
        message: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    toolsUsed: {
      type: [String],
      default: [],
    },
    verified: {
      type: Boolean,
      default: false,
    },

    verificationStatus: {
  type: String,
  enum: ["Yes", "No", "Not Applicable", "Unknown"],
  default: "Unknown",
},
    resolution: {
      type: String,
      enum: ["Resolved", "Unresolved", "Transferred", "In Progress"],
      default: "In Progress",
    },
    handoff: {
      type: Boolean,
      default: false,
    },
    sentiment: {
      type: String,
      enum: ["Positive", "Neutral", "Negative", "Unknown"],
      default: "Unknown",
    },
    summary: {
      type: String,
      default: "",
    },
    durationSeconds: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Call", callSchema);