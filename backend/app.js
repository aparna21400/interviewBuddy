import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import admin from './config/firebase.js';
import db from "./config/mysql.js";
import authRoute from "./routes/authRoute.js";
<<<<<<< HEAD
// import userRoute from "./routes/userRoute.js";
import matchRoute from "./routes/matchRoute.js";
// import feedbackRoute from "./routes/feedbackRoute.js";
// import interviewRoute from "./routes/interviewRoute.js";
import creditRoute from "./routes/creditRoute.js";

=======
import userRoute from "./routes/userRoute.js";
import interviewRoute from "./routes/interviewRoute.js";
import scheduleRoute from "./routes/scheduleRoute.js"
import matchRoute from "./routes/matchRoute.js";
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// middlewares
app.use(cors({
<<<<<<< HEAD
  origin: [
    "http://localhost:5173",  // Vite frontend dev server
    "http://localhost:3000",  // Alternative port
    "http://localhost:5000",  // Backend itself
    process.env.FRONTEND_URL  // Production URL from env
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
=======
  origin: "http://localhost:5173", //react file connection
  credentials: true
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f
}));

app.use(express.json());
app.use(cookieParser());

// routes
app.use("/api/auth", authRoute);
<<<<<<< HEAD
// app.use("/api/user", userRoute);
app.use("/api/matches", matchRoute);
// app.use("/api/feedback", feedbackRoute);
// app.use("/api/interview", interviewRoute);
app.use("/api/credits", creditRoute);
=======
app.use("/api/users", userRoute);
app.use("/api/interviews", interviewRoute);
app.use("/api", scheduleRoute);
app.use("/api/match", matchRoute);
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f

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
