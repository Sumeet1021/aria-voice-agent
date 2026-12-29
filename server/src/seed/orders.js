
const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = require("../config/db");
const Order = require("../models/Order");

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const demoOrders = [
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
    expectedDelivery: "Today by 6 PM",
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
    expectedDelivery: "Delivered",
    deliveredAt: daysAgo(14),
  },
  {
    orderId: "ORD-103",
    customerName: "Ananya Patel",
    phoneLast4: "1177",
    products: [
      { name: "Green Tea Face Wash", quantity: 1 },
      { name: "Toner", quantity: 1 },
    ],
    totalAmount: 850,
    paymentMethod: "COD",
    status: "Processing",
    expectedDelivery: "Estimated in 3–5 business days",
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
    expectedDelivery: "Delivered",
    deliveredAt: daysAgo(3),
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
    expectedDelivery: "Delivered",
    deliveredAt: daysAgo(1),
  },
];

const seedOrders = async () => {
  try {
    await connectDB();

    for (const order of demoOrders) {
      await Order.updateOne(
        { orderId: order.orderId },
        { $set: order },
        { upsert: true }
      );
    }

    console.log("Six demo orders added successfully!");
  } catch (error) {
    console.error("Error adding demo orders:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedOrders();
