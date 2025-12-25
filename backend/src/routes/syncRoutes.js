const express = require("express");
const router = express.Router();
const {
  push,
  pull,
  fullSync,
  getStatus,
  getHistory,
  resolveConflict,
} = require("../controllers/syncController");
const { authenticate } = require("../middleware/auth");
const { paginationValidation } = require("../middleware/validators");

// All routes require authentication
router.use(authenticate);

// Sync operations
router.post("/", fullSync); // Full bidirectional sync
router.post("/push", push); // Push changes to server
router.get("/pull", pull); // Pull changes from server
router.get("/status", getStatus); // Get sync status
router.get("/history", paginationValidation, getHistory); // Get sync history
router.post("/resolve", resolveConflict); // Resolve sync conflicts

module.exports = router;
