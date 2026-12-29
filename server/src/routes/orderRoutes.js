
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");

const requireToolSecret = require("../middleware/requireToolSecret");

// Protect all order endpoints
router.use(requireToolSecret);

// Verify customer details and get order information
router.post("/lookup", async (req, res) => {
  try {
    const { orderId, phoneLast4 } = req.body;

    if (!orderId || !phoneLast4) {
      return res.status(400).json({
        success: false,
        message: "Order ID and last four phone digits are required.",
      });
    }

    if (!/^\d{4}$/.test(phoneLast4)) {
      return res.status(400).json({
        success: false,
        message: "Please provide exactly four phone digits.",
      });
    }

    const order = await Order.findOne({
      orderId: orderId.trim().toUpperCase(),
      phoneLast4,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found or customer verification failed.",
      });
    }

    return res.status(200).json({
      success: true,
      verified: true,
      order: {
        orderId: order.orderId,
        customerName: order.customerName,
        products: order.products,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        status: order.status,
        courier: order.courier,
        trackingId: order.trackingId,
        expectedDelivery: order.expectedDelivery,
        deliveredAt: order.deliveredAt,
      },
    });
  } catch (error) {
    console.error("Order lookup error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to look up the order right now.",
    });
  }
});

// Cancel an order after verifying customer details
router.post("/cancel", async (req, res) => {
  try {
    const { orderId, phoneLast4, confirmed } = req.body;

    // Require explicit customer confirmation
    const isConfirmed =
  confirmed === true ||
  (typeof confirmed === "string" &&
    confirmed.trim().toLowerCase() === "true");

if (!isConfirmed) {
      return res.status(400).json({
        success: false,
        message: "Customer confirmation is required before cancelling the order.",
      });
    }

    if (!orderId || !phoneLast4) {
      return res.status(400).json({
        success: false,
        message: "Order ID and last four phone digits are required.",
      });
    }

    if (!/^\d{4}$/.test(phoneLast4)) {
      return res.status(400).json({
        success: false,
        message: "Please provide exactly four phone digits.",
      });
    }

    const order = await Order.findOne({
      orderId: orderId.trim().toUpperCase(),
      phoneLast4,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found or customer verification failed.",
      });
    }

    // Only Processing orders can be cancelled
    if (order.status !== "Processing") {
      return res.status(400).json({
        success: false,
        message: `This order cannot be cancelled because its status is ${order.status}.`,
      });
    }

    order.status = "Cancelled";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully.",
      order: {
        orderId: order.orderId,
        customerName: order.customerName,
        status: order.status,
      },
    });
  } catch (error) {
    console.error("Order cancellation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel the order right now.",
    });
  }
});

module.exports = router;
