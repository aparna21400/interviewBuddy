import express from 'express';
import { submitFeedback } from './feedbackCon.js';
import verifyToken from '../auth/auth.js';
// Submit feedback after interview

const router = express.Router();
router.post('/:id/feedback', verifyToken, submitFeedback);

export default router;