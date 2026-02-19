import express from 'express';
import { authRequired } from '../middleware/auth.js';
import {
  requestInterview,
  getMyInterviews,
  getInterviewById,
  updateInterviewStatus,
  submitFeedback,
} from '../Controllers/interviewCon.js';

const router = express.Router();

// Request a new interview (auto-matches interviewer)
router.post('/request', authRequired, requestInterview);

// Get all interviews for logged-in user
router.get('/mine', authRequired, getMyInterviews);

// Get a single interview by ID
router.get('/:id', authRequired, getInterviewById);

// Accept / reject / cancel / complete an interview
router.patch('/:id/status', authRequired, updateInterviewStatus);

// Submit feedback after interview
router.post('/:id/feedback', authRequired, submitFeedback);

export default router;