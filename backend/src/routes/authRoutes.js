const express = require("express");
const router = express.Router();
const {
  register,
  login,
  googleAuth,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  logout,
  deleteAccount,
} = require("../controllers/authController");
const { authenticate, refreshAccessToken } = require("../middleware/auth");
const { authValidation } = require("../middleware/validators");

// Public routes
router.post("/register", authValidation.register, register);
router.post("/login", authValidation.login, login);
router.post("/google", authValidation.googleAuth, googleAuth);
router.post("/forgot-password", authValidation.forgotPassword, forgotPassword);
router.post("/reset-password", authValidation.resetPassword, resetPassword);
router.post("/refresh-token", refreshAccessToken);

// Protected routes
router.use(authenticate);
router.get("/me", getMe);
router.put("/profile", updateProfile);
router.put("/password", changePassword);
router.post("/logout", logout);
router.delete("/account", deleteAccount);

module.exports = router;
