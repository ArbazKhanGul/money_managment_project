const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Budget name is required"],
      trim: true,
      maxlength: 100,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    amount: {
      type: Number,
      required: [true, "Budget amount is required"],
      min: [0.01, "Amount must be at least 0.01"],
    },
    spent: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "USD",
      maxlength: 3,
    },
    period: {
      type: String,
      enum: ["weekly", "biweekly", "monthly", "quarterly", "yearly", "custom"],
      default: "monthly",
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    // Settings
    rollover: {
      type: Boolean,
      default: false,
    },
    rolloverAmount: {
      type: Number,
      default: 0,
    },
    alertThreshold: {
      type: Number,
      default: 80, // percentage
      min: 0,
      max: 100,
    },
    alertSent: {
      type: Boolean,
      default: false,
    },
    // Color for UI
    color: {
      type: String,
      default: "#6C63FF",
    },
    icon: {
      type: String,
      default: "wallet",
    },
    // Status
    isActive: {
      type: Boolean,
      default: true,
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
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for remaining amount
budgetSchema.virtual("remaining").get(function () {
  return Math.max(0, this.amount - this.spent);
});

// Virtual for percentage spent
budgetSchema.virtual("percentageSpent").get(function () {
  if (this.amount === 0) return 0;
  return Math.round((this.spent / this.amount) * 100);
});

// Virtual for status
budgetSchema.virtual("status").get(function () {
  const percentage = this.percentageSpent;
  if (percentage >= 100) return "exceeded";
  if (percentage >= this.alertThreshold) return "warning";
  return "on_track";
});

// Indexes
budgetSchema.index({ user: 1, startDate: -1 });
budgetSchema.index({ category: 1 });
budgetSchema.index({ clientId: 1 });

module.exports = mongoose.model("Budget", budgetSchema);
