const express = require("express");
const router = express.Router();
const {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  addComment,
} = require("../controllers/expenseController");
const { authenticate } = require("../middleware/auth");
const {
  expenseValidation,
  mongoIdValidation,
  paginationValidation,
} = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Expense CRUD
router.get("/", paginationValidation, getExpenses);
router.post("/", expenseValidation.create, createExpense);
router.get("/:id", mongoIdValidation("id"), getExpense);
router.put("/:id", expenseValidation.update, updateExpense);
router.delete("/:id", mongoIdValidation("id"), deleteExpense);

// Comments
router.post("/:id/comments", mongoIdValidation("id"), addComment);

module.exports = router;
