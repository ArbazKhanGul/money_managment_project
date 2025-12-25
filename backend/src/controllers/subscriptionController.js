const Subscription = require("../models/Subscription");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all subscriptions
// @route   GET /api/subscriptions
// @access  Private
const getSubscriptions = asyncHandler(async (req, res) => {
  const { isActive } = req.query;

  const query = {
    user: req.userId,
    isDeleted: false,
  };

  if (isActive !== undefined) query.isActive = isActive === "true";

  const subscriptions = await Subscription.find(query)
    .populate("category", "name icon color")
    .populate("linkedAccount", "name type")
    .sort("nextBillingDate");

  // Calculate monthly and yearly totals
  let monthlyTotal = 0;
  let yearlyTotal = 0;

  subscriptions.forEach((sub) => {
    if (sub.isActive) {
      monthlyTotal += sub.monthlyCost;
      yearlyTotal += sub.yearlyCost;
    }
  });

  res.json({
    success: true,
    data: {
      subscriptions,
      summary: {
        total: subscriptions.length,
        active: subscriptions.filter((s) => s.isActive).length,
        monthlyTotal: Math.round(monthlyTotal * 100) / 100,
        yearlyTotal: Math.round(yearlyTotal * 100) / 100,
      },
    },
  });
});

// @desc    Get single subscription
// @route   GET /api/subscriptions/:id
// @access  Private
const getSubscription = asyncHandler(async (req, res) => {
  const subscription = await Subscription.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  })
    .populate("category", "name icon color")
    .populate("linkedAccount", "name type");

  if (!subscription) {
    throw new AppError("Subscription not found", 404, "SUBSCRIPTION_NOT_FOUND");
  }

  res.json({
    success: true,
    data: subscription,
  });
});

// @desc    Create subscription
// @route   POST /api/subscriptions
// @access  Private
const createSubscription = asyncHandler(async (req, res) => {
  const {
    name,
    category,
    amount,
    currency,
    billingCycle,
    startDate,
    nextBillingDate,
    isTrial,
    trialEndDate,
    reminderEnabled,
    reminderDaysBefore,
    linkedAccount,
    serviceUrl,
    serviceLogo,
    color,
    icon,
    notes,
  } = req.body;

  // Calculate next billing date if not provided
  const calcNextBilling =
    nextBillingDate ||
    calculateNextBillingDate(
      startDate || new Date(),
      billingCycle || "monthly"
    );

  const subscription = await Subscription.create({
    user: req.userId,
    name,
    category,
    amount,
    currency: currency || "USD",
    billingCycle: billingCycle || "monthly",
    startDate: startDate || new Date(),
    nextBillingDate: calcNextBilling,
    isTrial,
    trialEndDate,
    reminderEnabled: reminderEnabled !== false,
    reminderDaysBefore: reminderDaysBefore || 7,
    linkedAccount,
    serviceUrl,
    serviceLogo,
    color,
    icon,
    notes,
  });

  await subscription.populate([
    { path: "category", select: "name icon color" },
    { path: "linkedAccount", select: "name type" },
  ]);

  res.status(201).json({
    success: true,
    message: "Subscription created successfully",
    data: subscription,
  });
});

// @desc    Update subscription
// @route   PUT /api/subscriptions/:id
// @access  Private
const updateSubscription = asyncHandler(async (req, res) => {
  const subscription = await Subscription.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!subscription) {
    throw new AppError("Subscription not found", 404, "SUBSCRIPTION_NOT_FOUND");
  }

  const allowedFields = [
    "name",
    "category",
    "amount",
    "currency",
    "billingCycle",
    "nextBillingDate",
    "reminderEnabled",
    "reminderDaysBefore",
    "linkedAccount",
    "serviceUrl",
    "serviceLogo",
    "isActive",
    "color",
    "icon",
    "notes",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      subscription[field] = req.body[field];
    }
  });

  await subscription.save();
  await subscription.populate([
    { path: "category", select: "name icon color" },
    { path: "linkedAccount", select: "name type" },
  ]);

  res.json({
    success: true,
    message: "Subscription updated successfully",
    data: subscription,
  });
});

// @desc    Cancel subscription
// @route   PUT /api/subscriptions/:id/cancel
// @access  Private
const cancelSubscription = asyncHandler(async (req, res) => {
  const { reason, cancellationDate } = req.body;

  const subscription = await Subscription.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!subscription) {
    throw new AppError("Subscription not found", 404, "SUBSCRIPTION_NOT_FOUND");
  }

  subscription.isActive = false;
  subscription.cancellationDate = cancellationDate || new Date();
  subscription.cancellationReason = reason;

  await subscription.save();

  res.json({
    success: true,
    message: "Subscription cancelled",
    data: subscription,
  });
});

// @desc    Reactivate subscription
// @route   PUT /api/subscriptions/:id/reactivate
// @access  Private
const reactivateSubscription = asyncHandler(async (req, res) => {
  const subscription = await Subscription.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!subscription) {
    throw new AppError("Subscription not found", 404, "SUBSCRIPTION_NOT_FOUND");
  }

  subscription.isActive = true;
  subscription.cancellationDate = undefined;
  subscription.cancellationReason = undefined;

  // Recalculate next billing date
  subscription.nextBillingDate = calculateNextBillingDate(
    new Date(),
    subscription.billingCycle
  );

  await subscription.save();

  res.json({
    success: true,
    message: "Subscription reactivated",
    data: subscription,
  });
});

// @desc    Delete subscription
// @route   DELETE /api/subscriptions/:id
// @access  Private
const deleteSubscription = asyncHandler(async (req, res) => {
  const subscription = await Subscription.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!subscription) {
    throw new AppError("Subscription not found", 404, "SUBSCRIPTION_NOT_FOUND");
  }

  subscription.isDeleted = true;
  await subscription.save();

  res.json({
    success: true,
    message: "Subscription deleted successfully",
  });
});

// @desc    Get subscription statistics
// @route   GET /api/subscriptions/stats
// @access  Private
const getStats = asyncHandler(async (req, res) => {
  const subscriptions = await Subscription.find({
    user: req.userId,
    isActive: true,
    isDeleted: false,
  }).populate("category", "name icon color");

  // By category
  const byCategory = {};
  subscriptions.forEach((sub) => {
    const catName = sub.category?.name || "Uncategorized";
    if (!byCategory[catName]) {
      byCategory[catName] = {
        count: 0,
        monthlyTotal: 0,
        yearlyTotal: 0,
      };
    }
    byCategory[catName].count++;
    byCategory[catName].monthlyTotal += sub.monthlyCost;
    byCategory[catName].yearlyTotal += sub.yearlyCost;
  });

  // By billing cycle
  const byCycle = {};
  subscriptions.forEach((sub) => {
    if (!byCycle[sub.billingCycle]) {
      byCycle[sub.billingCycle] = { count: 0, total: 0 };
    }
    byCycle[sub.billingCycle].count++;
    byCycle[sub.billingCycle].total += sub.amount;
  });

  // Upcoming renewals (next 30 days)
  const thirtyDays = new Date();
  thirtyDays.setDate(thirtyDays.getDate() + 30);

  const upcoming = subscriptions
    .filter((s) => s.nextBillingDate <= thirtyDays)
    .sort((a, b) => a.nextBillingDate - b.nextBillingDate);

  let monthlyTotal = 0;
  let yearlyTotal = 0;
  subscriptions.forEach((sub) => {
    monthlyTotal += sub.monthlyCost;
    yearlyTotal += sub.yearlyCost;
  });

  res.json({
    success: true,
    data: {
      total: subscriptions.length,
      monthlyTotal: Math.round(monthlyTotal * 100) / 100,
      yearlyTotal: Math.round(yearlyTotal * 100) / 100,
      byCategory,
      byCycle,
      upcoming,
    },
  });
});

// @desc    Get upcoming renewals
// @route   GET /api/subscriptions/upcoming
// @access  Private
const getUpcoming = asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;

  const endDate = new Date();
  endDate.setDate(endDate.getDate() + parseInt(days));

  const subscriptions = await Subscription.find({
    user: req.userId,
    isActive: true,
    isDeleted: false,
    nextBillingDate: { $lte: endDate },
  })
    .populate("category", "name icon color")
    .sort("nextBillingDate");

  const totalDue = subscriptions.reduce((sum, s) => sum + s.amount, 0);

  res.json({
    success: true,
    data: {
      subscriptions,
      summary: {
        count: subscriptions.length,
        totalDue: Math.round(totalDue * 100) / 100,
      },
    },
  });
});

// Helper function to calculate next billing date
const calculateNextBillingDate = (startDate, billingCycle) => {
  const date = new Date(startDate);
  const now = new Date();

  // Move forward until we're past today
  while (date <= now) {
    switch (billingCycle) {
      case "weekly":
        date.setDate(date.getDate() + 7);
        break;
      case "monthly":
        date.setMonth(date.getMonth() + 1);
        break;
      case "quarterly":
        date.setMonth(date.getMonth() + 3);
        break;
      case "yearly":
        date.setFullYear(date.getFullYear() + 1);
        break;
      default:
        date.setMonth(date.getMonth() + 1);
    }
  }

  return date;
};

module.exports = {
  getSubscriptions,
  getSubscription,
  createSubscription,
  updateSubscription,
  cancelSubscription,
  reactivateSubscription,
  deleteSubscription,
  getStats,
  getUpcoming,
};
