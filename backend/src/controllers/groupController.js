const Group = require("../models/Group");
const User = require("../models/User");
const Expense = require("../models/Expense");
const Balance = require("../models/Balance");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Get all groups for user
// @route   GET /api/groups
// @access  Private
const getGroups = asyncHandler(async (req, res) => {
  const groups = await Group.find({
    "members.user": req.userId,
    isDeleted: false,
  })
    .populate("members.user", "email firstName lastName avatar")
    .populate("createdBy", "email firstName lastName")
    .sort("-updatedAt");

  res.json({
    success: true,
    data: groups,
  });
});

// @desc    Get single group
// @route   GET /api/groups/:id
// @access  Private
const getGroup = asyncHandler(async (req, res) => {
  const group = await Group.findOne({
    _id: req.params.id,
    "members.user": req.userId,
    isDeleted: false,
  })
    .populate("members.user", "email firstName lastName avatar")
    .populate("createdBy", "email firstName lastName");

  if (!group) {
    throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
  }

  res.json({
    success: true,
    data: group,
  });
});

// @desc    Create group
// @route   POST /api/groups
// @access  Private
const createGroup = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    type,
    category,
    members,
    imageUrl,
    simplifyDebts,
  } = req.body;

  // Create group with creator as admin
  const groupMembers = [
    {
      user: req.userId,
      role: "admin",
      joinedAt: new Date(),
    },
  ];

  // Add other members if provided
  if (members && members.length > 0) {
    for (const memberEmail of members) {
      const user = await User.findOne({ email: memberEmail.toLowerCase() });
      if (user && !user._id.equals(req.userId)) {
        groupMembers.push({
          user: user._id,
          role: "member",
          joinedAt: new Date(),
        });
      }
    }
  }

  const group = await Group.create({
    name,
    description,
    type: type || "other",
    category,
    members: groupMembers,
    createdBy: req.userId,
    imageUrl,
    simplifyDebts: simplifyDebts !== false,
  });

  await group.populate("members.user", "email firstName lastName avatar");

  res.status(201).json({
    success: true,
    message: "Group created successfully",
    data: group,
  });
});

// @desc    Update group
// @route   PUT /api/groups/:id
// @access  Private (Admin only)
const updateGroup = asyncHandler(async (req, res) => {
  const group = await Group.findOne({
    _id: req.params.id,
    isDeleted: false,
  });

  if (!group) {
    throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
  }

  // Check if user is admin
  const member = group.members.find((m) => m.user.equals(req.userId));
  if (!member || member.role !== "admin") {
    throw new AppError("Only admin can update group", 403, "NOT_ADMIN");
  }

  const allowedFields = [
    "name",
    "description",
    "type",
    "category",
    "imageUrl",
    "simplifyDebts",
  ];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      group[field] = req.body[field];
    }
  });

  await group.save();
  await group.populate("members.user", "email firstName lastName avatar");

  res.json({
    success: true,
    message: "Group updated successfully",
    data: group,
  });
});

// @desc    Add member to group
// @route   POST /api/groups/:id/members
// @access  Private
const addMember = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const group = await Group.findOne({
    _id: req.params.id,
    "members.user": req.userId,
    isDeleted: false,
  });

  if (!group) {
    throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
  }

  // Find user by email
  const newMember = await User.findOne({ email: email.toLowerCase() });
  if (!newMember) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  // Check if already a member
  const existing = group.members.find((m) => m.user.equals(newMember._id));
  if (existing) {
    throw new AppError("User is already a member", 400, "ALREADY_MEMBER");
  }

  group.members.push({
    user: newMember._id,
    role: "member",
    joinedAt: new Date(),
  });

  await group.save();
  await group.populate("members.user", "email firstName lastName avatar");

  // TODO: Send notification to new member

  res.json({
    success: true,
    message: "Member added successfully",
    data: group,
  });
});

// @desc    Remove member from group
// @route   DELETE /api/groups/:id/members/:memberId
// @access  Private (Admin only for removing others)
const removeMember = asyncHandler(async (req, res) => {
  const group = await Group.findOne({
    _id: req.params.id,
    isDeleted: false,
  });

  if (!group) {
    throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
  }

  const currentMember = group.members.find((m) => m.user.equals(req.userId));
  const targetMemberId = req.params.memberId;

  // Self-removal (leaving group)
  if (targetMemberId === req.userId.toString()) {
    // Check if only admin
    const admins = group.members.filter((m) => m.role === "admin");
    if (admins.length === 1 && admins[0].user.equals(req.userId)) {
      throw new AppError(
        "Cannot leave group. Assign another admin first.",
        400,
        "LAST_ADMIN"
      );
    }

    group.members = group.members.filter((m) => !m.user.equals(req.userId));
  } else {
    // Removing another member - must be admin
    if (!currentMember || currentMember.role !== "admin") {
      throw new AppError("Only admin can remove members", 403, "NOT_ADMIN");
    }

    group.members = group.members.filter(
      (m) => m.user.toString() !== targetMemberId
    );
  }

  await group.save();
  await group.populate("members.user", "email firstName lastName avatar");

  res.json({
    success: true,
    message: "Member removed successfully",
    data: group,
  });
});

// @desc    Update member role
// @route   PUT /api/groups/:id/members/:memberId/role
// @access  Private (Admin only)
const updateMemberRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  const group = await Group.findOne({
    _id: req.params.id,
    isDeleted: false,
  });

  if (!group) {
    throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
  }

  // Check if user is admin
  const currentMember = group.members.find((m) => m.user.equals(req.userId));
  if (!currentMember || currentMember.role !== "admin") {
    throw new AppError("Only admin can change roles", 403, "NOT_ADMIN");
  }

  // Find target member
  const targetMember = group.members.find(
    (m) => m.user.toString() === req.params.memberId
  );
  if (!targetMember) {
    throw new AppError("Member not found", 404, "MEMBER_NOT_FOUND");
  }

  targetMember.role = role;
  await group.save();

  res.json({
    success: true,
    message: "Member role updated",
  });
});

// @desc    Delete group
// @route   DELETE /api/groups/:id
// @access  Private (Admin only)
const deleteGroup = asyncHandler(async (req, res) => {
  const group = await Group.findOne({
    _id: req.params.id,
    isDeleted: false,
  });

  if (!group) {
    throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
  }

  // Check if user is admin
  const member = group.members.find((m) => m.user.equals(req.userId));
  if (!member || member.role !== "admin") {
    throw new AppError("Only admin can delete group", 403, "NOT_ADMIN");
  }

  // Soft delete
  group.isDeleted = true;
  await group.save();

  // Also soft delete all group expenses
  await Expense.updateMany({ group: group._id }, { isDeleted: true });

  res.json({
    success: true,
    message: "Group deleted successfully",
  });
});

// @desc    Get group balances
// @route   GET /api/groups/:id/balances
// @access  Private
const getGroupBalances = asyncHandler(async (req, res) => {
  const group = await Group.findOne({
    _id: req.params.id,
    "members.user": req.userId,
    isDeleted: false,
  }).populate("members.user", "email firstName lastName avatar");

  if (!group) {
    throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
  }

  // Get all balances for this group
  const balances = await Balance.find({ group: group._id })
    .populate("user", "email firstName lastName avatar")
    .populate("friend", "email firstName lastName avatar");

  // Calculate simplified debts if enabled
  let settlements = [];
  if (group.simplifyDebts) {
    settlements = calculateSimplifiedDebts(balances, group.members);
  }

  res.json({
    success: true,
    data: {
      balances,
      settlements,
    },
  });
});

// Helper function to calculate simplified debts
const calculateSimplifiedDebts = (balances, members) => {
  // Create net balance for each member
  const netBalances = new Map();

  members.forEach((m) => {
    netBalances.set(m.user._id.toString(), 0);
  });

  balances.forEach((b) => {
    const userId = b.user._id?.toString() || b.user.toString();
    const friendId = b.friend._id?.toString() || b.friend.toString();

    if (netBalances.has(userId)) {
      netBalances.set(userId, netBalances.get(userId) + b.balance);
    }
  });

  // Separate into debtors and creditors
  const debtors = [];
  const creditors = [];

  netBalances.forEach((balance, oderId) => {
    if (balance < 0) {
      debtors.push({ userId: oderId, amount: Math.abs(balance) });
    } else if (balance > 0) {
      creditors.push({ userId: oderId, amount: balance });
    }
  });

  // Sort by amount
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  // Calculate settlements
  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.amount, creditor.amount);

    if (amount > 0.01) {
      settlements.push({
        from: debtor.userId,
        to: creditor.userId,
        amount: Math.round(amount * 100) / 100,
      });
    }

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount < 0.01) i++;
    if (creditor.amount < 0.01) j++;
  }

  return settlements;
};

// @desc    Get group statistics
// @route   GET /api/groups/:id/stats
// @access  Private
const getGroupStats = asyncHandler(async (req, res) => {
  const group = await Group.findOne({
    _id: req.params.id,
    "members.user": req.userId,
    isDeleted: false,
  });

  if (!group) {
    throw new AppError("Group not found", 404, "GROUP_NOT_FOUND");
  }

  // Get expense statistics
  const expenses = await Expense.find({
    group: group._id,
    isDeleted: false,
  });

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const expenseCount = expenses.length;

  // Expenses by category
  const byCategory = {};
  expenses.forEach((e) => {
    const cat = e.category?.toString() || "uncategorized";
    byCategory[cat] = (byCategory[cat] || 0) + e.amount;
  });

  // Expenses by member
  const byMember = {};
  expenses.forEach((e) => {
    const payer = e.paidBy.toString();
    byMember[payer] = (byMember[payer] || 0) + e.amount;
  });

  res.json({
    success: true,
    data: {
      totalExpenses,
      expenseCount,
      byCategory,
      byMember,
      memberCount: group.members.length,
    },
  });
});

module.exports = {
  getGroups,
  getGroup,
  createGroup,
  updateGroup,
  addMember,
  removeMember,
  updateMemberRole,
  deleteGroup,
  getGroupBalances,
  getGroupStats,
};
