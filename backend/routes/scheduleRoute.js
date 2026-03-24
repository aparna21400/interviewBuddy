import express from "express";
import { Schedule } from "../Controllers/scheduleCon.js";
import verifyToken from "../middleware/auth.js";

const router = express.Router();
router.get("/generateSchedule", verifyToken, Schedule);

export default router;