const mongoose = require("mongoose");

const balanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    friend: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
    },
    // Positive = friend owes user, Negative = user owes friend
    amount: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "USD",
      maxlength: 3,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index
balanceSchema.index({ user: 1, friend: 1, group: 1 }, { unique: true });
balanceSchema.index({ user: 1 });
balanceSchema.index({ friend: 1 });

module.exports = mongoose.model("Balance", balanceSchema);
