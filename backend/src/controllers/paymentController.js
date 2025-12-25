const Payment = require("../models/Payment");
const Balance = require("../models/Balance");
const User = require("../models/User");
const Group = require("../models/Group");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all payments for user
// @route   GET /api/payments
// @access  Private
const getPayments = asyncHandler(async (req, res) => {
  const { type, status, group, page = 1, limit = 20 } = req.query;

  const query = {
    $or: [{ from: req.userId }, { to: req.userId }],
    isDeleted: false,
  };

  if (status) query.status = status;
  if (group) query.group = group;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const payments = await Payment.find(query)
    .populate("from", "email firstName lastName avatar")
    .populate("to", "email firstName lastName avatar")
    .populate("group", "name")
    .sort("-createdAt")
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Payment.countDocuments(query);

  // Separate sent and received
  const sent = payments.filter((p) => p.from._id.equals(req.userId));
  const received = payments.filter((p) => p.to._id.equals(req.userId));

  res.json({
    success: true,
    data: {
      all: payments,
      sent,
      received,
    },
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get single payment
// @route   GET /api/payments/:id
// @access  Private
const getPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({
    _id: req.params.id,
    $or: [{ from: req.userId }, { to: req.userId }],
    isDeleted: false,
  })
    .populate("from", "email firstName lastName avatar")
    .populate("to", "email firstName lastName avatar")
    .populate("group", "name");

  if (!payment) {
    throw new AppError("Payment not found", 404, "PAYMENT_NOT_FOUND");
  }

  res.json({
    success: true,
    data: payment,
  });
});

// @desc    Create payment (settle up)
// @route   POST /api/payments
// @access  Private
const createPayment = asyncHandler(async (req, res) => {
  const { to, amount, currency, group, method, notes } = req.body;

  // Verify recipient exists
  const recipient = await User.findById(to);
  if (!recipient) {
    throw new AppError("Recipient not found", 404, "USER_NOT_FOUND");
  }

  // If group payment, verify membership
  if (group) {
    const groupDoc = await Group.findOne({
      _id: group,
      "members.user": req.userId,
      isDeleted: false,
    });

    if (!groupDoc) {
      throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
    }
  }

  // Create payment
  const payment = await Payment.create({
    from: req.userId,
    to,
    amount,
    currency: currency || "USD",
    group,
    method: method || "cash",
    notes,
    status: "pending",
  });

  // Update balances
  await updatePaymentBalances(req.userId, to, amount, group);

  // Populate and return
  await payment.populate([
    { path: "from", select: "email firstName lastName avatar" },
    { path: "to", select: "email firstName lastName avatar" },
    { path: "group", select: "name" },
  ]);

  // TODO: Send notification to recipient

  res.status(201).json({
    success: true,
    message: "Payment recorded successfully",
    data: payment,
  });
});

// @desc    Confirm payment received
// @route   PUT /api/payments/:id/confirm
// @access  Private
const confirmPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({
    _id: req.params.id,
    to: req.userId,
    status: "pending",
    isDeleted: false,
  });

  if (!payment) {
    throw new AppError(
      "Payment not found or already processed",
      404,
      "PAYMENT_NOT_FOUND"
    );
  }

  payment.status = "confirmed";
  payment.confirmedAt = new Date();
  await payment.save();

  await payment.populate([
    { path: "from", select: "email firstName lastName avatar" },
    { path: "to", select: "email firstName lastName avatar" },
    { path: "group", select: "name" },
  ]);

  // TODO: Send notification to payer

  res.json({
    success: true,
    message: "Payment confirmed",
    data: payment,
  });
});

// @desc    Reject payment
// @route   PUT /api/payments/:id/reject
// @access  Private
const rejectPayment = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const payment = await Payment.findOne({
    _id: req.params.id,
    to: req.userId,
    status: "pending",
    isDeleted: false,
  });

  if (!payment) {
    throw new AppError(
      "Payment not found or already processed",
      404,
      "PAYMENT_NOT_FOUND"
    );
  }

  // Reverse balance changes
  await updatePaymentBalances(
    payment.to,
    payment.from,
    payment.amount,
    payment.group
  );

  payment.status = "rejected";
  payment.rejectionReason = reason;
  await payment.save();

  // TODO: Send notification to payer

  res.json({
    success: true,
    message: "Payment rejected",
  });
});

// @desc    Delete payment
// @route   DELETE /api/payments/:id
// @access  Private
const deletePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({
    _id: req.params.id,
    from: req.userId,
    isDeleted: false,
  });

  if (!payment) {
    throw new AppError("Payment not found", 404, "PAYMENT_NOT_FOUND");
  }

  // Only allow deletion of pending payments
  if (payment.status !== "pending") {
    throw new AppError(
      "Can only delete pending payments",
      400,
      "CANNOT_DELETE"
    );
  }

  // Reverse balance changes
  await updatePaymentBalances(
    payment.to,
    payment.from,
    payment.amount,
    payment.group
  );

  payment.isDeleted = true;
  await payment.save();

  res.json({
    success: true,
    message: "Payment deleted successfully",
  });
});

// @desc    Get suggested settlements
// @route   GET /api/payments/suggestions
// @access  Private
const getSuggestions = asyncHandler(async (req, res) => {
  const { group } = req.query;

  const query = {
    user: req.userId,
    balance: { $lt: 0 }, // User owes money
  };

  if (group) query.group = group;

  const balances = await Balance.find(query)
    .populate("friend", "email firstName lastName avatar")
    .populate("group", "name");

  const suggestions = balances.map((b) => ({
    to: b.friend,
    amount: Math.abs(b.balance),
    currency: b.currency,
    group: b.group,
  }));

  res.json({
    success: true,
    data: suggestions,
  });
});

// @desc    Get payment history with specific user
// @route   GET /api/payments/history/:userId
// @access  Private
const getPaymentHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const payments = await Payment.find({
    $or: [
      { from: req.userId, to: req.params.userId },
      { from: req.params.userId, to: req.userId },
    ],
    isDeleted: false,
  })
    .populate("from", "email firstName lastName avatar")
    .populate("to", "email firstName lastName avatar")
    .populate("group", "name")
    .sort("-createdAt")
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Payment.countDocuments({
    $or: [
      { from: req.userId, to: req.params.userId },
      { from: req.params.userId, to: req.userId },
    ],
    isDeleted: false,
  });

  res.json({
    success: true,
    data: payments,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Helper function to update balances after payment
const updatePaymentBalances = async (payerId, recipientId, amount, groupId) => {
  // Payer's balance increases (they owe less)
  await Balance.findOneAndUpdate(
    { user: payerId, friend: recipientId, group: groupId },
    {
      $inc: { balance: amount },
      $set: { updatedAt: new Date() },
    },
    { upsert: true }
  );

  // Recipient's balance decreases (they are owed less)
  await Balance.findOneAndUpdate(
    { user: recipientId, friend: payerId, group: groupId },
    {
      $inc: { balance: -amount },
      $set: { updatedAt: new Date() },
    },
    { upsert: true }
  );
};

module.exports = {
  getPayments,
  getPayment,
  createPayment,
  confirmPayment,
  rejectPayment,
  deletePayment,
  getSuggestions,
  getPaymentHistory,
};
