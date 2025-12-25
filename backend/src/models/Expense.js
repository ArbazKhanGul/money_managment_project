const mongoose = require("mongoose");

const expenseSplitSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  percentage: {
    type: Number,
  },
  shares: {
    type: Number,
  },
  isPaid: {
    type: Boolean,
    default: false,
  },
  paidAt: {
    type: Date,
  },
});

const expenseSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 255,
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
      required: [true, "Date is required"],
      default: Date.now,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Split information
    splitMethod: {
      type: String,
      enum: ["equal", "unequal", "percentage", "shares"],
      default: "equal",
    },
    splits: [expenseSplitSchema],
    // Additional info
    notes: {
      type: String,
      maxlength: 1000,
    },
    receiptUrl: {
      type: String,
    },
    receiptThumbnailUrl: {
      type: String,
    },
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
    // Recurring
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringFrequency: {
      type: String,
      enum: ["daily", "weekly", "biweekly", "monthly", "yearly"],
    },
    recurringEndDate: {
      type: Date,
    },
    parentExpense: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Expense",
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
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
expenseSchema.index({ group: 1, date: -1 });
expenseSchema.index({ paidBy: 1 });
expenseSchema.index({ createdBy: 1 });
expenseSchema.index({ "splits.user": 1 });
expenseSchema.index({ date: -1 });
expenseSchema.index({ clientId: 1 });
expenseSchema.index({ updatedAt: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
