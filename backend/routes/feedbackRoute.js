import express from 'express';
import submitFeedback from '../Controllers/interviewCon.js';

// Submit feedback after interview
router.post('/:id/feedback', submitFeedback);

export default router;