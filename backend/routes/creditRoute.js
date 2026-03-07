import express from 'express';
import * as creditCon from '../Controllers/creditCon.js';
import verifyToken from '../middleware/auth.js';

const router = express.Router();

// Get user's credit balance
router.get('/balance', verifyToken, creditCon.getCreditBalance);

// Get credit transactions/history
router.get('/history', verifyToken, creditCon.getCreditHistory);

// Purchase credits
router.post('/purchase', verifyToken, creditCon.purchaseCredits);

// Deduct credits for interview
router.post('/deduct', verifyToken, creditCon.deductCredits);

// Earn credits
router.post('/earn', verifyToken, creditCon.earnCredits);

export default router;