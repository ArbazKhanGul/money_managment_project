const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Group name is required"],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    avatar: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      enum: [
        "trip",
        "home",
        "couple",
        "friends",
        "family",
        "work",
        "event",
        "other",
      ],
      default: "other",
    },
    currency: {
      type: String,
      default: "USD",
      maxlength: 3,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["admin", "member"],
          default: "member",
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
        leftAt: {
          type: Date,
        },
        isActive: {
          type: Boolean,
          default: true,
        },
      },
    ],
    simplifyDebts: {
      type: Boolean,
      default: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    // Statistics (cached for performance)
    totalExpenses: {
      type: Number,
      default: 0,
    },
    expenseCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for member count
groupSchema.virtual("memberCount").get(function () {
  return this.members.filter((m) => m.isActive).length;
});

// Indexes
groupSchema.index({ createdBy: 1 });
groupSchema.index({ "members.user": 1 });
groupSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Group", groupSchema);
