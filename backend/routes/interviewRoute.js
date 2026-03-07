import express from 'express';
import {
  requestInterview,
  getMyInterviews,
  getInterviewById,
  updateInterviewStatus,
} from '../Controllers/interviewCon.js';

import verifyToken from '../middleware/auth.js';

const router = express.Router();
router.use(verifyToken);
// Request a new interview 
router.post('/request', requestInterview);

// Get all interviews for logged-in user
router.get('/mine', getMyInterviews);

// Get a single interview by ID
router.get('/:id', getInterviewById);

// Accept / reject / cancel / complete an interview
router.patch('/:id/status', updateInterviewStatus);


export default router;