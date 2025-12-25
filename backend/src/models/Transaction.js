const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 255,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
    },
    type: {
      type: String,
      enum: ["income", "expense", "transfer"],
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    currency: {
      type: String,
      default: "USD",
      maxlength: 3,
    },
    // Merchant info
    merchantName: {
      type: String,
      maxlength: 255,
    },
    merchantLogo: {
      type: String,
    },
    // Additional info
    notes: {
      type: String,
      maxlength: 1000,
    },
    receiptUrl: {
      type: String,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    // Location
    location: {
      type: String,
      maxlength: 255,
    },
    latitude: {
      type: Number,
    },
    longitude: {
      type: Number,
    },
    // Bank integration
    externalId: {
      type: String,
    },
    isPending: {
      type: Boolean,
      default: false,
    },
    // Recurring
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringFrequency: {
      type: String,
      enum: ["daily", "weekly", "biweekly", "monthly", "yearly"],
    },
    // Transfer specific
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
    },
    // Sync
    clientId: {
      type: String,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ account: 1 });
transactionSchema.index({ category: 1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ clientId: 1 });
transactionSchema.index({ updatedAt: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
