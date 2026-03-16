import express from 'express';
import * as authCon from '../Controllers/authCon.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Public Routes
router.post('/register', authCon.register);
router.post('/login', authCon.login);
router.post("/logout", authCon.logout);


export default router;