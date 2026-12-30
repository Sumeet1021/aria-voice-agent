const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./src/config/db");
const orderRoutes = require("./src/routes/orderRoutes");
const handoffRoutes = require("./src/routes/handoffRoutes");
const callRoutes = require("./src/routes/callRoutes");
const bolnaSessionRoutes = require("./src/routes/bolnaSessionRoutes");
const bolnaVoicePreviewRoutes = require("./src/routes/bolnaVoicePreviewRoutes");
const dashboardRoutes = require("./src/routes/dashboardRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Basic API route
app.get("/", (req, res) => {
  res.json({
    message: "Aria AI Voice Agent API is running!"
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "Aria API is healthy!"
  });
});

// Order routes
app.use("/api/orders", orderRoutes);

// Human handoff routes
app.use("/api/handoffs", handoffRoutes);

// Call history routes
app.use("/api/calls", callRoutes);
app.use("/api/bolna-session", bolnaSessionRoutes);
app.use("/api/bolna-voice-previews", bolnaVoicePreviewRoutes);
app.use("/api/dashboard", dashboardRoutes);
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();