const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all budgets
// @route   GET /api/budgets
// @access  Private
const getBudgets = asyncHandler(async (req, res) => {
  const { period, isActive } = req.query;

  const query = {
    user: req.userId,
    isDeleted: false,
  };

  if (period) query.period = period;
  if (isActive !== undefined) query.isActive = isActive === "true";

  const budgets = await Budget.find(query)
    .populate("categories", "name icon color")
    .sort("-createdAt");

  // Calculate spent amount for each budget
  const budgetsWithSpent = await Promise.all(
    budgets.map(async (budget) => {
      const spent = await calculateBudgetSpent(budget, req.userId);
      return {
        ...budget.toObject(),
        spent,
        remaining: budget.amount - spent,
        percentUsed: Math.round((spent / budget.amount) * 100),
      };
    })
  );

  res.json({
    success: true,
    data: budgetsWithSpent,
  });
});

// @desc    Get single budget
// @route   GET /api/budgets/:id
// @access  Private
const getBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  }).populate("categories", "name icon color");

  if (!budget) {
    throw new AppError("Budget not found", 404, "BUDGET_NOT_FOUND");
  }

  // Calculate spent
  const spent = await calculateBudgetSpent(budget, req.userId);

  // Get transactions for this budget
  const transactions = await getbudgetTransactions(budget, req.userId);

  res.json({
    success: true,
    data: {
      ...budget.toObject(),
      spent,
      remaining: budget.amount - spent,
      percentUsed: Math.round((spent / budget.amount) * 100),
      transactions,
    },
  });
});

// @desc    Create budget
// @route   POST /api/budgets
// @access  Private
const createBudget = asyncHandler(async (req, res) => {
  const {
    name,
    amount,
    currency,
    period,
    startDate,
    endDate,
    categories,
    alertThreshold,
    alertEnabled,
    rollover,
    color,
    icon,
    notes,
  } = req.body;

  const budget = await Budget.create({
    user: req.userId,
    name,
    amount,
    currency: currency || "USD",
    period,
    startDate: startDate || new Date(),
    endDate,
    categories,
    alertThreshold: alertThreshold || 80,
    alertEnabled: alertEnabled !== false,
    rollover: rollover || false,
    color,
    icon,
    notes,
  });

  await budget.populate("categories", "name icon color");

  res.status(201).json({
    success: true,
    message: "Budget created successfully",
    data: budget,
  });
});

// @desc    Update budget
// @route   PUT /api/budgets/:id
// @access  Private
const updateBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!budget) {
    throw new AppError("Budget not found", 404, "BUDGET_NOT_FOUND");
  }

  const allowedFields = [
    "name",
    "amount",
    "currency",
    "period",
    "startDate",
    "endDate",
    "categories",
    "alertThreshold",
    "alertEnabled",
    "rollover",
    "isActive",
    "color",
    "icon",
    "notes",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      budget[field] = req.body[field];
    }
  });

  await budget.save();
  await budget.populate("categories", "name icon color");

  res.json({
    success: true,
    message: "Budget updated successfully",
    data: budget,
  });
});

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!budget) {
    throw new AppError("Budget not found", 404, "BUDGET_NOT_FOUND");
  }

  budget.isDeleted = true;
  await budget.save();

  res.json({
    success: true,
    message: "Budget deleted successfully",
  });
});

// @desc    Get budget summary
// @route   GET /api/budgets/summary
// @access  Private
const getBudgetSummary = asyncHandler(async (req, res) => {
  const budgets = await Budget.find({
    user: req.userId,
    isActive: true,
    isDeleted: false,
  }).populate("categories", "name icon color");

  let totalBudgeted = 0;
  let totalSpent = 0;
  const budgetDetails = [];

  for (const budget of budgets) {
    const spent = await calculateBudgetSpent(budget, req.userId);
    totalBudgeted += budget.amount;
    totalSpent += spent;

    budgetDetails.push({
      id: budget._id,
      name: budget.name,
      amount: budget.amount,
      spent,
      remaining: budget.amount - spent,
      percentUsed: Math.round((spent / budget.amount) * 100),
      isOverBudget: spent > budget.amount,
      categories: budget.categories,
      color: budget.color,
    });
  }

  res.json({
    success: true,
    data: {
      totalBudgeted,
      totalSpent,
      totalRemaining: totalBudgeted - totalSpent,
      overallPercent:
        totalBudgeted > 0 ? Math.round((totalSpent / totalBudgeted) * 100) : 0,
      budgets: budgetDetails,
    },
  });
});

// @desc    Check budget alerts
// @route   GET /api/budgets/alerts
// @access  Private
const checkAlerts = asyncHandler(async (req, res) => {
  const budgets = await Budget.find({
    user: req.userId,
    isActive: true,
    alertEnabled: true,
    isDeleted: false,
  });

  const alerts = [];

  for (const budget of budgets) {
    const spent = await calculateBudgetSpent(budget, req.userId);
    const percentUsed = Math.round((spent / budget.amount) * 100);

    if (percentUsed >= budget.alertThreshold) {
      alerts.push({
        budgetId: budget._id,
        budgetName: budget.name,
        amount: budget.amount,
        spent,
        percentUsed,
        threshold: budget.alertThreshold,
        isOverBudget: spent > budget.amount,
      });
    }
  }

  res.json({
    success: true,
    data: alerts,
  });
});

// Helper function to calculate spent amount
const calculateBudgetSpent = async (budget, userId) => {
  const { startDate, endDate, period, categories } = budget;

  // Calculate period dates
  let periodStart = new Date(startDate);
  let periodEnd = endDate ? new Date(endDate) : new Date();

  // For recurring budgets, calculate current period
  if (!endDate) {
    const now = new Date();
    switch (period) {
      case "daily":
        periodStart = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate()
        );
        periodEnd = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + 1
        );
        break;
      case "weekly":
        const dayOfWeek = now.getDay();
        periodStart = new Date(now);
        periodStart.setDate(now.getDate() - dayOfWeek);
        periodEnd = new Date(periodStart);
        periodEnd.setDate(periodStart.getDate() + 7);
        break;
      case "monthly":
        periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
        periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case "yearly":
        periodStart = new Date(now.getFullYear(), 0, 1);
        periodEnd = new Date(now.getFullYear(), 11, 31);
        break;
      default:
        break;
    }
  }

  const query = {
    user: userId,
    type: "expense",
    isDeleted: false,
    date: {
      $gte: periodStart,
      $lte: periodEnd,
    },
  };

  // Filter by categories if specified
  if (categories && categories.length > 0) {
    query.category = { $in: categories };
  }

  const result = await Transaction.aggregate([
    { $match: query },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  return result.length > 0 ? result[0].total : 0;
};

// Helper function to get budget transactions
const getbudgetTransactions = async (budget, userId) => {
  const { startDate, endDate, categories } = budget;

  const query = {
    user: userId,
    type: "expense",
    isDeleted: false,
    date: {
      $gte: new Date(startDate),
      $lte: endDate ? new Date(endDate) : new Date(),
    },
  };

  if (categories && categories.length > 0) {
    query.category = { $in: categories };
  }

  return Transaction.find(query)
    .populate("category", "name icon color")
    .sort("-date")
    .limit(20);
};

module.exports = {
  getBudgets,
  getBudget,
  createBudget,
  updateBudget,
  deleteBudget,
  getBudgetSummary,
  checkAlerts,
};
