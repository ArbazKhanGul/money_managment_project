const express = require("express");
const router = express.Router();
const {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getStats,
  bulkCreate,
} = require("../controllers/transactionController");
const { authenticate } = require("../middleware/auth");
const {
  transactionValidation,
  mongoIdValidation,
  paginationValidation,
} = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Stats (must be before :id route)
router.get("/stats", getStats);

// Bulk create
router.post("/bulk", bulkCreate);

// Transaction CRUD
router.get("/", paginationValidation, getTransactions);
router.post("/", transactionValidation.create, createTransaction);
router.get("/:id", mongoIdValidation("id"), getTransaction);
router.put("/:id", mongoIdValidation("id"), updateTransaction);
router.delete("/:id", mongoIdValidation("id"), deleteTransaction);

module.exports = router;
