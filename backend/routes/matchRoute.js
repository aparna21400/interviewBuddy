import express from "express";
import { enterWaitingRoom, getWaitingRoomStatus, leaveWaitingRoom } from "../Controllers/matchCon.js";
import verifyToken from "../middleware/auth.js";
const router = express.Router();
router.post("/enter", verifyToken, enterWaitingRoom);
router.get("/status", verifyToken, getWaitingRoomStatus);
router.post("/leave", verifyToken, leaveWaitingRoom);

export default router;