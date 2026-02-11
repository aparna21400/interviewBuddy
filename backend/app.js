import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import admin from './config/firebase.js';
import db from "./config/database.js";
import authRoute from "./routes/authRoute.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// middlewares
app.use(cors({
  origin: "http://localhost:5000",
  credentials: true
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
