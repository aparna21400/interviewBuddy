import express from 'express';
import { submitFeedback } from '../Controllers/feedbackCon.js';
import verifyToken from '../middleware/auth.js';
// Submit feedback after interview

const router = express.Router();
router.post('/:id/feedback', verifyToken, submitFeedback);

export default router;