const Category = require("../models/Category");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all categories
// @route   GET /api/categories
// @access  Private
const getCategories = asyncHandler(async (req, res) => {
  const { type } = req.query;

  const query = {
    $or: [{ user: req.userId }, { isSystem: true }],
    isDeleted: false,
  };

  if (type) query.type = type;

  const categories = await Category.find(query)
    .populate("parent", "name icon color")
    .sort("sortOrder name");

  // Organize into hierarchy
  const rootCategories = categories.filter((c) => !c.parent);
  const childCategories = categories.filter((c) => c.parent);

  const hierarchy = rootCategories.map((root) => ({
    ...root.toObject(),
    children: childCategories.filter((child) =>
      child.parent._id.equals(root._id)
    ),
  }));

  res.json({
    success: true,
    data: {
      all: categories,
      hierarchy,
    },
  });
});

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Private
const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOne({
    _id: req.params.id,
    $or: [{ user: req.userId }, { isSystem: true }],
    isDeleted: false,
  }).populate("parent", "name icon color");

  if (!category) {
    throw new AppError("Category not found", 404, "CATEGORY_NOT_FOUND");
  }

  res.json({
    success: true,
    data: category,
  });
});

// @desc    Create category
// @route   POST /api/categories
// @access  Private
const createCategory = asyncHandler(async (req, res) => {
  const { name, type, icon, color, parent, budget } = req.body;

  // Check for duplicate name
  const existing = await Category.findOne({
    name: { $regex: new RegExp(`^${name}$`, "i") },
    user: req.userId,
    type,
    isDeleted: false,
  });

  if (existing) {
    throw new AppError(
      "Category with this name already exists",
      400,
      "DUPLICATE_CATEGORY"
    );
  }

  // Get next sort order
  const lastCategory = await Category.findOne({ user: req.userId })
    .sort("-sortOrder")
    .select("sortOrder");
  const sortOrder = lastCategory ? lastCategory.sortOrder + 1 : 0;

  const category = await Category.create({
    user: req.userId,
    name,
    type: type || "expense",
    icon,
    color,
    parent,
    budget,
    sortOrder,
  });

  if (parent) {
    await category.populate("parent", "name icon color");
  }

  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: category,
  });
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOne({
    _id: req.params.id,
    user: req.userId,
    isSystem: false,
    isDeleted: false,
  });

  if (!category) {
    throw new AppError(
      "Category not found or cannot be edited",
      404,
      "CATEGORY_NOT_FOUND"
    );
  }

  const allowedFields = [
    "name",
    "type",
    "icon",
    "color",
    "parent",
    "budget",
    "sortOrder",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      category[field] = req.body[field];
    }
  });

  await category.save();

  if (category.parent) {
    await category.populate("parent", "name icon color");
  }

  res.json({
    success: true,
    message: "Category updated successfully",
    data: category,
  });
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOne({
    _id: req.params.id,
    user: req.userId,
    isSystem: false,
    isDeleted: false,
  });

  if (!category) {
    throw new AppError(
      "Category not found or cannot be deleted",
      404,
      "CATEGORY_NOT_FOUND"
    );
  }

  // Check for child categories
  const children = await Category.countDocuments({
    parent: category._id,
    isDeleted: false,
  });

  if (children > 0 && !req.query.force) {
    throw new AppError(
      `Category has ${children} subcategories. Use force=true to delete anyway.`,
      400,
      "HAS_CHILDREN"
    );
  }

  // Soft delete
  category.isDeleted = true;
  await category.save();

  // Also delete children if force
  if (req.query.force) {
    await Category.updateMany({ parent: category._id }, { isDeleted: true });
  }

  res.json({
    success: true,
    message: "Category deleted successfully",
  });
});

// @desc    Reorder categories
// @route   PUT /api/categories/reorder
// @access  Private
const reorderCategories = asyncHandler(async (req, res) => {
  const { order } = req.body; // Array of { id, sortOrder }

  if (!Array.isArray(order)) {
    throw new AppError("Order array is required", 400, "INVALID_INPUT");
  }

  const bulkOps = order.map((item) => ({
    updateOne: {
      filter: { _id: item.id, user: req.userId },
      update: { sortOrder: item.sortOrder },
    },
  }));

  await Category.bulkWrite(bulkOps);

  res.json({
    success: true,
    message: "Categories reordered successfully",
  });
});

// @desc    Get default/system categories
// @route   GET /api/categories/defaults
// @access  Private
const getDefaults = asyncHandler(async (req, res) => {
  const categories = await Category.find({
    isSystem: true,
    isDeleted: false,
  }).sort("type sortOrder name");

  res.json({
    success: true,
    data: categories,
  });
});

// @desc    Seed default categories for user
// @route   POST /api/categories/seed
// @access  Private
const seedCategories = asyncHandler(async (req, res) => {
  const defaultCategories = [
    // Expense categories
    {
      name: "Food & Dining",
      type: "expense",
      icon: "utensils",
      color: "#FF6B6B",
    },
    { name: "Transportation", type: "expense", icon: "car", color: "#4ECDC4" },
    {
      name: "Shopping",
      type: "expense",
      icon: "shopping-bag",
      color: "#45B7D1",
    },
    { name: "Entertainment", type: "expense", icon: "film", color: "#96CEB4" },
    {
      name: "Bills & Utilities",
      type: "expense",
      icon: "file-text",
      color: "#FFEAA7",
    },
    { name: "Healthcare", type: "expense", icon: "heart", color: "#DDA0DD" },
    { name: "Personal Care", type: "expense", icon: "user", color: "#98D8C8" },
    { name: "Education", type: "expense", icon: "book", color: "#F7DC6F" },
    {
      name: "Groceries",
      type: "expense",
      icon: "shopping-cart",
      color: "#82E0AA",
    },
    { name: "Travel", type: "expense", icon: "plane", color: "#85C1E9" },
    { name: "Housing", type: "expense", icon: "home", color: "#F8B500" },
    { name: "Insurance", type: "expense", icon: "shield", color: "#BB8FCE" },
    { name: "Gifts", type: "expense", icon: "gift", color: "#F1948A" },
    {
      name: "Other",
      type: "expense",
      icon: "more-horizontal",
      color: "#BDC3C7",
    },
    // Income categories
    { name: "Salary", type: "income", icon: "briefcase", color: "#27AE60" },
    { name: "Freelance", type: "income", icon: "laptop", color: "#3498DB" },
    {
      name: "Investment",
      type: "income",
      icon: "trending-up",
      color: "#9B59B6",
    },
    { name: "Business", type: "income", icon: "building", color: "#E67E22" },
    { name: "Rental", type: "income", icon: "key", color: "#1ABC9C" },
    { name: "Gift", type: "income", icon: "gift", color: "#E74C3C" },
    { name: "Refund", type: "income", icon: "refresh-cw", color: "#34495E" },
    {
      name: "Other",
      type: "income",
      icon: "more-horizontal",
      color: "#95A5A6",
    },
  ];

  // Check if user already has categories
  const existingCount = await Category.countDocuments({
    user: req.userId,
    isDeleted: false,
  });

  if (existingCount > 0 && !req.query.force) {
    throw new AppError(
      "User already has categories. Use force=true to add defaults anyway.",
      400,
      "ALREADY_EXISTS"
    );
  }

  const categories = await Category.insertMany(
    defaultCategories.map((cat, index) => ({
      ...cat,
      user: req.userId,
      sortOrder: index,
    }))
  );

  res.status(201).json({
    success: true,
    message: `Created ${categories.length} default categories`,
    data: categories,
  });
});

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
  getDefaults,
  seedCategories,
};
