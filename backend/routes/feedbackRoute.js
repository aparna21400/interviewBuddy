import express from 'express';
import { submitFeedback, getFeedback } from '../Controllers/feedbackCon.js';
import verifyToken from '../middleware/auth.js';

const router = express.Router();
router.post('/:id/feedback', verifyToken, submitFeedback);
router.get('/', verifyToken, getFeedback);

export default router;