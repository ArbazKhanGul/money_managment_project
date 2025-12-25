const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "expense_added",
        "expense_updated",
        "expense_deleted",
        "payment_received",
        "payment_sent",
        "group_created",
        "group_joined",
        "group_left",
        "group_deleted",
        "bill_due",
        "bill_overdue",
        "budget_alert",
        "budget_exceeded",
        "goal_achieved",
        "goal_reminder",
        "subscription_renewal",
        "friend_request",
        "friend_accepted",
        "settlement_reminder",
        "weekly_summary",
        "monthly_report",
        "system",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: 200,
    },
    message: {
      type: String,
      required: true,
      maxlength: 500,
    },
    // Related entities
    relatedExpense: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Expense",
    },
    relatedGroup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
    },
    relatedPayment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
    },
    relatedBill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bill",
    },
    relatedBudget: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Budget",
    },
    relatedGoal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Goal",
    },
    relatedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Status
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
    },
    // Action URL
    actionUrl: {
      type: String,
    },
    // Priority
    priority: {
      type: String,
      enum: ["low", "normal", "high"],
      default: "normal",
    },
    // Extras
    data: {
      type: mongoose.Schema.Types.Mixed,
    },
    // Sync
    clientId: {
      type: String,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, isRead: 1 });
notificationSchema.index({ clientId: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
