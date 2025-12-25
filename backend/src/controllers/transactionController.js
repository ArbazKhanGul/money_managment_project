const Transaction = require("../models/Transaction");
const Account = require("../models/Account");
const Category = require("../models/Category");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private
const getTransactions = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    type,
    account,
    category,
    startDate,
    endDate,
    minAmount,
    maxAmount,
    search,
  } = req.query;

  const query = {
    user: req.userId,
    isDeleted: false,
  };

  if (type) query.type = type;
  if (account) query.account = account;
  if (category) query.category = category;

  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  if (minAmount || maxAmount) {
    query.amount = {};
    if (minAmount) query.amount.$gte = parseFloat(minAmount);
    if (maxAmount) query.amount.$lte = parseFloat(maxAmount);
  }

  if (search) {
    query.$or = [
      { description: { $regex: search, $options: "i" } },
      { notes: { $regex: search, $options: "i" } },
      { "merchant.name": { $regex: search, $options: "i" } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const transactions = await Transaction.find(query)
    .populate("account", "name type icon color")
    .populate("category", "name icon color")
    .populate("toAccount", "name type")
    .sort("-date -createdAt")
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Transaction.countDocuments(query);

  // Calculate summary
  const summary = await Transaction.aggregate([
    { $match: { user: req.userId, isDeleted: false } },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ]);

  res.json({
    success: true,
    data: transactions,
    summary: summary.reduce((acc, s) => {
      acc[s._id] = { total: s.total, count: s.count };
      return acc;
    }, {}),
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
const getTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  })
    .populate("account", "name type icon color")
    .populate("category", "name icon color")
    .populate("toAccount", "name type");

  if (!transaction) {
    throw new AppError("Transaction not found", 404, "TRANSACTION_NOT_FOUND");
  }

  res.json({
    success: true,
    data: transaction,
  });
});

// @desc    Create transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = asyncHandler(async (req, res) => {
  const {
    type,
    amount,
    currency,
    description,
    account,
    toAccount,
    category,
    date,
    notes,
    merchant,
    location,
    tags,
    isRecurring,
    recurringConfig,
    receiptUrl,
  } = req.body;

  // Verify account belongs to user
  const accountDoc = await Account.findOne({
    _id: account,
    user: req.userId,
    isDeleted: false,
  });

  if (!accountDoc) {
    throw new AppError("Account not found", 404, "ACCOUNT_NOT_FOUND");
  }

  // For transfers, verify toAccount
  if (type === "transfer") {
    if (!toAccount) {
      throw new AppError(
        "Destination account required for transfer",
        400,
        "MISSING_TO_ACCOUNT"
      );
    }

    const toAccountDoc = await Account.findOne({
      _id: toAccount,
      user: req.userId,
      isDeleted: false,
    });

    if (!toAccountDoc) {
      throw new AppError(
        "Destination account not found",
        404,
        "TO_ACCOUNT_NOT_FOUND"
      );
    }
  }

  // Create transaction
  const transaction = await Transaction.create({
    user: req.userId,
    type,
    amount,
    currency: currency || "USD",
    description,
    account,
    toAccount: type === "transfer" ? toAccount : undefined,
    category,
    date: date || new Date(),
    notes,
    merchant,
    location,
    tags,
    isRecurring,
    recurringConfig,
    receiptUrl,
  });

  // Update account balance
  await updateAccountBalance(account, type, amount);
  if (type === "transfer" && toAccount) {
    await updateAccountBalance(toAccount, "income", amount);
  }

  await transaction.populate([
    { path: "account", select: "name type icon color" },
    { path: "category", select: "name icon color" },
    { path: "toAccount", select: "name type" },
  ]);

  res.status(201).json({
    success: true,
    message: "Transaction created successfully",
    data: transaction,
  });
});

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!transaction) {
    throw new AppError("Transaction not found", 404, "TRANSACTION_NOT_FOUND");
  }

  // Store old values
  const oldAmount = transaction.amount;
  const oldType = transaction.type;
  const oldAccount = transaction.account;
  const oldToAccount = transaction.toAccount;

  // Update allowed fields
  const allowedFields = [
    "type",
    "amount",
    "currency",
    "description",
    "account",
    "toAccount",
    "category",
    "date",
    "notes",
    "merchant",
    "location",
    "tags",
    "receiptUrl",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      transaction[field] = req.body[field];
    }
  });

  await transaction.save();

  // Recalculate account balances
  // Reverse old transaction
  await updateAccountBalance(oldAccount, oldType, -oldAmount);
  if (oldType === "transfer" && oldToAccount) {
    await updateAccountBalance(oldToAccount, "income", -oldAmount);
  }

  // Apply new transaction
  await updateAccountBalance(
    transaction.account,
    transaction.type,
    transaction.amount
  );
  if (transaction.type === "transfer" && transaction.toAccount) {
    await updateAccountBalance(
      transaction.toAccount,
      "income",
      transaction.amount
    );
  }

  await transaction.populate([
    { path: "account", select: "name type icon color" },
    { path: "category", select: "name icon color" },
    { path: "toAccount", select: "name type" },
  ]);

  res.json({
    success: true,
    message: "Transaction updated successfully",
    data: transaction,
  });
});

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!transaction) {
    throw new AppError("Transaction not found", 404, "TRANSACTION_NOT_FOUND");
  }

  // Reverse account balance
  await updateAccountBalance(
    transaction.account,
    transaction.type,
    -transaction.amount
  );
  if (transaction.type === "transfer" && transaction.toAccount) {
    await updateAccountBalance(
      transaction.toAccount,
      "income",
      -transaction.amount
    );
  }

  // Soft delete
  transaction.isDeleted = true;
  await transaction.save();

  res.json({
    success: true,
    message: "Transaction deleted successfully",
  });
});

// @desc    Get transaction statistics
// @route   GET /api/transactions/stats
// @access  Private
const getStats = asyncHandler(async (req, res) => {
  const { period = "month", startDate, endDate } = req.query;

  let dateFilter = {};
  const now = new Date();

  if (startDate && endDate) {
    dateFilter = {
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    };
  } else {
    // Default to current period
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    dateFilter = { date: { $gte: start, $lte: end } };
  }

  // Income vs Expense
  const summary = await Transaction.aggregate([
    {
      $match: {
        user: req.userId,
        isDeleted: false,
        type: { $in: ["income", "expense"] },
        ...dateFilter,
      },
    },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ]);

  // By category
  const byCategory = await Transaction.aggregate([
    {
      $match: {
        user: req.userId,
        isDeleted: false,
        type: "expense",
        ...dateFilter,
      },
    },
    {
      $group: {
        _id: "$category",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
    { $limit: 10 },
  ]);

  // Populate categories
  await Category.populate(byCategory, {
    path: "_id",
    select: "name icon color",
  });

  // Daily trend
  const dailyTrend = await Transaction.aggregate([
    {
      $match: {
        user: req.userId,
        isDeleted: false,
        ...dateFilter,
      },
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { "_id.date": 1 } },
  ]);

  res.json({
    success: true,
    data: {
      summary: summary.reduce((acc, s) => {
        acc[s._id] = { total: s.total, count: s.count };
        return acc;
      }, {}),
      byCategory: byCategory.map((c) => ({
        category: c._id,
        total: c.total,
        count: c.count,
      })),
      dailyTrend,
    },
  });
});

// @desc    Bulk create transactions
// @route   POST /api/transactions/bulk
// @access  Private
const bulkCreate = asyncHandler(async (req, res) => {
  const { transactions } = req.body;

  if (!Array.isArray(transactions) || transactions.length === 0) {
    throw new AppError("Transactions array is required", 400, "INVALID_INPUT");
  }

  if (transactions.length > 100) {
    throw new AppError(
      "Maximum 100 transactions per request",
      400,
      "TOO_MANY_TRANSACTIONS"
    );
  }

  const created = [];
  const errors = [];

  for (let i = 0; i < transactions.length; i++) {
    try {
      const t = transactions[i];

      // Verify account
      const accountDoc = await Account.findOne({
        _id: t.account,
        user: req.userId,
        isDeleted: false,
      });

      if (!accountDoc) {
        errors.push({ index: i, error: "Account not found" });
        continue;
      }

      const transaction = await Transaction.create({
        ...t,
        user: req.userId,
      });

      // Update account balance
      await updateAccountBalance(t.account, t.type, t.amount);

      created.push(transaction);
    } catch (error) {
      errors.push({ index: i, error: error.message });
    }
  }

  res.status(201).json({
    success: true,
    message: `Created ${created.length} transactions`,
    data: {
      created: created.length,
      errors: errors.length,
      errorDetails: errors,
    },
  });
});

// Helper function to update account balance
const updateAccountBalance = async (accountId, type, amount) => {
  let balanceChange = 0;

  switch (type) {
    case "income":
      balanceChange = amount;
      break;
    case "expense":
      balanceChange = -amount;
      break;
    case "transfer":
      balanceChange = -amount;
      break;
    default:
      balanceChange = 0;
  }

  await Account.findByIdAndUpdate(accountId, {
    $inc: { balance: balanceChange },
  });
};

module.exports = {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getStats,
  bulkCreate,
};
