const mongoose = require("mongoose");

const syncLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    deviceId: {
      type: String,
      required: true,
    },
    syncType: {
      type: String,
      enum: ["full", "incremental"],
      default: "incremental",
    },
    status: {
      type: String,
      enum: ["started", "in_progress", "completed", "failed"],
      default: "started",
    },
    // Statistics
    itemsPushed: {
      type: Number,
      default: 0,
    },
    itemsPulled: {
      type: Number,
      default: 0,
    },
    conflicts: {
      type: Number,
      default: 0,
    },
    // Details
    models: [
      {
        name: String,
        pushed: Number,
        pulled: Number,
        errors: Number,
      },
    ],
    // Error tracking
    errors: [
      {
        model: String,
        operation: String,
        clientId: String,
        error: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
    // Timing
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
    // Client info
    clientVersion: {
      type: String,
    },
    platform: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
syncLogSchema.index({ user: 1, createdAt: -1 });
syncLogSchema.index({ deviceId: 1, createdAt: -1 });

module.exports = mongoose.model("SyncLog", syncLogSchema);
