const mongoose = require("mongoose");
const User = require("./models/User");
const Category = require("./models/Category");
const Account = require("./models/Account");
const env = require("./config/env");
const connectDB = require("./config/database");

const defaultCategories = [
  // Expense categories
  {
    name: "Food & Dining",
    type: "expense",
    icon: "utensils",
    color: "#FF6B6B",
    isSystem: true,
  },
  {
    name: "Transportation",
    type: "expense",
    icon: "car",
    color: "#4ECDC4",
    isSystem: true,
  },
  {
    name: "Shopping",
    type: "expense",
    icon: "shopping-bag",
    color: "#45B7D1",
    isSystem: true,
  },
  {
    name: "Entertainment",
    type: "expense",
    icon: "film",
    color: "#96CEB4",
    isSystem: true,
  },
  {
    name: "Bills & Utilities",
    type: "expense",
    icon: "file-text",
    color: "#FFEAA7",
    isSystem: true,
  },
  {
    name: "Healthcare",
    type: "expense",
    icon: "heart",
    color: "#DDA0DD",
    isSystem: true,
  },
  {
    name: "Personal Care",
    type: "expense",
    icon: "user",
    color: "#98D8C8",
    isSystem: true,
  },
  {
    name: "Education",
    type: "expense",
    icon: "book",
    color: "#F7DC6F",
    isSystem: true,
  },
  {
    name: "Groceries",
    type: "expense",
    icon: "shopping-cart",
    color: "#82E0AA",
    isSystem: true,
  },
  {
    name: "Travel",
    type: "expense",
    icon: "plane",
    color: "#85C1E9",
    isSystem: true,
  },
  {
    name: "Housing",
    type: "expense",
    icon: "home",
    color: "#F8B500",
    isSystem: true,
  },
  {
    name: "Insurance",
    type: "expense",
    icon: "shield",
    color: "#BB8FCE",
    isSystem: true,
  },
  {
    name: "Gifts",
    type: "expense",
    icon: "gift",
    color: "#F1948A",
    isSystem: true,
  },
  {
    name: "Other Expense",
    type: "expense",
    icon: "more-horizontal",
    color: "#BDC3C7",
    isSystem: true,
  },
  // Income categories
  {
    name: "Salary",
    type: "income",
    icon: "briefcase",
    color: "#27AE60",
    isSystem: true,
  },
  {
    name: "Freelance",
    type: "income",
    icon: "laptop",
    color: "#3498DB",
    isSystem: true,
  },
  {
    name: "Investment",
    type: "income",
    icon: "trending-up",
    color: "#9B59B6",
    isSystem: true,
  },
  {
    name: "Business",
    type: "income",
    icon: "building",
    color: "#E67E22",
    isSystem: true,
  },
  {
    name: "Rental Income",
    type: "income",
    icon: "key",
    color: "#1ABC9C",
    isSystem: true,
  },
  {
    name: "Gift Received",
    type: "income",
    icon: "gift",
    color: "#E74C3C",
    isSystem: true,
  },
  {
    name: "Refund",
    type: "income",
    icon: "refresh-cw",
    color: "#34495E",
    isSystem: true,
  },
  {
    name: "Other Income",
    type: "income",
    icon: "more-horizontal",
    color: "#95A5A6",
    isSystem: true,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log("Connected to database");

    // Seed system categories
    console.log("Seeding system categories...");
    for (const category of defaultCategories) {
      await Category.findOneAndUpdate(
        { name: category.name, isSystem: true },
        category,
        { upsert: true, new: true }
      );
    }
    console.log(`✅ Seeded ${defaultCategories.length} system categories`);

    // Create test user if in development
    if (env.nodeEnv === "development") {
      console.log("Creating test user...");
      const testUser = await User.findOneAndUpdate(
        { email: "test@example.com" },
        {
          email: "test@example.com",
          password: "Test1234!",
          firstName: "Test",
          lastName: "User",
          emailVerified: true,
        },
        { upsert: true, new: true }
      );
      console.log(`✅ Test user created: ${testUser.email}`);

      // Create sample accounts for test user
      const sampleAccounts = [
        {
          user: testUser._id,
          name: "Main Checking",
          type: "checking",
          balance: 5000,
          currency: "USD",
          institution: "Test Bank",
          color: "#4ECDC4",
          icon: "credit-card",
        },
        {
          user: testUser._id,
          name: "Savings",
          type: "savings",
          balance: 10000,
          currency: "USD",
          institution: "Test Bank",
          color: "#27AE60",
          icon: "piggy-bank",
        },
        {
          user: testUser._id,
          name: "Cash",
          type: "cash",
          balance: 200,
          currency: "USD",
          color: "#F1C40F",
          icon: "dollar-sign",
        },
      ];

      for (const account of sampleAccounts) {
        await Account.findOneAndUpdate(
          { user: testUser._id, name: account.name },
          account,
          { upsert: true, new: true }
        );
      }
      console.log(`✅ Created ${sampleAccounts.length} sample accounts`);
    }

    console.log("\n🎉 Database seeding completed successfully!\n");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();
