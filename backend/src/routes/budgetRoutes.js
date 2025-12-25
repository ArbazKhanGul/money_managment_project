const express = require("express");
const router = express.Router();
const {
  getBudgets,
  getBudget,
  createBudget,
  updateBudget,
  deleteBudget,
  getBudgetSummary,
  checkAlerts,
} = require("../controllers/budgetController");
const { authenticate } = require("../middleware/auth");
const {
  budgetValidation,
  mongoIdValidation,
} = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Summary and alerts (must be before :id route)
router.get("/summary", getBudgetSummary);
router.get("/alerts", checkAlerts);

// Budget CRUD
router.get("/", getBudgets);
router.post("/", budgetValidation.create, createBudget);
router.get("/:id", mongoIdValidation("id"), getBudget);
router.put("/:id", mongoIdValidation("id"), updateBudget);
router.delete("/:id", mongoIdValidation("id"), deleteBudget);

module.exports = router;
