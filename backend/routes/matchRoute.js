<<<<<<< HEAD
import express from 'express';
import * as matchCon from '../Controllers/matchCon.js';
import verifyToken from '../middleware/auth.js';

const router = express.Router();

// Get all available peers for matching
router.get('/available', verifyToken, matchCon.getAvailablePeers);

// Get matches for current user
router.get('/my-matches', verifyToken, matchCon.getUserMatches);

// Create a new match request
router.post('/request', verifyToken, matchCon.createMatchRequest);

// Accept/Reject match request
router.put('/:matchId/respond', verifyToken, matchCon.respondToMatchRequest);

// Get match details
router.get('/:matchId', verifyToken, matchCon.getMatchDetails);
=======
import express from "express";
import { enterWaitingRoom, getWaitingRoomStatus, leaveWaitingRoom } from "../Controllers/matchCon.js";
import verifyToken from "../middleware/auth.js";
const router = express.Router();
router.post("/enter", verifyToken, enterWaitingRoom);
router.get("/status", verifyToken, getWaitingRoomStatus);
router.post("/leave", verifyToken, leaveWaitingRoom);
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f

export default router;