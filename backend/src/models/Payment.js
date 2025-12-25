const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    fromUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    toUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be at least 0.01"],
    },
    currency: {
      type: String,
      default: "USD",
      maxlength: 3,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    method: {
      type: String,
      enum: [
        "cash",
        "venmo",
        "paypal",
        "bank_transfer",
        "upi",
        "zelle",
        "apple_pay",
        "google_pay",
        "crypto",
        "other",
      ],
      default: "cash",
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "cancelled"],
      default: "completed",
    },
    notes: {
      type: String,
      maxlength: 500,
    },
    proofUrl: {
      type: String,
    },
    // External payment reference
    externalId: {
      type: String,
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
paymentSchema.index({ fromUser: 1, date: -1 });
paymentSchema.index({ toUser: 1, date: -1 });
paymentSchema.index({ group: 1 });
paymentSchema.index({ clientId: 1 });

module.exports = mongoose.model("Payment", paymentSchema);
