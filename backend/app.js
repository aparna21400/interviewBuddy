import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import db from "./config/mysql.js";
import authRoute from "./routes/authRoute.js";
import userRoute from "./routes/userRoute.js";
import matchRoute from "./routes/matchRoute.js";
import feedbackRoute from "./routes/feedbackRoute.js";
import interviewRoute from "./routes/interviewRoute.js";
import creditRoute from "./routes/creditRoute.js";
import settingRoute from "./routes/settingRoute.js";
import googleAuth from "./routes/googleAuth.js";
import scheduleRoute from "./routes/scheduleRoute.js";
import skillsRoute from "./routes/skillsRoute.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;


// CORS configuration
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:3000",
    process.env.FRONTEND_URL || "http://localhost:5173"
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'], 
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON request bodies
app.use(express.json());

// Parse cookies
app.use(cookieParser());

// Request logging middleware (optional)
app.use((req, res, next) => {
  // console.log(`${req.method} ${req.path}`);
  next();
});


app.use("/api/auth", authRoute);
app.use("/api/user", userRoute);
app.use("/api/matches", matchRoute);
app.use("/api/feedback", feedbackRoute);
app.use("/api/interviews", interviewRoute);
app.use("/api/credits", creditRoute);
app.use("/api/google", googleAuth);
app.use("/api/settings", settingRoute);
app.use("/api/schedule", scheduleRoute);
app.use("/api/skills", skillsRoute);
app.use("/api/credits", creditRoute);
app.use("/api/google", googleAuth);
app.use("/api/notifications", settingRoute);

// Health check endpoint
app.get("/", async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({
      success: true,
      message: "Server is running and database is connected",
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      error: err.message
    });
  }
});

// 404 Not Found handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path
  });
});


// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message: message,
    error: process.env.NODE_ENV === 'development' ? err : undefined
  });
});


const startServer = async () => {
  try {
    // Test database connection
    await db.query("SELECT 1");
    console.log("MySQL connected successfully");

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("✗ Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
