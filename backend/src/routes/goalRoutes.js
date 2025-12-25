const express = require("express");
const router = express.Router();
const {
  getGoals,
  getGoal,
  createGoal,
  updateGoal,
  addContribution,
  withdraw,
  deleteGoal,
  getGoalSummary,
} = require("../controllers/goalController");
const { authenticate } = require("../middleware/auth");
const {
  goalValidation,
  mongoIdValidation,
} = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Summary (must be before :id route)
router.get("/summary", getGoalSummary);

// Goal CRUD
router.get("/", getGoals);
router.post("/", goalValidation.create, createGoal);
router.get("/:id", mongoIdValidation("id"), getGoal);
router.put("/:id", mongoIdValidation("id"), updateGoal);
router.delete("/:id", mongoIdValidation("id"), deleteGoal);

// Contributions
router.post("/:id/contribute", goalValidation.addContribution, addContribution);
router.post("/:id/withdraw", goalValidation.addContribution, withdraw);

module.exports = router;
