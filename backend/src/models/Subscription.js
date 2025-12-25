const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Subscription name is required"],
      trim: true,
      maxlength: 100,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
    },
    currency: {
      type: String,
      default: "USD",
      maxlength: 3,
    },
    billingCycle: {
      type: String,
      enum: ["weekly", "monthly", "quarterly", "yearly"],
      default: "monthly",
    },
    startDate: {
      type: Date,
      required: true,
    },
    nextBillingDate: {
      type: Date,
    },
    // Trial info
    isTrial: {
      type: Boolean,
      default: false,
    },
    trialEndDate: {
      type: Date,
    },
    // Cancellation
    cancellationDate: {
      type: Date,
    },
    cancellationReason: {
      type: String,
    },
    // Reminder
    reminderEnabled: {
      type: Boolean,
      default: true,
    },
    reminderDaysBefore: {
      type: Number,
      default: 7,
    },
    // Linked account
    linkedAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
    },
    // Service info
    serviceUrl: {
      type: String,
    },
    serviceLogo: {
      type: String,
    },
    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
    // UI
    color: {
      type: String,
      default: "#6C63FF",
    },
    icon: {
      type: String,
      default: "repeat",
    },
    // Notes
    notes: {
      type: String,
      maxlength: 500,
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

// Virtual for monthly cost
subscriptionSchema.virtual("monthlyCost").get(function () {
  switch (this.billingCycle) {
    case "weekly":
      return this.amount * 4.33;
    case "monthly":
      return this.amount;
    case "quarterly":
      return this.amount / 3;
    case "yearly":
      return this.amount / 12;
    default:
      return this.amount;
  }
});

// Virtual for yearly cost
subscriptionSchema.virtual("yearlyCost").get(function () {
  switch (this.billingCycle) {
    case "weekly":
      return this.amount * 52;
    case "monthly":
      return this.amount * 12;
    case "quarterly":
      return this.amount * 4;
    case "yearly":
      return this.amount;
    default:
      return this.amount * 12;
  }
});

// Indexes
subscriptionSchema.index({ user: 1 });
subscriptionSchema.index({ nextBillingDate: 1 });
subscriptionSchema.index({ clientId: 1 });

module.exports = mongoose.model("Subscription", subscriptionSchema);
