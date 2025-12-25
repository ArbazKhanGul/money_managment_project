const User = require("../models/User");
const Friendship = require("../models/Friendship");
const Balance = require("../models/Balance");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// @desc    Search users
// @route   GET /api/users/search
// @access  Private
const searchUsers = asyncHandler(async (req, res) => {
  const { q, limit = 10 } = req.query;

  if (!q || q.length < 2) {
    return res.json({
      success: true,
      data: [],
    });
  }

  const users = await User.find({
    _id: { $ne: req.userId },
    isActive: true,
    $or: [
      { email: { $regex: q, $options: "i" } },
      { firstName: { $regex: q, $options: "i" } },
      { lastName: { $regex: q, $options: "i" } },
    ],
  })
    .select("email firstName lastName avatar")
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: users,
  });
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    "email firstName lastName avatar"
  );

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  res.json({
    success: true,
    data: user,
  });
});

// @desc    Get friends
// @route   GET /api/users/friends
// @access  Private
const getFriends = asyncHandler(async (req, res) => {
  const friendships = await Friendship.find({
    $or: [
      { requester: req.userId, status: "accepted" },
      { recipient: req.userId, status: "accepted" },
    ],
  }).populate("requester recipient", "email firstName lastName avatar");

  const friends = friendships.map((f) => {
    const friend = f.requester._id.equals(req.userId)
      ? f.recipient
      : f.requester;
    return {
      id: friend._id,
      email: friend.email,
      firstName: friend.firstName,
      lastName: friend.lastName,
      avatar: friend.avatar,
      friendshipId: f._id,
    };
  });

  res.json({
    success: true,
    data: friends,
  });
});

// @desc    Send friend request
// @route   POST /api/users/friends/request
// @access  Private
const sendFriendRequest = asyncHandler(async (req, res) => {
  const { email } = req.body;

  // Find recipient
  const recipient = await User.findOne({ email: email.toLowerCase() });
  if (!recipient) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (recipient._id.equals(req.userId)) {
    throw new AppError(
      "Cannot send friend request to yourself",
      400,
      "SELF_REQUEST"
    );
  }

  // Check existing friendship
  const existing = await Friendship.findOne({
    $or: [
      { requester: req.userId, recipient: recipient._id },
      { requester: recipient._id, recipient: req.userId },
    ],
  });

  if (existing) {
    if (existing.status === "accepted") {
      throw new AppError("Already friends", 400, "ALREADY_FRIENDS");
    }
    if (existing.status === "pending") {
      throw new AppError("Friend request already sent", 400, "REQUEST_EXISTS");
    }
    if (existing.status === "blocked") {
      throw new AppError("Cannot send request", 400, "BLOCKED");
    }
  }

  // Create friendship request
  const friendship = await Friendship.create({
    requester: req.userId,
    recipient: recipient._id,
    status: "pending",
  });

  // TODO: Send notification to recipient

  res.status(201).json({
    success: true,
    message: "Friend request sent",
    data: friendship,
  });
});

// @desc    Get pending friend requests
// @route   GET /api/users/friends/requests
// @access  Private
const getPendingRequests = asyncHandler(async (req, res) => {
  const requests = await Friendship.find({
    recipient: req.userId,
    status: "pending",
  }).populate("requester", "email firstName lastName avatar");

  res.json({
    success: true,
    data: requests,
  });
});

// @desc    Accept friend request
// @route   PUT /api/users/friends/accept/:id
// @access  Private
const acceptFriendRequest = asyncHandler(async (req, res) => {
  const friendship = await Friendship.findOne({
    _id: req.params.id,
    recipient: req.userId,
    status: "pending",
  });

  if (!friendship) {
    throw new AppError("Friend request not found", 404, "REQUEST_NOT_FOUND");
  }

  friendship.status = "accepted";
  friendship.acceptedAt = new Date();
  await friendship.save();

  // TODO: Send notification to requester

  res.json({
    success: true,
    message: "Friend request accepted",
  });
});

// @desc    Reject friend request
// @route   PUT /api/users/friends/reject/:id
// @access  Private
const rejectFriendRequest = asyncHandler(async (req, res) => {
  const friendship = await Friendship.findOne({
    _id: req.params.id,
    recipient: req.userId,
    status: "pending",
  });

  if (!friendship) {
    throw new AppError("Friend request not found", 404, "REQUEST_NOT_FOUND");
  }

  friendship.status = "rejected";
  friendship.rejectedAt = new Date();
  await friendship.save();

  res.json({
    success: true,
    message: "Friend request rejected",
  });
});

// @desc    Remove friend
// @route   DELETE /api/users/friends/:id
// @access  Private
const removeFriend = asyncHandler(async (req, res) => {
  const friendship = await Friendship.findOne({
    $or: [
      { requester: req.userId, recipient: req.params.id },
      { requester: req.params.id, recipient: req.userId },
    ],
    status: "accepted",
  });

  if (!friendship) {
    throw new AppError("Friendship not found", 404, "FRIENDSHIP_NOT_FOUND");
  }

  await friendship.deleteOne();

  res.json({
    success: true,
    message: "Friend removed",
  });
});

// @desc    Get balances with friends
// @route   GET /api/users/balances
// @access  Private
const getBalances = asyncHandler(async (req, res) => {
  const balances = await Balance.find({
    user: req.userId,
    balance: { $ne: 0 },
  }).populate("friend", "email firstName lastName avatar");

  // Calculate totals
  let totalOwed = 0;
  let totalOwe = 0;

  balances.forEach((b) => {
    if (b.balance > 0) {
      totalOwed += b.balance;
    } else {
      totalOwe += Math.abs(b.balance);
    }
  });

  res.json({
    success: true,
    data: {
      balances,
      summary: {
        totalOwed,
        totalOwe,
        netBalance: totalOwed - totalOwe,
      },
    },
  });
});

// @desc    Get balance with specific user
// @route   GET /api/users/balances/:friendId
// @access  Private
const getBalanceWithUser = asyncHandler(async (req, res) => {
  const balance = await Balance.findOne({
    user: req.userId,
    friend: req.params.friendId,
  });

  res.json({
    success: true,
    data: balance || { balance: 0, currency: "USD" },
  });
});

module.exports = {
  searchUsers,
  getUserById,
  getFriends,
  sendFriendRequest,
  getPendingRequests,
  acceptFriendRequest,
  rejectFriendRequest,
  removeFriend,
  getBalances,
  getBalanceWithUser,
};
