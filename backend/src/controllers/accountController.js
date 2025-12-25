const Account = require("../models/Account");
const Transaction = require("../models/Transaction");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all accounts
// @route   GET /api/accounts
// @access  Private
const getAccounts = asyncHandler(async (req, res) => {
  const { type, includeHidden } = req.query;

  const query = {
    user: req.userId,
    isDeleted: false,
  };

  if (type) query.type = type;
  if (includeHidden !== "true") query.isHidden = false;

  const accounts = await Account.find(query).sort("sortOrder name");

  // Calculate total balance
  const totals = accounts.reduce(
    (acc, account) => {
      if (account.type === "credit_card" || account.type === "loan") {
        acc.liabilities += Math.abs(account.balance);
      } else {
        acc.assets += account.balance;
      }
      return acc;
    },
    { assets: 0, liabilities: 0 }
  );

  res.json({
    success: true,
    data: {
      accounts,
      summary: {
        ...totals,
        netWorth: totals.assets - totals.liabilities,
        totalAccounts: accounts.length,
      },
    },
  });
});

// @desc    Get single account
// @route   GET /api/accounts/:id
// @access  Private
const getAccount = asyncHandler(async (req, res) => {
  const account = await Account.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!account) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  res.json({
    success: true,
    data: account,
  });
});

// @desc    Create account
// @route   POST /api/accounts
// @access  Private
const createAccount = asyncHandler(async (req, res) => {
  const {
    name,
    type,
    balance,
    currency,
    institution,
    accountNumber,
    color,
    icon,
    creditLimit,
    interestRate,
    dueDate,
    notes,
  } = req.body;

  // Get next sort order
  const lastAccount = await Account.findOne({ user: req.userId })
    .sort("-sortOrder")
    .select("sortOrder");
  const sortOrder = lastAccount ? lastAccount.sortOrder + 1 : 0;

  const account = await Account.create({
    user: req.userId,
    name,
    type,
    balance: balance || 0,
    currency: currency || "USD",
    institution,
    accountNumber,
    color,
    icon,
    creditLimit,
    interestRate,
    dueDate,
    notes,
    sortOrder,
  });

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: account,
  });
});

// @desc    Update account
// @route   PUT /api/accounts/:id
// @access  Private
const updateAccount = asyncHandler(async (req, res) => {
  const account = await Account.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!account) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  const allowedFields = [
    "name",
    "type",
    "currency",
    "institution",
    "accountNumber",
    "color",
    "icon",
    "creditLimit",
    "interestRate",
    "dueDate",
    "notes",
    "isHidden",
    "sortOrder",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      account[field] = req.body[field];
    }
  });

  await account.save();

  res.json({
    success: true,
    message: "Account updated successfully",
    data: account,
  });
});

// @desc    Update account balance manually
// @route   PUT /api/accounts/:id/balance
// @access  Private
const updateBalance = asyncHandler(async (req, res) => {
  const { balance, note } = req.body;

  const account = await Account.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!account) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  const oldBalance = account.balance;
  const difference = balance - oldBalance;

  account.balance = balance;
  await account.save();

  // Create adjustment transaction
  if (difference !== 0) {
    await Transaction.create({
      user: req.userId,
      type: difference > 0 ? "income" : "expense",
      amount: Math.abs(difference),
      description: note || "Balance adjustment",
      account: account._id,
      date: new Date(),
      isManualAdjustment: true,
    });
  }

  res.json({
    success: true,
    message: "Balance updated successfully",
    data: account,
  });
});

// @desc    Delete account
// @route   DELETE /api/accounts/:id
// @access  Private
const deleteAccount = asyncHandler(async (req, res) => {
  const account = await Account.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!account) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  // Check if there are transactions
  const transactionCount = await Transaction.countDocuments({
    account: account._id,
    isDeleted: false,
  });

  if (transactionCount > 0 && !req.query.force) {
    throw new AppError(
      `Account has ${transactionCount} transactions. Use force=true to delete anyway.`,
      400,
      "HAS_TRANSACTIONS"
    );
  }

  // Soft delete
  account.isDeleted = true;
  await account.save();

  // Also soft delete transactions if force delete
  if (req.query.force) {
    await Transaction.updateMany({ account: account._id }, { isDeleted: true });
  }

  res.json({
    success: true,
    message: "Account deleted successfully",
  });
});

// @desc    Get account transactions
// @route   GET /api/accounts/:id/transactions
// @access  Private
const getAccountTransactions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, startDate, endDate } = req.query;

  // Verify account belongs to user
  const account = await Account.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!account) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  const query = {
    $or: [{ account: req.params.id }, { toAccount: req.params.id }],
    isDeleted: false,
  };

  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const transactions = await Transaction.find(query)
    .populate("category", "name icon color")
    .populate("account", "name type")
    .populate("toAccount", "name type")
    .sort("-date -createdAt")
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Transaction.countDocuments(query);

  res.json({
    success: true,
    data: transactions,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Reorder accounts
// @route   PUT /api/accounts/reorder
// @access  Private
const reorderAccounts = asyncHandler(async (req, res) => {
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

  await Account.bulkWrite(bulkOps);

  res.json({
    success: true,
    message: "Accounts reordered successfully",
  });
});

// @desc    Get account statistics
// @route   GET /api/accounts/:id/stats
// @access  Private
const getAccountStats = asyncHandler(async (req, res) => {
  const { period = "month" } = req.query;

  // Verify account belongs to user
  const account = await Account.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!account) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  // Calculate date range
  const now = new Date();
  let startDate;

  switch (period) {
    case "week":
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case "month":
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case "year":
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  // Get statistics
  const stats = await Transaction.aggregate([
    {
      $match: {
        account: account._id,
        isDeleted: false,
        date: { $gte: startDate, $lte: now },
      },
    },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
        avg: { $avg: "$amount" },
      },
    },
  ]);

  // Daily balance trend
  const dailyTrend = await Transaction.aggregate([
    {
      $match: {
        account: account._id,
        isDeleted: false,
        date: { $gte: startDate, $lte: now },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        income: {
          $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] },
        },
        expense: {
          $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] },
        },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    data: {
      account: {
        id: account._id,
        name: account.name,
        balance: account.balance,
        type: account.type,
      },
      summary: stats.reduce((acc, s) => {
        acc[s._id] = { total: s.total, count: s.count, avg: s.avg };
        return acc;
      }, {}),
      dailyTrend,
    },
  });
});

module.exports = {
  getAccounts,
  getAccount,
  createAccount,
  updateAccount,
  updateBalance,
  deleteAccount,
  getAccountTransactions,
  reorderAccounts,
  getAccountStats,
};
