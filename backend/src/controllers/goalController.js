const Goal = require("../models/Goal");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all goals
// @route   GET /api/goals
// @access  Private
const getGoals = asyncHandler(async (req, res) => {
  const { category, isAchieved } = req.query;

  const query = {
    user: req.userId,
    isDeleted: false,
  };

  if (category) query.category = category;
  if (isAchieved !== undefined) query.isAchieved = isAchieved === "true";

  const goals = await Goal.find(query)
    .populate("linkedAccount", "name type balance")
    .sort("-createdAt");

  res.json({
    success: true,
    data: goals,
  });
});

// @desc    Get single goal
// @route   GET /api/goals/:id
// @access  Private
const getGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  }).populate("linkedAccount", "name type balance");

  if (!goal) {
    throw new AppError("Goal not found", 404, "GOAL_NOT_FOUND");
  }

  res.json({
    success: true,
    data: goal,
  });
});

// @desc    Create goal
// @route   POST /api/goals
// @access  Private
const createGoal = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    targetAmount,
    currentAmount,
    currency,
    deadline,
    category,
    priority,
    autoSaveEnabled,
    autoSaveAmount,
    autoSaveFrequency,
    linkedAccount,
    color,
    icon,
    imageUrl,
  } = req.body;

  const goal = await Goal.create({
    user: req.userId,
    name,
    description,
    targetAmount,
    currentAmount: currentAmount || 0,
    currency: currency || "USD",
    deadline,
    category: category || "other",
    priority: priority || "medium",
    autoSaveEnabled,
    autoSaveAmount,
    autoSaveFrequency,
    linkedAccount,
    color,
    icon,
    imageUrl,
  });

  await goal.populate("linkedAccount", "name type balance");

  res.status(201).json({
    success: true,
    message: "Goal created successfully",
    data: goal,
  });
});

// @desc    Update goal
// @route   PUT /api/goals/:id
// @access  Private
const updateGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!goal) {
    throw new AppError("Goal not found", 404, "GOAL_NOT_FOUND");
  }

  const allowedFields = [
    "name",
    "description",
    "targetAmount",
    "deadline",
    "category",
    "priority",
    "autoSaveEnabled",
    "autoSaveAmount",
    "autoSaveFrequency",
    "linkedAccount",
    "color",
    "icon",
    "imageUrl",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      goal[field] = req.body[field];
    }
  });

  await goal.save();
  await goal.populate("linkedAccount", "name type balance");

  res.json({
    success: true,
    message: "Goal updated successfully",
    data: goal,
  });
});

// @desc    Add contribution to goal
// @route   POST /api/goals/:id/contribute
// @access  Private
const addContribution = asyncHandler(async (req, res) => {
  const { amount, note } = req.body;

  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!goal) {
    throw new AppError("Goal not found", 404, "GOAL_NOT_FOUND");
  }

  if (goal.isAchieved) {
    throw new AppError("Goal already achieved", 400, "GOAL_ACHIEVED");
  }

  // Add contribution
  goal.contributions.push({
    amount,
    date: new Date(),
    note,
  });

  // Update current amount
  goal.currentAmount += amount;

  // Check if goal achieved
  if (goal.currentAmount >= goal.targetAmount) {
    goal.isAchieved = true;
    goal.achievedAt = new Date();
  }

  await goal.save();

  res.json({
    success: true,
    message: "Contribution added successfully",
    data: goal,
  });
});

// @desc    Withdraw from goal
// @route   POST /api/goals/:id/withdraw
// @access  Private
const withdraw = asyncHandler(async (req, res) => {
  const { amount, note } = req.body;

  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!goal) {
    throw new AppError("Goal not found", 404, "GOAL_NOT_FOUND");
  }

  if (amount > goal.currentAmount) {
    throw new AppError("Insufficient funds", 400, "INSUFFICIENT_FUNDS");
  }

  // Add negative contribution
  goal.contributions.push({
    amount: -amount,
    date: new Date(),
    note: note || "Withdrawal",
  });

  // Update current amount
  goal.currentAmount -= amount;

  // Update achievement status
  if (goal.isAchieved && goal.currentAmount < goal.targetAmount) {
    goal.isAchieved = false;
    goal.achievedAt = undefined;
  }

  await goal.save();

  res.json({
    success: true,
    message: "Withdrawal successful",
    data: goal,
  });
});

// @desc    Delete goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!goal) {
    throw new AppError("Goal not found", 404, "GOAL_NOT_FOUND");
  }

  goal.isDeleted = true;
  await goal.save();

  res.json({
    success: true,
    message: "Goal deleted successfully",
  });
});

// @desc    Get goal progress summary
// @route   GET /api/goals/summary
// @access  Private
const getGoalSummary = asyncHandler(async (req, res) => {
  const goals = await Goal.find({
    user: req.userId,
    isDeleted: false,
  });

  const summary = {
    total: goals.length,
    achieved: 0,
    inProgress: 0,
    totalTargetAmount: 0,
    totalSavedAmount: 0,
    byCategory: {},
    byPriority: {
      high: 0,
      medium: 0,
      low: 0,
    },
  };

  goals.forEach((goal) => {
    if (goal.isAchieved) {
      summary.achieved++;
    } else {
      summary.inProgress++;
    }

    summary.totalTargetAmount += goal.targetAmount;
    summary.totalSavedAmount += goal.currentAmount;

    // By category
    const cat = goal.category || "other";
    if (!summary.byCategory[cat]) {
      summary.byCategory[cat] = { count: 0, target: 0, saved: 0 };
    }
    summary.byCategory[cat].count++;
    summary.byCategory[cat].target += goal.targetAmount;
    summary.byCategory[cat].saved += goal.currentAmount;

    // By priority
    if (goal.priority) {
      summary.byPriority[goal.priority]++;
    }
  });

  summary.overallProgress =
    summary.totalTargetAmount > 0
      ? Math.round((summary.totalSavedAmount / summary.totalTargetAmount) * 100)
      : 0;

  res.json({
    success: true,
    data: summary,
  });
});

module.exports = {
  getGoals,
  getGoal,
  createGoal,
  updateGoal,
  addContribution,
  withdraw,
  deleteGoal,
  getGoalSummary,
};
