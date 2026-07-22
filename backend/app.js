import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import db from "./config/mysql.js";
import authRoute from "./modules/auth/authRoute.js";
import userRoute from "./modules/users/userRoute.js";
import matchRoute from "./modules/matches/matchRoute.js";
import feedbackRoute from "./modules/Feedback/feedbackRoute.js";
import interviewRoute from "./modules/Schedule/interviewRoute.js";
import creditRoute from "./modules/credits/creditRoute.js";
import settingRoute from "./modules/Setting/settingRoute.js";
import googleAuth from "./modules/Google/googleAuth.js";
import skillsRoute from "./Shared/services/skillsRoute.js";
import scheduleRoute from "./modules/Schedule/scheduleRoute.js"
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CORS configuration
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || "http://localhost:5173"
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use(cookieParser());

// static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use((req, res, next) => {
  next();
});

app.use("/api/auth", authRoute);
app.use("/api/user", userRoute);
app.use("/api/matches", matchRoute);
app.use("/api/schedule", scheduleRoute);
app.use("/api/feedback", feedbackRoute);
app.use("/api/interviews", interviewRoute);
app.use("/api/skills", skillsRoute);
app.use("/api/credits", creditRoute);
app.use("/api/google", googleAuth);
app.use("/api/notifications", settingRoute);

app.get("/", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({
      success: true,
      message: "Server is running and database is connected",
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: err.message
    });
  }
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.path
  });
});

app.use((err, req, res, next) => {
  console.error("Global error handler:", err);

  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === "development" ? err : undefined
  });
});

const startServer = async () => {
  try {
    await db.query("SELECT 1");
    console.log("MySQL connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("✗ Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();