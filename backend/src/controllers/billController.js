const Bill = require("../models/Bill");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all bills
// @route   GET /api/bills
// @access  Private
const getBills = asyncHandler(async (req, res) => {
  const { status, isActive } = req.query;

  const query = {
    user: req.userId,
    isDeleted: false,
  };

  if (isActive !== undefined) query.isActive = isActive === "true";

  let bills = await Bill.find(query)
    .populate("category", "name icon color")
    .populate("linkedAccount", "name type")
    .sort("nextDueDate");

  // Filter by status if provided
  if (status) {
    bills = bills.filter((bill) => bill.status === status);
  }

  // Group by status
  const grouped = {
    overdue: bills.filter((b) => b.status === "overdue"),
    due_soon: bills.filter((b) => b.status === "due_soon"),
    upcoming: bills.filter((b) => b.status === "upcoming"),
  };

  // Calculate totals
  const totalDue = bills
    .filter((b) => !b.isPaid)
    .reduce((sum, b) => sum + b.amount, 0);

  res.json({
    success: true,
    data: {
      all: bills,
      grouped,
      summary: {
        total: bills.length,
        overdue: grouped.overdue.length,
        dueSoon: grouped.due_soon.length,
        upcoming: grouped.upcoming.length,
        totalDue,
      },
    },
  });
});

// @desc    Get single bill
// @route   GET /api/bills/:id
// @access  Private
const getBill = asyncHandler(async (req, res) => {
  const bill = await Bill.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  })
    .populate("category", "name icon color")
    .populate("linkedAccount", "name type");

  if (!bill) {
    throw new AppError("Bill not found", 404, "BILL_NOT_FOUND");
  }

  res.json({
    success: true,
    data: bill,
  });
});

// @desc    Create bill
// @route   POST /api/bills
// @access  Private
const createBill = asyncHandler(async (req, res) => {
  const {
    name,
    category,
    amount,
    currency,
    dueDate,
    frequency,
    reminderDays,
    reminderEnabled,
    autoPay,
    linkedAccount,
    payeeName,
    payeeAccountNumber,
    color,
    icon,
    notes,
  } = req.body;

  const bill = await Bill.create({
    user: req.userId,
    name,
    category,
    amount,
    currency: currency || "USD",
    dueDate,
    nextDueDate: dueDate,
    frequency: frequency || "monthly",
    reminderDays: reminderDays || 3,
    reminderEnabled: reminderEnabled !== false,
    autoPay,
    linkedAccount,
    payeeName,
    payeeAccountNumber,
    color,
    icon,
    notes,
  });

  await bill.populate([
    { path: "category", select: "name icon color" },
    { path: "linkedAccount", select: "name type" },
  ]);

  res.status(201).json({
    success: true,
    message: "Bill created successfully",
    data: bill,
  });
});

// @desc    Update bill
// @route   PUT /api/bills/:id
// @access  Private
const updateBill = asyncHandler(async (req, res) => {
  const bill = await Bill.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!bill) {
    throw new AppError("Bill not found", 404, "BILL_NOT_FOUND");
  }

  const allowedFields = [
    "name",
    "category",
    "amount",
    "currency",
    "dueDate",
    "frequency",
    "reminderDays",
    "reminderEnabled",
    "autoPay",
    "linkedAccount",
    "payeeName",
    "payeeAccountNumber",
    "isActive",
    "color",
    "icon",
    "notes",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      bill[field] = req.body[field];
    }
  });

  // Update next due date if dueDate changed
  if (req.body.dueDate) {
    bill.nextDueDate = req.body.dueDate;
  }

  await bill.save();
  await bill.populate([
    { path: "category", select: "name icon color" },
    { path: "linkedAccount", select: "name type" },
  ]);

  res.json({
    success: true,
    message: "Bill updated successfully",
    data: bill,
  });
});

// @desc    Mark bill as paid
// @route   PUT /api/bills/:id/pay
// @access  Private
const markAsPaid = asyncHandler(async (req, res) => {
  const { amount, note } = req.body;

  const bill = await Bill.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!bill) {
    throw new AppError("Bill not found", 404, "BILL_NOT_FOUND");
  }

  // Add to payment history
  bill.paymentHistory.push({
    amount: amount || bill.amount,
    date: new Date(),
    note,
  });

  bill.lastPaidDate = new Date();
  bill.lastPaidAmount = amount || bill.amount;
  bill.isPaid = true;

  // Calculate next due date for recurring bills
  if (bill.frequency !== "one_time") {
    const nextDate = new Date(bill.nextDueDate);
    switch (bill.frequency) {
      case "weekly":
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case "biweekly":
        nextDate.setDate(nextDate.getDate() + 14);
        break;
      case "monthly":
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case "quarterly":
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
      case "yearly":
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
    }
    bill.nextDueDate = nextDate;
    bill.isPaid = false; // Reset for next cycle
  }

  await bill.save();

  res.json({
    success: true,
    message: "Bill marked as paid",
    data: bill,
  });
});

// @desc    Skip bill payment
// @route   PUT /api/bills/:id/skip
// @access  Private
const skipPayment = asyncHandler(async (req, res) => {
  const bill = await Bill.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!bill) {
    throw new AppError("Bill not found", 404, "BILL_NOT_FOUND");
  }

  // Move to next due date without recording payment
  if (bill.frequency !== "one_time") {
    const nextDate = new Date(bill.nextDueDate);
    switch (bill.frequency) {
      case "weekly":
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case "biweekly":
        nextDate.setDate(nextDate.getDate() + 14);
        break;
      case "monthly":
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case "quarterly":
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
      case "yearly":
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
    }
    bill.nextDueDate = nextDate;
  }

  await bill.save();

  res.json({
    success: true,
    message: "Bill payment skipped",
    data: bill,
  });
});

// @desc    Delete bill
// @route   DELETE /api/bills/:id
// @access  Private
const deleteBill = asyncHandler(async (req, res) => {
  const bill = await Bill.findOne({
    _id: req.params.id,
    user: req.userId,
    isDeleted: false,
  });

  if (!bill) {
    throw new AppError("Bill not found", 404, "BILL_NOT_FOUND");
  }

  bill.isDeleted = true;
  await bill.save();

  res.json({
    success: true,
    message: "Bill deleted successfully",
  });
});

// @desc    Get upcoming bills
// @route   GET /api/bills/upcoming
// @access  Private
const getUpcoming = asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;

  const endDate = new Date();
  endDate.setDate(endDate.getDate() + parseInt(days));

  const bills = await Bill.find({
    user: req.userId,
    isActive: true,
    isDeleted: false,
    nextDueDate: { $lte: endDate },
  })
    .populate("category", "name icon color")
    .sort("nextDueDate");

  const totalDue = bills.reduce((sum, b) => sum + b.amount, 0);

  res.json({
    success: true,
    data: {
      bills,
      summary: {
        count: bills.length,
        totalDue,
      },
    },
  });
});

// @desc    Get bill calendar
// @route   GET /api/bills/calendar
// @access  Private
const getCalendar = asyncHandler(async (req, res) => {
  const { month, year } = req.query;

  const targetMonth = parseInt(month) || new Date().getMonth();
  const targetYear = parseInt(year) || new Date().getFullYear();

  const startDate = new Date(targetYear, targetMonth, 1);
  const endDate = new Date(targetYear, targetMonth + 1, 0);

  const bills = await Bill.find({
    user: req.userId,
    isActive: true,
    isDeleted: false,
    nextDueDate: {
      $gte: startDate,
      $lte: endDate,
    },
  })
    .populate("category", "name icon color")
    .sort("nextDueDate");

  // Group by day
  const calendar = {};
  bills.forEach((bill) => {
    const day = new Date(bill.nextDueDate).getDate();
    if (!calendar[day]) {
      calendar[day] = [];
    }
    calendar[day].push(bill);
  });

  res.json({
    success: true,
    data: {
      month: targetMonth,
      year: targetYear,
      calendar,
      bills,
    },
  });
});

module.exports = {
  getBills,
  getBill,
  createBill,
  updateBill,
  markAsPaid,
  skipPayment,
  deleteBill,
  getUpcoming,
  getCalendar,
};
