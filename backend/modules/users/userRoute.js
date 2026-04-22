import express from "express";
import multer from "multer";
import path from "path";
import * as userCon from "./userCon.js";
import verifyToken from "../auth/auth.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({ storage });

const avatarUpload = upload.single("avatar");
const resumeUpload = upload.single("resume");

// Protected Routes
router.get("/profile", verifyToken, userCon.getProfile);
router.put("/update-profile", verifyToken, userCon.updateProfile);
router.post("/upload-avatar", verifyToken, avatarUpload, userCon.uploadAvatar);
router.post("/upload-resume", verifyToken, resumeUpload, userCon.uploadResume);
router.delete("/delete-account", verifyToken, userCon.deleteAccount);

export default router;