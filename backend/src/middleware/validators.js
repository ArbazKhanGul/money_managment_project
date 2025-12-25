const { body, param, query, validationResult } = require("express-validator");

// Validation result handler
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// Auth validations
const authValidation = {
  register: [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage("Password must contain uppercase, lowercase, and number"),
    body("firstName")
      .trim()
      .notEmpty()
      .withMessage("First name is required")
      .isLength({ max: 50 })
      .withMessage("First name must be less than 50 characters"),
    body("lastName")
      .trim()
      .notEmpty()
      .withMessage("Last name is required")
      .isLength({ max: 50 })
      .withMessage("Last name must be less than 50 characters"),
    validate,
  ],

  login: [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
    validate,
  ],

  googleAuth: [
    body("idToken").notEmpty().withMessage("Google ID token is required"),
    validate,
  ],

  forgotPassword: [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    validate,
  ],

  resetPassword: [
    body("token").notEmpty().withMessage("Reset token is required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage("Password must contain uppercase, lowercase, and number"),
    validate,
  ],
};

// Expense validations
const expenseValidation = {
  create: [
    body("description")
      .trim()
      .notEmpty()
      .withMessage("Description is required")
      .isLength({ max: 200 })
      .withMessage("Description must be less than 200 characters"),
    body("amount")
      .isFloat({ min: 0.01 })
      .withMessage("Amount must be greater than 0"),
    body("paidBy").isMongoId().withMessage("Valid payer ID is required"),
    body("splits")
      .isArray({ min: 1 })
      .withMessage("At least one split is required"),
    body("splits.*.user")
      .isMongoId()
      .withMessage("Valid user ID required for each split"),
    body("splits.*.amount")
      .isFloat({ min: 0 })
      .withMessage("Split amount must be non-negative"),
    validate,
  ],

  update: [
    param("id").isMongoId().withMessage("Valid expense ID is required"),
    body("description")
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage("Description must be less than 200 characters"),
    body("amount")
      .optional()
      .isFloat({ min: 0.01 })
      .withMessage("Amount must be greater than 0"),
    validate,
  ],
};

// Group validations
const groupValidation = {
  create: [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Group name is required")
      .isLength({ max: 100 })
      .withMessage("Group name must be less than 100 characters"),
    body("type")
      .optional()
      .isIn(["trip", "home", "couple", "other"])
      .withMessage("Invalid group type"),
    validate,
  ],

  addMember: [
    param("id").isMongoId().withMessage("Valid group ID is required"),
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    validate,
  ],
};

// Transaction validations
const transactionValidation = {
  create: [
    body("amount")
      .isFloat({ min: 0.01 })
      .withMessage("Amount must be greater than 0"),
    body("type")
      .isIn(["income", "expense", "transfer"])
      .withMessage("Invalid transaction type"),
    body("account").isMongoId().withMessage("Valid account ID is required"),
    body("date").optional().isISO8601().withMessage("Invalid date format"),
    validate,
  ],
};

// Budget validations
const budgetValidation = {
  create: [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Budget name is required")
      .isLength({ max: 100 })
      .withMessage("Budget name must be less than 100 characters"),
    body("amount")
      .isFloat({ min: 0.01 })
      .withMessage("Budget amount must be greater than 0"),
    body("period")
      .isIn([
        "daily",
        "weekly",
        "biweekly",
        "monthly",
        "quarterly",
        "yearly",
        "custom",
      ])
      .withMessage("Invalid budget period"),
    validate,
  ],
};

// Goal validations
const goalValidation = {
  create: [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Goal name is required")
      .isLength({ max: 100 })
      .withMessage("Goal name must be less than 100 characters"),
    body("targetAmount")
      .isFloat({ min: 0.01 })
      .withMessage("Target amount must be greater than 0"),
    validate,
  ],

  addContribution: [
    param("id").isMongoId().withMessage("Valid goal ID is required"),
    body("amount")
      .isFloat({ min: 0.01 })
      .withMessage("Contribution amount must be greater than 0"),
    validate,
  ],
};

// Account validations
const accountValidation = {
  create: [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Account name is required")
      .isLength({ max: 100 })
      .withMessage("Account name must be less than 100 characters"),
    body("type")
      .isIn([
        "checking",
        "savings",
        "credit_card",
        "cash",
        "investment",
        "loan",
        "other",
      ])
      .withMessage("Invalid account type"),
    body("balance").isFloat().withMessage("Balance must be a number"),
    validate,
  ],
};

// Payment validations
const paymentValidation = {
  create: [
    body("to").isMongoId().withMessage("Valid recipient ID is required"),
    body("amount")
      .isFloat({ min: 0.01 })
      .withMessage("Amount must be greater than 0"),
    validate,
  ],
};

// Pagination validation
const paginationValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
  validate,
];

// MongoDB ID validation
const mongoIdValidation = (paramName = "id") => [
  param(paramName).isMongoId().withMessage(`Valid ${paramName} is required`),
  validate,
];

module.exports = {
  validate,
  authValidation,
  expenseValidation,
  groupValidation,
  transactionValidation,
  budgetValidation,
  goalValidation,
  accountValidation,
  paymentValidation,
  paginationValidation,
  mongoIdValidation,
};
