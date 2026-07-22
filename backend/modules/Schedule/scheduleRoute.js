import express from "express";
import { Schedule } from "./scheduleCon.js";
import verifyToken from "../auth/auth.js";

const router = express.Router();
router.get("/generateSchedule", verifyToken, Schedule);

export default router;