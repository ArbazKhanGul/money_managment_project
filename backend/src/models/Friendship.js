const mongoose = require("mongoose");

const friendshipSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "blocked"],
      default: "pending",
    },
    // Metadata
    acceptedAt: {
      type: Date,
    },
    rejectedAt: {
      type: Date,
    },
    blockedAt: {
      type: Date,
    },
    // Who blocked (if blocked)
    blockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Nickname (for display)
    requesterNickname: {
      type: String,
      maxlength: 50,
    },
    recipientNickname: {
      type: String,
      maxlength: 50,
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
friendshipSchema.index({ requester: 1, recipient: 1 }, { unique: true });
friendshipSchema.index({ recipient: 1, status: 1 });
friendshipSchema.index({ clientId: 1 });

module.exports = mongoose.model("Friendship", friendshipSchema);
