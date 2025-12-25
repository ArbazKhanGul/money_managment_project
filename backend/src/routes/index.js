const express = require("express");
const router = express.Router();

// Import all routes
const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const groupRoutes = require("./groupRoutes");
const expenseRoutes = require("./expenseRoutes");
const transactionRoutes = require("./transactionRoutes");
const budgetRoutes = require("./budgetRoutes");
const goalRoutes = require("./goalRoutes");
const accountRoutes = require("./accountRoutes");
const paymentRoutes = require("./paymentRoutes");
const billRoutes = require("./billRoutes");
const subscriptionRoutes = require("./subscriptionRoutes");
const categoryRoutes = require("./categoryRoutes");
const notificationRoutes = require("./notificationRoutes");
const syncRoutes = require("./syncRoutes");

// Mount routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/groups", groupRoutes);
router.use("/expenses", expenseRoutes);
router.use("/transactions", transactionRoutes);
router.use("/budgets", budgetRoutes);
router.use("/goals", goalRoutes);
router.use("/accounts", accountRoutes);
router.use("/payments", paymentRoutes);
router.use("/bills", billRoutes);
router.use("/subscriptions", subscriptionRoutes);
router.use("/categories", categoryRoutes);
router.use("/notifications", notificationRoutes);
router.use("/sync", syncRoutes);

module.exports = router;
