const mongoose = require("mongoose");

const billSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Bill name is required"],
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
    dueDate: {
      type: Date,
      required: true,
    },
    frequency: {
      type: String,
      enum: [
        "one_time",
        "weekly",
        "biweekly",
        "monthly",
        "quarterly",
        "yearly",
      ],
      default: "monthly",
    },
    // Reminder settings
    reminderDays: {
      type: Number,
      default: 3,
    },
    reminderEnabled: {
      type: Boolean,
      default: true,
    },
    // Auto-pay
    autoPay: {
      type: Boolean,
      default: false,
    },
    linkedAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
    },
    // Tracking
    nextDueDate: {
      type: Date,
    },
    lastPaidDate: {
      type: Date,
    },
    lastPaidAmount: {
      type: Number,
    },
    // Payee info
    payeeName: {
      type: String,
      maxlength: 100,
    },
    payeeAccountNumber: {
      type: String,
      maxlength: 50,
    },
    // Status
    isPaid: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // UI
    color: {
      type: String,
      default: "#FF6584",
    },
    icon: {
      type: String,
      default: "file-text",
    },
    // Notes
    notes: {
      type: String,
      maxlength: 500,
    },
    // Payment history
    paymentHistory: [
      {
        amount: Number,
        date: { type: Date, default: Date.now },
        note: String,
      },
    ],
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

// Virtual for days until due
billSchema.virtual("daysUntilDue").get(function () {
  if (!this.nextDueDate) return null;
  const today = new Date();
  const due = new Date(this.nextDueDate);
  const diffTime = due - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for status
billSchema.virtual("status").get(function () {
  const days = this.daysUntilDue;
  if (days === null) return "unknown";
  if (days < 0) return "overdue";
  if (days <= 3) return "due_soon";
  return "upcoming";
});

// Indexes
billSchema.index({ user: 1, nextDueDate: 1 });
billSchema.index({ clientId: 1 });

module.exports = mongoose.model("Bill", billSchema);
