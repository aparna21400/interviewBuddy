import express from "express";
import { getNotify, getPreferences, deactivateAccount, deleteAccount, updateNotify } from "../Controllers/settingCon.js";
import { verifyToken } from "../Controllers/authCon.js";
import { verify } from "jsonwebtoken";
const router = express.Router();
router.get("/notifications", verifyToken, getNotify);
router.put('/notifications', verifyToken, updateNotify);
router.get('/prefernces', verifyToken, getPreferences);
router.post('/deactivate', verifyToken, deactivateAccount);
router.delete('/account', verifyToken, deleteAccount);

export default router;