const User = require("../models/User");
const { generateTokens, verifyGoogleToken } = require("../middleware/auth");
const { asyncHandler, AppError } = require("../middleware/errorHandler");
const crypto = require("crypto");

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, phone } = req.body;

  // Check if user exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new AppError("Email already registered", 400, "EMAIL_EXISTS");
  }

  // Create user
  const user = await User.create({
    email: email.toLowerCase(),
    password,
    firstName,
    lastName,
    phone,
  });

  // Generate tokens
  const tokens = generateTokens(user._id);

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
      },
      ...tokens,
    },
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  // Check if user has password (might be Google-only account)
  if (!user.password) {
    throw new AppError("Please login with Google", 401, "GOOGLE_ONLY_ACCOUNT");
  }

  // Check password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  // Check if account is active
  if (!user.isActive) {
    throw new AppError("Account is deactivated", 401, "ACCOUNT_INACTIVE");
  }

  // Generate tokens
  const tokens = generateTokens(user._id);

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  res.json({
    success: true,
    message: "Login successful",
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
      },
      ...tokens,
    },
  });
});

// @desc    Google authentication
// @route   POST /api/auth/google
// @access  Public
const googleAuth = asyncHandler(async (req, res) => {
  const { idToken } = req.body;

  // Verify Google token
  const googleUser = await verifyGoogleToken(idToken);
  if (!googleUser) {
    throw new AppError("Invalid Google token", 401, "INVALID_GOOGLE_TOKEN");
  }

  // Find or create user
  let user = await User.findOne({
    $or: [
      { googleId: googleUser.googleId },
      { email: googleUser.email.toLowerCase() },
    ],
  });

  if (user) {
    // Update Google ID if not set
    if (!user.googleId) {
      user.googleId = googleUser.googleId;
    }
    // Update avatar if not set
    if (!user.avatar && googleUser.avatar) {
      user.avatar = googleUser.avatar;
    }
    user.lastLogin = new Date();
    await user.save();
  } else {
    // Create new user
    user = await User.create({
      email: googleUser.email.toLowerCase(),
      googleId: googleUser.googleId,
      firstName: googleUser.firstName,
      lastName: googleUser.lastName,
      avatar: googleUser.avatar,
      emailVerified: googleUser.emailVerified,
    });
  }

  // Check if active
  if (!user.isActive) {
    throw new AppError("Account is deactivated", 401, "ACCOUNT_INACTIVE");
  }

  // Generate tokens
  const tokens = generateTokens(user._id);

  res.json({
    success: true,
    message: "Google authentication successful",
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
      },
      ...tokens,
    },
  });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId)
    .select("-password")
    .populate("defaultCurrency");

  res.json({
    success: true,
    data: user,
  });
});

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    "firstName",
    "lastName",
    "phone",
    "avatar",
    "defaultCurrency",
    "timezone",
    "locale",
    "preferences",
  ];

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.userId,
    { $set: updates },
    { new: true, runValidators: true }
  ).select("-password");

  res.json({
    success: true,
    message: "Profile updated successfully",
    data: user,
  });
});

// @desc    Change password
// @route   PUT /api/auth/password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.userId);

  // Check if user has password
  if (!user.password) {
    throw new AppError(
      "Cannot change password for Google-only account",
      400,
      "GOOGLE_ONLY_ACCOUNT"
    );
  }

  // Verify current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError(
      "Current password is incorrect",
      400,
      "INVALID_PASSWORD"
    );
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: "Password changed successfully",
  });
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() });

  // Don't reveal if user exists
  if (!user) {
    return res.json({
      success: true,
      message: "If an account exists, a reset link will be sent",
    });
  }

  // Check if Google-only account
  if (user.googleId && !user.password) {
    return res.json({
      success: true,
      message: "If an account exists, a reset link will be sent",
    });
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
  await user.save();

  // TODO: Send email with reset link
  // For now, just return success
  // In production, send email with: `${frontendUrl}/reset-password/${resetToken}`

  res.json({
    success: true,
    message: "If an account exists, a reset link will be sent",
    // Remove this in production - only for testing
    ...(process.env.NODE_ENV === "development" && { resetToken }),
  });
});

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError("Invalid or expired reset token", 400, "INVALID_TOKEN");
  }

  // Update password
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({
    success: true,
    message: "Password reset successful",
  });
});

// @desc    Logout (just for client - invalidate token on client)
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  // In a more advanced setup, you would blacklist the token
  // For now, client just removes the token
  res.json({
    success: true,
    message: "Logged out successfully",
  });
});

// @desc    Delete account
// @route   DELETE /api/auth/account
// @access  Private
const deleteAccount = asyncHandler(async (req, res) => {
  const { password } = req.body;

  const user = await User.findById(req.userId);

  // If user has password, verify it
  if (user.password) {
    if (!password) {
      throw new AppError("Password is required", 400, "PASSWORD_REQUIRED");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError("Invalid password", 400, "INVALID_PASSWORD");
    }
  }

  // Soft delete - mark as inactive
  user.isActive = false;
  user.email = `deleted_${Date.now()}_${user.email}`;
  await user.save();

  // TODO: Clean up user data or schedule for deletion

  res.json({
    success: true,
    message: "Account deleted successfully",
  });
});

module.exports = {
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
};
