import express from "express";
import { getNotify, getPreferences, updatePreferences, deactivateAccount, deleteAccount, updateNotify } from "../Controllers/settingCon.js";
import verifyToken from "../middleware/auth.js";

const router = express.Router();

router.get("/notifications", verifyToken, getNotify);
router.put('/notifications', verifyToken, updateNotify);
router.put('/preferences', verifyToken, updatePreferences);
router.get('/preferences', verifyToken, getPreferences);  
router.post('/deactivate', verifyToken, deactivateAccount);
router.delete('/account', verifyToken, deleteAccount);

export default router;