const express = require("express");
const router = express.Router();
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
  getDefaults,
  seedCategories,
} = require("../controllers/categoryController");
const { authenticate } = require("../middleware/auth");
const { mongoIdValidation } = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Special routes (must be before :id route)
router.get("/defaults", getDefaults);
router.post("/seed", seedCategories);
router.put("/reorder", reorderCategories);

// Category CRUD
router.get("/", getCategories);
router.post("/", createCategory);
router.get("/:id", mongoIdValidation("id"), getCategory);
router.put("/:id", mongoIdValidation("id"), updateCategory);
router.delete("/:id", mongoIdValidation("id"), deleteCategory);

module.exports = router;
