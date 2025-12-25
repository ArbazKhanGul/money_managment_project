const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      maxlength: 50,
    },
    icon: {
      type: String,
      default: "folder",
    },
    color: {
      type: String,
      default: "#6C63FF",
    },
    type: {
      type: String,
      enum: ["income", "expense", "both"],
      default: "expense",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
categorySchema.index({ user: 1 });
categorySchema.index({ isDefault: 1 });
categorySchema.index({ type: 1 });

module.exports = mongoose.model("Category", categorySchema);
