const app = require("./app");
const env = require("./config/env");
const connectDB = require("./config/database");

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION! Shutting down...");
  console.error(err.name, err.message);
  console.error(err.stack);
  process.exit(1);
});

// Connect to database and start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    console.log("✅ Database connected successfully");

    // Start server
    const server = app.listen(env.port, () => {
      console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║   💰 Money Management API Server                       ║
║                                                        ║
║   🚀 Server running on port ${env.port}                      ║
║   🌍 Environment: ${env.nodeEnv.padEnd(12)}                     ║
║   📅 Started at: ${new Date().toLocaleString()}           
║                                                        ║
║   Endpoints:                                           ║
║   - Health: http://localhost:${env.port}/health               ║
║   - API: http://localhost:${env.port}/api                     ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
      `);
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (err) => {
      console.error("UNHANDLED REJECTION! Shutting down...");
      console.error(err.name, err.message);
      server.close(() => {
        process.exit(1);
      });
    });

    // Handle SIGTERM
    process.on("SIGTERM", () => {
      console.log("👋 SIGTERM received. Shutting down gracefully...");
      server.close(() => {
        console.log("Process terminated!");
      });
    });

    // Handle SIGINT (Ctrl+C)
    process.on("SIGINT", () => {
      console.log("\n👋 SIGINT received. Shutting down gracefully...");
      server.close(() => {
        console.log("Process terminated!");
        process.exit(0);
      });
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Start the server
startServer();
