const Notification = require("../models/Notification");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, unreadOnly } = req.query;

  const query = {
    user: req.userId,
    isDeleted: false,
  };

  if (unreadOnly === "true") query.isRead = false;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const notifications = await Notification.find(query)
    .populate("relatedUser", "email firstName lastName avatar")
    .populate("relatedGroup", "name")
    .sort("-createdAt")
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Notification.countDocuments(query);
  const unreadCount = await Notification.countDocuments({
    user: req.userId,
    isRead: false,
    isDeleted: false,
  });

  res.json({
    success: true,
    data: notifications,
    unreadCount,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get single notification
// @route   GET /api/notifications/:id
// @access  Private
const getNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  })
    .populate("relatedUser", "email firstName lastName avatar")
    .populate("relatedGroup", "name")
    .populate("relatedExpense")
    .populate("relatedPayment")
    .populate("relatedBudget", "name amount")
    .populate("relatedGoal", "name targetAmount");

  if (!notification) {
    throw new AppError("Notification not found", 404, "NOTIFICATION_NOT_FOUND");
  }

  res.json({
    success: true,
    data: notification,
  });
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!notification) {
    throw new AppError("Notification not found", 404, "NOTIFICATION_NOT_FOUND");
  }

  notification.isRead = true;
  notification.readAt = new Date();
  await notification.save();

  res.json({
    success: true,
    message: "Notification marked as read",
  });
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    {
      user: req.userId,
      isRead: false,
      isDeleted: false,
    },
    {
      isRead: true,
      readAt: new Date(),
    }
  );

  res.json({
    success: true,
    message: `Marked ${result.modifiedCount} notifications as read`,
  });
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!notification) {
    throw new AppError("Notification not found", 404, "NOTIFICATION_NOT_FOUND");
  }

  notification.isDeleted = true;
  await notification.save();

  res.json({
    success: true,
    message: "Notification deleted",
  });
});

// @desc    Delete all notifications
// @route   DELETE /api/notifications
// @access  Private
const deleteAll = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    {
      user: req.userId,
      isDeleted: false,
    },
    { isDeleted: true }
  );

  res.json({
    success: true,
    message: `Deleted ${result.modifiedCount} notifications`,
  });
});

// @desc    Get unread count
// @route   GET /api/notifications/unread-count
// @access  Private
const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({
    user: req.userId,
    isRead: false,
    isDeleted: false,
  });

  res.json({
    success: true,
    data: { count },
  });
});

// Helper function to create notification (used internally)
const createNotification = async ({
  user,
  type,
  title,
  message,
  relatedExpense,
  relatedGroup,
  relatedPayment,
  relatedBill,
  relatedBudget,
  relatedGoal,
  relatedUser,
  actionUrl,
  priority = "normal",
  data,
}) => {
  try {
    const notification = await Notification.create({
      user,
      type,
      title,
      message,
      relatedExpense,
      relatedGroup,
      relatedPayment,
      relatedBill,
      relatedBudget,
      relatedGoal,
      relatedUser,
      actionUrl,
      priority,
      data,
    });

    // TODO: Send push notification if user has enabled

    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    return null;
  }
};

// Notification creators for different events
const notifyExpenseAdded = async (expense, groupMembers) => {
  const notifications = [];

  for (const member of groupMembers) {
    if (!member.equals(expense.createdBy)) {
      const notification = await createNotification({
        user: member,
        type: "expense_added",
        title: "New Expense",
        message: `${expense.description} - $${expense.amount}`,
        relatedExpense: expense._id,
        relatedGroup: expense.group,
        relatedUser: expense.createdBy,
        priority: "normal",
      });
      if (notification) notifications.push(notification);
    }
  }

  return notifications;
};

const notifyPaymentReceived = async (payment) => {
  return createNotification({
    user: payment.to,
    type: "payment_received",
    title: "Payment Received",
    message: `You received $${payment.amount}`,
    relatedPayment: payment._id,
    relatedUser: payment.from,
    priority: "normal",
  });
};

const notifyBudgetAlert = async (budget, percentUsed) => {
  return createNotification({
    user: budget.user,
    type: percentUsed >= 100 ? "budget_exceeded" : "budget_alert",
    title: percentUsed >= 100 ? "Budget Exceeded" : "Budget Alert",
    message: `${budget.name}: ${percentUsed}% used`,
    relatedBudget: budget._id,
    priority: percentUsed >= 100 ? "high" : "normal",
  });
};

const notifyGoalAchieved = async (goal) => {
  return createNotification({
    user: goal.user,
    type: "goal_achieved",
    title: "Goal Achieved! 🎉",
    message: `Congratulations! You've reached your goal: ${goal.name}`,
    relatedGoal: goal._id,
    priority: "high",
  });
};

const notifyBillDue = async (bill, daysUntilDue) => {
  return createNotification({
    user: bill.user,
    type: daysUntilDue < 0 ? "bill_overdue" : "bill_due",
    title: daysUntilDue < 0 ? "Bill Overdue" : "Bill Due Soon",
    message: `${bill.name}: $${bill.amount}`,
    relatedBill: bill._id,
    priority: daysUntilDue < 0 ? "high" : "normal",
  });
};

module.exports = {
  getNotifications,
  getNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAll,
  getUnreadCount,
  createNotification,
  notifyExpenseAdded,
  notifyPaymentReceived,
  notifyBudgetAlert,
  notifyGoalAchieved,
  notifyBillDue,
};
