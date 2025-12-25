const express = require("express");
const router = express.Router();
const {
  getAccounts,
  getAccount,
  createAccount,
  updateAccount,
  updateBalance,
  deleteAccount,
  getAccountTransactions,
  reorderAccounts,
  getAccountStats,
} = require("../controllers/accountController");
const { authenticate } = require("../middleware/auth");
const {
  accountValidation,
  mongoIdValidation,
  paginationValidation,
} = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Reorder (must be before :id route)
router.put("/reorder", reorderAccounts);

// Account CRUD
router.get("/", getAccounts);
router.post("/", accountValidation.create, createAccount);
router.get("/:id", mongoIdValidation("id"), getAccount);
router.put("/:id", mongoIdValidation("id"), updateAccount);
router.delete("/:id", mongoIdValidation("id"), deleteAccount);

// Account balance & transactions
router.put("/:id/balance", mongoIdValidation("id"), updateBalance);
router.get(
  "/:id/transactions",
  mongoIdValidation("id"),
  paginationValidation,
  getAccountTransactions
);
router.get("/:id/stats", mongoIdValidation("id"), getAccountStats);

module.exports = router;
