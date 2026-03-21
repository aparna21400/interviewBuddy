import express from 'express';
import * as authCon from '../Controllers/authCon.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();


router.post('/register', authCon.register);

router.post('/login', authCon.login);

router.get('/verify-token', authCon.verifyToken);

router.post('/logout', verifyToken, authCon.logout);


export default router;