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

export default router;