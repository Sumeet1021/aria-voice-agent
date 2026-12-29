
require("dotenv").config();
const mongoose = require("mongoose");
const Order = require("./src/models/Order");

const sampleOrders = [
  {
    orderId: "ORD-101",
    customerName: "Priya Sharma",
    phoneLast4: "4321",
    products: [{ name: "Vitamin C Serum (30ml)", quantity: 1 }],
    totalAmount: 699,
    paymentMethod: "Prepaid",
    status: "Out for Delivery",
    courier: "BlueDart",
    trackingId: "BD-982103",
    expectedDelivery: "By 6 PM today",
  },
  {
    orderId: "ORD-102",
    customerName: "Rahul Verma",
    phoneLast4: "8890",
    products: [{ name: "Hydrating Sunscreen SPF 50", quantity: 1 }],
    totalAmount: 499,
    paymentMethod: "Prepaid",
    status: "Delivered",
    courier: "Delhivery",
    trackingId: "DL-441029",
    expectedDelivery: "",
    deliveredAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
  },
  {
    orderId: "ORD-103",
    customerName: "Ananya Patel",
    phoneLast4: "1177",
    products: [
      { name: "Green Tea Face Wash", quantity: 1 },
      { name: "Green Tea Toner", quantity: 1 },
    ],
    totalAmount: 850,
    paymentMethod: "COD",
    status: "Processing",
  },
  {
    orderId: "ORD-104",
    customerName: "Karan Mehta",
    phoneLast4: "5602",
    products: [{ name: "Night Repair Cream", quantity: 1 }],
    totalAmount: 1250,
    paymentMethod: "Prepaid",
    status: "Delivered",
    courier: "BlueDart",
    trackingId: "BD-982377",
    deliveredAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    orderId: "ORD-105",
    customerName: "Sneha Iyer",
    phoneLast4: "7345",
    products: [{ name: "Skincare Gift Box", quantity: 1 }],
    totalAmount: 2799,
    paymentMethod: "Prepaid",
    status: "Shipped",
    courier: "Delhivery",
    trackingId: "DL-441506",
    expectedDelivery: "In 2 days",
  },
  {
    orderId: "ORD-106",
    customerName: "Imran Khan",
    phoneLast4: "2468",
    products: [{ name: "Rose Toner (glass bottle)", quantity: 1 }],
    totalAmount: 450,
    paymentMethod: "COD",
    status: "Delivered",
    courier: "BlueDart",
    trackingId: "BD-982410",
    deliveredAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
];

async function seedOrders() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const order of sampleOrders) {
      await Order.findOneAndUpdate(
        { orderId: order.orderId },
        { $set: order },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Six Aura Skincare demo orders are ready!");
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedOrders();
