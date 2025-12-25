const Expense = require("../models/Expense");
const Group = require("../models/Group");
const Balance = require("../models/Balance");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all expenses for user
// @route   GET /api/expenses
// @access  Private
const getExpenses = asyncHandler(async (req, res) => {
  const { group, page = 1, limit = 20, startDate, endDate } = req.query;

  const query = {
    $or: [{ paidBy: req.userId }, { "splits.user": req.userId }],
    isDeleted: false,
  };

  if (group) {
    query.group = group;
  }

  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const expenses = await Expense.find(query)
    .populate("paidBy", "email firstName lastName avatar")
    .populate("splits.user", "email firstName lastName avatar")
    .populate("group", "name")
    .populate("category", "name icon color")
    .sort("-date -createdAt")
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Expense.countDocuments(query);

  res.json({
    success: true,
    data: expenses,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get single expense
// @route   GET /api/expenses/:id
// @access  Private
const getExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    isDeleted: false,
  })
    .populate("paidBy", "email firstName lastName avatar")
    .populate("splits.user", "email firstName lastName avatar")
    .populate("group", "name members")
    .populate("category", "name icon color")
    .populate("createdBy", "email firstName lastName");

  if (!expense) {
    throw new AppError("Expense not found", 404, "EXPENSE_NOT_FOUND");
  }

  // Check if user has access
  const hasAccess =
    expense.paidBy._id.equals(req.userId) ||
    expense.splits.some((s) => s.user._id.equals(req.userId));

  if (!hasAccess) {
    throw new AppError("Access denied", 403, "ACCESS_DENIED");
  }

  res.json({
    success: true,
    data: expense,
  });
});

// @desc    Create expense
// @route   POST /api/expenses
// @access  Private
const createExpense = asyncHandler(async (req, res) => {
  const {
    description,
    amount,
    currency,
    paidBy,
    splits,
    group,
    category,
    date,
    notes,
    receiptUrl,
    location,
    isRecurring,
    recurringConfig,
    splitType,
  } = req.body;

  // Validate splits total
  const splitsTotal = splits.reduce((sum, s) => sum + s.amount, 0);
  if (Math.abs(splitsTotal - amount) > 0.01) {
    throw new AppError(
      "Split amounts must equal total amount",
      400,
      "INVALID_SPLITS"
    );
  }

  // If group expense, verify membership
  if (group) {
    const groupDoc = await Group.findOne({
      _id: group,
      "members.user": req.userId,
      isDeleted: false,
    });

    if (!groupDoc) {
      throw new AppError(
        "Group not found or access denied",
        404,
        "GROUP_NOT_FOUND"
      );
    }
  }

  // Create expense
  const expense = await Expense.create({
    description,
    amount,
    currency: currency || "USD",
    paidBy,
    splits,
    group,
    category,
    date: date || new Date(),
    notes,
    receiptUrl,
    location,
    isRecurring,
    recurringConfig,
    splitType: splitType || "equal",
    createdBy: req.userId,
  });

  // Update balances
  await updateBalances(expense);

  // Populate and return
  await expense.populate([
    { path: "paidBy", select: "email firstName lastName avatar" },
    { path: "splits.user", select: "email firstName lastName avatar" },
    { path: "group", select: "name" },
    { path: "category", select: "name icon color" },
  ]);

  // TODO: Send notifications to involved users

  res.status(201).json({
    success: true,
    message: "Expense created successfully",
    data: expense,
  });
});

// @desc    Update expense
// @route   PUT /api/expenses/:id
// @access  Private
const updateExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    isDeleted: false,
  });

  if (!expense) {
    throw new AppError("Expense not found", 404, "EXPENSE_NOT_FOUND");
  }

  // Check permission (creator or payer can edit)
  if (
    !expense.createdBy.equals(req.userId) &&
    !expense.paidBy.equals(req.userId)
  ) {
    throw new AppError(
      "Not authorized to edit this expense",
      403,
      "NOT_AUTHORIZED"
    );
  }

  // Store old values for balance recalculation
  const oldExpense = {
    amount: expense.amount,
    paidBy: expense.paidBy,
    splits: [...expense.splits],
    group: expense.group,
  };

  // Update allowed fields
  const allowedFields = [
    "description",
    "amount",
    "currency",
    "paidBy",
    "splits",
    "category",
    "date",
    "notes",
    "receiptUrl",
    "location",
    "splitType",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      expense[field] = req.body[field];
    }
  });

  // Validate new splits if changed
  if (req.body.splits) {
    const splitsTotal = expense.splits.reduce((sum, s) => sum + s.amount, 0);
    if (Math.abs(splitsTotal - expense.amount) > 0.01) {
      throw new AppError(
        "Split amounts must equal total amount",
        400,
        "INVALID_SPLITS"
      );
    }
  }

  await expense.save();

  // Recalculate balances
  await reverseBalances(oldExpense);
  await updateBalances(expense);

  await expense.populate([
    { path: "paidBy", select: "email firstName lastName avatar" },
    { path: "splits.user", select: "email firstName lastName avatar" },
    { path: "group", select: "name" },
    { path: "category", select: "name icon color" },
  ]);

  res.json({
    success: true,
    message: "Expense updated successfully",
    data: expense,
  });
});

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private
const deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    isDeleted: false,
  });

  if (!expense) {
    throw new AppError("Expense not found", 404, "EXPENSE_NOT_FOUND");
  }

  // Check permission
  if (
    !expense.createdBy.equals(req.userId) &&
    !expense.paidBy.equals(req.userId)
  ) {
    throw new AppError(
      "Not authorized to delete this expense",
      403,
      "NOT_AUTHORIZED"
    );
  }

  // Reverse balances
  await reverseBalances(expense);

  // Soft delete
  expense.isDeleted = true;
  await expense.save();

  res.json({
    success: true,
    message: "Expense deleted successfully",
  });
});

// @desc    Add comment to expense
// @route   POST /api/expenses/:id/comments
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;

  const expense = await Expense.findOne({
    _id: req.params.id,
    isDeleted: false,
  });

  if (!expense) {
    throw new AppError("Expense not found", 404, "EXPENSE_NOT_FOUND");
  }

  // Check if user has access
  const hasAccess =
    expense.paidBy.equals(req.userId) ||
    expense.splits.some((s) => s.user.equals(req.userId));

  if (!hasAccess) {
    throw new AppError("Access denied", 403, "ACCESS_DENIED");
  }

  expense.comments.push({
    user: req.userId,
    text,
    createdAt: new Date(),
  });

  await expense.save();

  res.json({
    success: true,
    message: "Comment added",
  });
});

// @desc    Get expenses for a specific group
// @route   GET /api/groups/:groupId/expenses
// @access  Private
const getGroupExpenses = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  // Verify group membership
  const group = await Group.findOne({
    _id: req.params.groupId,
    "members.user": req.userId,
    isDeleted: false,
  });

  if (!group) {
    throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const expenses = await Expense.find({
    group: req.params.groupId,
    isDeleted: false,
  })
    .populate("paidBy", "email firstName lastName avatar")
    .populate("splits.user", "email firstName lastName avatar")
    .populate("category", "name icon color")
    .sort("-date -createdAt")
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Expense.countDocuments({
    group: req.params.groupId,
    isDeleted: false,
  });

  res.json({
    success: true,
    data: expenses,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Helper function to update balances
const updateBalances = async (expense) => {
  const payerId = expense.paidBy;
  const groupId = expense.group;

  for (const split of expense.splits) {
    const debtorId = split.user;

    // Skip if payer is the same as debtor
    if (payerId.equals(debtorId)) continue;

    // Update payer's balance (they are owed money)
    await Balance.findOneAndUpdate(
      { user: payerId, friend: debtorId, group: groupId },
      {
        $inc: { balance: split.amount },
        $set: { currency: expense.currency, updatedAt: new Date() },
      },
      { upsert: true }
    );

    // Update debtor's balance (they owe money)
    await Balance.findOneAndUpdate(
      { user: debtorId, friend: payerId, group: groupId },
      {
        $inc: { balance: -split.amount },
        $set: { currency: expense.currency, updatedAt: new Date() },
      },
      { upsert: true }
    );
  }
};

// Helper function to reverse balances
const reverseBalances = async (expense) => {
  const payerId = expense.paidBy;
  const groupId = expense.group;

  for (const split of expense.splits) {
    const debtorId = split.user;

    if (payerId.equals(debtorId)) continue;

    // Reverse payer's balance
    await Balance.findOneAndUpdate(
      { user: payerId, friend: debtorId, group: groupId },
      { $inc: { balance: -split.amount } }
    );

    // Reverse debtor's balance
    await Balance.findOneAndUpdate(
      { user: debtorId, friend: payerId, group: groupId },
      { $inc: { balance: split.amount } }
    );
  }
};

module.exports = {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  addComment,
  getGroupExpenses,
};
