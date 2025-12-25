const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/userController");
const { authenticate } = require("../middleware/auth");
const { mongoIdValidation } = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Search & Get users
router.get("/search", searchUsers);
router.get("/:id", mongoIdValidation("id"), getUserById);

// Friends management
router.get("/friends", getFriends);
router.post("/friends/request", sendFriendRequest);
router.get("/friends/requests", getPendingRequests);
router.put("/friends/accept/:id", mongoIdValidation("id"), acceptFriendRequest);
router.put("/friends/reject/:id", mongoIdValidation("id"), rejectFriendRequest);
router.delete("/friends/:id", mongoIdValidation("id"), removeFriend);

// Balances
router.get("/balances", getBalances);
router.get(
  "/balances/:friendId",
  mongoIdValidation("friendId"),
  getBalanceWithUser
);

module.exports = router;
