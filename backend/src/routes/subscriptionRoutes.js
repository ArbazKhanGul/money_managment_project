const express = require("express");
const router = express.Router();
const {
  getSubscriptions,
  getSubscription,
  createSubscription,
  updateSubscription,
  cancelSubscription,
  reactivateSubscription,
  deleteSubscription,
  getStats,
  getUpcoming,
} = require("../controllers/subscriptionController");
const { authenticate } = require("../middleware/auth");
const { mongoIdValidation } = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Special routes (must be before :id route)
router.get("/stats", getStats);
router.get("/upcoming", getUpcoming);

// Subscription CRUD
router.get("/", getSubscriptions);
router.post("/", createSubscription);
router.get("/:id", mongoIdValidation("id"), getSubscription);
router.put("/:id", mongoIdValidation("id"), updateSubscription);
router.delete("/:id", mongoIdValidation("id"), deleteSubscription);

// Subscription actions
router.put("/:id/cancel", mongoIdValidation("id"), cancelSubscription);
router.put("/:id/reactivate", mongoIdValidation("id"), reactivateSubscription);

module.exports = router;
