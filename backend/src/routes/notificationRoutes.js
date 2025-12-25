const express = require("express");
const router = express.Router();
const {
  getNotifications,
  getNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAll,
  getUnreadCount,
} = require("../controllers/notificationController");
const { authenticate } = require("../middleware/auth");
const {
  mongoIdValidation,
  paginationValidation,
} = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Special routes (must be before :id route)
router.get("/unread-count", getUnreadCount);
router.put("/read-all", markAllAsRead);
router.delete("/all", deleteAll);

// Notification CRUD
router.get("/", paginationValidation, getNotifications);
router.get("/:id", mongoIdValidation("id"), getNotification);
router.put("/:id/read", mongoIdValidation("id"), markAsRead);
router.delete("/:id", mongoIdValidation("id"), deleteNotification);

module.exports = router;
