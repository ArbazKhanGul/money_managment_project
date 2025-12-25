const express = require("express");
const router = express.Router();
const {
  getBills,
  getBill,
  createBill,
  updateBill,
  markAsPaid,
  skipPayment,
  deleteBill,
  getUpcoming,
  getCalendar,
} = require("../controllers/billController");
const { authenticate } = require("../middleware/auth");
const { mongoIdValidation } = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Special routes (must be before :id route)
router.get("/upcoming", getUpcoming);
router.get("/calendar", getCalendar);

// Bill CRUD
router.get("/", getBills);
router.post("/", createBill);
router.get("/:id", mongoIdValidation("id"), getBill);
router.put("/:id", mongoIdValidation("id"), updateBill);
router.delete("/:id", mongoIdValidation("id"), deleteBill);

// Bill actions
router.put("/:id/pay", mongoIdValidation("id"), markAsPaid);
router.put("/:id/skip", mongoIdValidation("id"), skipPayment);

module.exports = router;
