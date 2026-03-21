import express from 'express';
import * as userCon from '../Controllers/userCon.js';
import verifyToken from '../middleware/auth.js';

const router = express.Router();

// Protected Routes
router.get('/profile', verifyToken, userCon.getProfile);

router.put('/update-profile', verifyToken, userCon.updateProfile);

router.delete('/delete-account', verifyToken, userCon.deleteAccount);

export default router; 