import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";

import db from "./config/database.js";
import userRoute from "./routes/userRoute.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// middlewares
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// routes
app.use("/api/user", userRoute);

app.get("/", async (req, res) => {

  // test mysql connection
  const [rows] = await db.query("SELECT 1");

  res.send("API working with MySQL");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
