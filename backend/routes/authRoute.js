import express from 'express';
import * as authCon from '../Controllers/authCon.js';
import verifyToken from '../middleware/auth.js';

const router = express.Router();

// Public Routes
router.post('/register', authCon.register);
router.post('/login', authCon.login);
router.post('/verify-token', authCon.verifyToken);

// Protected Routes
router.get('/profile', verifyToken, authCon.getProfile);
router.put('/update-profile', verifyToken, authCon.updateProfile);
router.delete('/delete-account', verifyToken, authCon.deleteAccount);

export default router;