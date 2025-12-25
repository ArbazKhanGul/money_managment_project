const express = require("express");
const router = express.Router();
const {
  getGroups,
  getGroup,
  createGroup,
  updateGroup,
  addMember,
  removeMember,
  updateMemberRole,
  deleteGroup,
  getGroupBalances,
  getGroupStats,
} = require("../controllers/groupController");
const { getGroupExpenses } = require("../controllers/expenseController");
const { authenticate } = require("../middleware/auth");
const {
  groupValidation,
  mongoIdValidation,
  paginationValidation,
} = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Group CRUD
router.get("/", getGroups);
router.post("/", groupValidation.create, createGroup);
router.get("/:id", mongoIdValidation("id"), getGroup);
router.put("/:id", mongoIdValidation("id"), updateGroup);
router.delete("/:id", mongoIdValidation("id"), deleteGroup);

// Group members
router.post("/:id/members", groupValidation.addMember, addMember);
router.delete("/:id/members/:memberId", mongoIdValidation("id"), removeMember);
router.put(
  "/:id/members/:memberId/role",
  mongoIdValidation("id"),
  updateMemberRole
);

// Group expenses & balances
router.get(
  "/:groupId/expenses",
  mongoIdValidation("groupId"),
  paginationValidation,
  getGroupExpenses
);
router.get("/:id/balances", mongoIdValidation("id"), getGroupBalances);
router.get("/:id/stats", mongoIdValidation("id"), getGroupStats);

module.exports = router;
