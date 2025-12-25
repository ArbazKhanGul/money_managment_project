const express = require("express");
const router = express.Router();
const {
  getPayments,
  getPayment,
  createPayment,
  confirmPayment,
  rejectPayment,
  deletePayment,
  getSuggestions,
  getPaymentHistory,
} = require("../controllers/paymentController");
const { authenticate } = require("../middleware/auth");
const {
  paymentValidation,
  mongoIdValidation,
  paginationValidation,
} = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Suggestions (must be before :id route)
router.get("/suggestions", getSuggestions);

// Payment history with specific user
router.get(
  "/history/:userId",
  mongoIdValidation("userId"),
  paginationValidation,
  getPaymentHistory
);

// Payment CRUD
router.get("/", paginationValidation, getPayments);
router.post("/", paymentValidation.create, createPayment);
router.get("/:id", mongoIdValidation("id"), getPayment);
router.delete("/:id", mongoIdValidation("id"), deletePayment);

// Payment actions
router.put("/:id/confirm", mongoIdValidation("id"), confirmPayment);
router.put("/:id/reject", mongoIdValidation("id"), rejectPayment);

module.exports = router;
