const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Account name is required"],
      trim: true,
      maxlength: 100,
    },
    type: {
      type: String,
      enum: [
        "checking",
        "savings",
        "credit_card",
        "cash",
        "investment",
        "loan",
        "crypto",
        "other",
      ],
      default: "checking",
    },
    balance: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "USD",
      maxlength: 3,
    },
    // Bank info
    institutionName: {
      type: String,
      maxlength: 100,
    },
    institutionLogo: {
      type: String,
    },
    accountNumberLast4: {
      type: String,
      maxlength: 4,
    },
    // Plaid integration
    plaidAccountId: {
      type: String,
    },
    plaidAccessToken: {
      type: String,
      select: false,
    },
    plaidItemId: {
      type: String,
    },
    // Credit card specific
    creditLimit: {
      type: Number,
    },
    interestRate: {
      type: Number,
    },
    dueDate: {
      type: Number, // day of month
    },
    // Settings
    includeInNetWorth: {
      type: Boolean,
      default: true,
    },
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
      default: "credit-card",
    },
    // Sync
    lastSyncAt: {
      type: Date,
    },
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

// Virtual for available credit
accountSchema.virtual("availableCredit").get(function () {
  if (this.type !== "credit_card" || !this.creditLimit) return null;
  return this.creditLimit - Math.abs(this.balance);
});

// Indexes
accountSchema.index({ user: 1 });
accountSchema.index({ plaidAccountId: 1 });
accountSchema.index({ clientId: 1 });

module.exports = mongoose.model("Account", accountSchema);
