require("dotenv").config();

module.exports = {
  // Server
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "5000", 10),

  // MongoDB
  mongodbUri:
    process.env.MONGODB_URI || "mongodb://localhost:27017/money_management",

  // JWT
  jwtSecret: process.env.JWT_SECRET || "default-secret-change-this",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "30d",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "default-refresh-secret",
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "90d",

  // Google OAuth
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleCallbackUrl:
    process.env.GOOGLE_CALLBACK_URL ||
    "http://localhost:5000/api/v1/auth/google/callback",

  // AWS S3
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  awsRegion: process.env.AWS_REGION || "us-east-1",
  awsS3Bucket: process.env.AWS_S3_BUCKET || "",

  // Email
  smtpHost: process.env.SMTP_HOST || "smtp.gmail.com",
  smtpPort: parseInt(process.env.SMTP_PORT || "587", 10),
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  fromEmail: process.env.FROM_EMAIL || "noreply@moneymanagement.app",

  // Firebase
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || "",

  // Stripe
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",

  // URLs
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  appDeepLink: process.env.APP_DEEP_LINK || "moneymanagement://",
};
