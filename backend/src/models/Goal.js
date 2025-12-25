const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Goal name is required"],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      maxlength: 500,
    },
    targetAmount: {
      type: Number,
      required: [true, "Target amount is required"],
      min: [0.01, "Target must be at least 0.01"],
    },
    currentAmount: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "USD",
      maxlength: 3,
    },
    deadline: {
      type: Date,
    },
    category: {
      type: String,
      enum: [
        "emergency",
        "vacation",
        "car",
        "house",
        "education",
        "retirement",
        "wedding",
        "gadget",
        "other",
      ],
      default: "other",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    // Auto-save settings
    autoSaveEnabled: {
      type: Boolean,
      default: false,
    },
    autoSaveAmount: {
      type: Number,
    },
    autoSaveFrequency: {
      type: String,
      enum: ["daily", "weekly", "biweekly", "monthly"],
    },
    linkedAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
    },
    // Status
    isAchieved: {
      type: Boolean,
      default: false,
    },
    achievedAt: {
      type: Date,
    },
    // UI
    color: {
      type: String,
      default: "#6C63FF",
    },
    icon: {
      type: String,
      default: "target",
    },
    imageUrl: {
      type: String,
    },
    // Contributions history
    contributions: [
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

// Virtual for progress percentage
goalSchema.virtual("progress").get(function () {
  if (this.targetAmount === 0) return 0;
  return Math.min(
    100,
    Math.round((this.currentAmount / this.targetAmount) * 100)
  );
});

// Virtual for remaining amount
goalSchema.virtual("remaining").get(function () {
  return Math.max(0, this.targetAmount - this.currentAmount);
});

// Indexes
goalSchema.index({ user: 1 });
goalSchema.index({ deadline: 1 });
goalSchema.index({ clientId: 1 });

module.exports = mongoose.model("Goal", goalSchema);
