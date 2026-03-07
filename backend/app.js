import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import admin from './config/firebase.js';
import db from "./config/database.js";
import authRoute from "./routes/authRoute.js";
// import userRoute from "./routes/userRoute.js";
import matchRoute from "./routes/matchRoute.js";
// import feedbackRoute from "./routes/feedbackRoute.js";
// import interviewRoute from "./routes/interviewRoute.js";
import creditRoute from "./routes/creditRoute.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// middlewares
app.use(cors({
  origin: [
    "http://localhost:5173",  // Vite frontend dev server
    "http://localhost:3000",  // Alternative port
    "http://localhost:5000",  // Backend itself
    process.env.FRONTEND_URL  // Production URL from env
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use(cookieParser());

import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Serve static files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, "public")));

// Routes to serve pages
app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "register.html"));
});


// routes
app.use("/api/auth", authRoute);
// app.use("/api/user", userRoute);
app.use("/api/matches", matchRoute);
// app.use("/api/feedback", feedbackRoute);
// app.use("/api/interview", interviewRoute);
app.use("/api/credits", creditRoute);

app.get("/", async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.send("Api working with MYSQL");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Database connection failed' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: err.message });
});

const startServer = async () => {
  try {
    await db.query("SELECT 1");
    console.log("mysql connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error("Database failed:", err.message);
  }
};
startServer();
