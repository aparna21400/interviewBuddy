import express from 'express';
import { submitFeedback, getFeedbackByInterview, getMyFeedback, getPendingFeedback } from './feedbackCon.js';
import verifyToken from '../auth/auth.js';

const router = express.Router();
router.use(verifyToken);

router.get('/pending', getPendingFeedback);
router.get('/', getMyFeedback);
router.get('/interview/:id', getFeedbackByInterview);
router.post('/:id', submitFeedback);

export default router;