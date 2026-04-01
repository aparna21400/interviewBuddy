import express from "express";
import { getNotify, getPreferences, deactivateAccount, deleteAccount, updateNotify } from "../Setting/settingCon.js";
import { verifyToken } from "../auth/authCon.js";
const router = express.Router();
router.get("/notifications", verifyToken, getNotify);
router.put('/notifications', verifyToken, updateNotify);
router.get('/prefernces', verifyToken, getPreferences);
router.post('/deactivate', verifyToken, deactivateAccount);
router.delete('/account', verifyToken, deleteAccount);

export default router;