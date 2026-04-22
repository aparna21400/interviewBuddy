import admin from "../../config/firebase.js";
import db from "../../config/mysql.js";


const buildFileUrl = (req, filePath) => {
  if (!filePath) return "";
  return `${req.protocol}://${req.get("host")}${filePath}`;
};


// Get Profile
export const getProfile = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const [users] = await db.query(
      `SELECT 
    id,
    email,
    name AS displayName,
    firebase_uid,
    role,
    created_at,
    college,
    year_of_study,
    linkedin_url,
    avatar_url,
    resume_url
  FROM users
  WHERE id = ?`,
      [user.id]
    );


    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const userData = users[0];

    res.json({
      success: true,
      user: {
        id: userData.id,
        email: userData.email,
        displayName: userData.displayName,
        firebase_uid: userData.firebase_uid,
        role: userData.role || "requester",
        created_at: userData.created_at,
        college: userData.college || "",
        year_of_study: userData.year_of_study || "",
        linkedin_url: userData.linkedin_url || "",
        avatar_url: userData.avatar_url
          ? `${req.protocol}://${req.get("host")}${userData.avatar_url}`
          : "",
        resume_url: userData.resume_url
          ? `${req.protocol}://${req.get("host")}${userData.resume_url}`
          : "",
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get profile",
      error: error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { displayName, role, college, year_of_study, linkedin_url } = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const updateFields = [];
    const updateValues = [];

    if (displayName !== undefined && String(displayName).trim() !== "") {
      updateFields.push("name = ?");
      updateValues.push(String(displayName).trim());
    }

    if (role && ["requester", "interviewer"].includes(role)) {
      updateFields.push("role = ?");
      updateValues.push(role);
    }

    if (college !== undefined) {
      updateFields.push("college = ?");
      updateValues.push(String(college).trim());
    }

    if (year_of_study !== undefined) {
      const parsedYear = Number(year_of_study);
      updateFields.push("year_of_study = ?");
      updateValues.push(
        year_of_study === "" || Number.isNaN(parsedYear) ? null : parsedYear
      );
    }

    if (linkedin_url !== undefined) {
      updateFields.push("linkedin_url = ?");
      updateValues.push(String(linkedin_url).trim());
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    updateValues.push(user.id);

    await db.query(
      `UPDATE users SET ${updateFields.join(", ")} WHERE id = ?`,
      updateValues
    );
    const [updatedUsers] = await db.query(
      `SELECT 
        id,
        email,
        name AS displayName,
        firebase_uid,
        role,
        college,
        year_of_study,
        linkedin_url,
        avatar_url,
        resume_url
      FROM users
      WHERE id = ?`,
      [user.id]
    );

    const userData = updatedUsers[0];

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: userData.id,
        email: userData.email,
        displayName: userData.displayName,
        firebase_uid: userData.firebase_uid,
        role: userData.role || "requester",
        college: userData.college || "",
        year_of_study: userData.year_of_study || "",
        linkedin_url: userData.linkedin_url || "",
        avatar_url: buildFileUrl(req, userData.avatar_url),
        resume_url: buildFileUrl(req, userData.resume_url),
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update profile",
      error: error.message,
    });
  }
};
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Avatar file is required",
      });
    }

    const filePath = `/uploads/${req.file.filename}`;

    await db.query(
      "UPDATE users SET avatar_url = ? WHERE id = ?",
      [filePath, req.user.id]
    );

    res.json({
      success: true,
      message: "Avatar uploaded successfully",
      avatar_url: buildFileUrl(req, filePath),
    });
  } catch (error) {
    console.error("Upload avatar error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload avatar",
      error: error.message,
    });
  }
};

export const uploadResume = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Resume file is required",
      });
    }

    const filePath = `/uploads/${req.file.filename}`;

    await db.query(
      "UPDATE users SET resume_url = ? WHERE id = ?",
      [filePath, req.user.id]
    );

    res.json({
      success: true,
      message: "Resume uploaded successfully",
      resume_url: buildFileUrl(req, filePath),
      file_name: req.file.originalname,
    });
  } catch (error) {
    console.error("Upload resume error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload resume",
      error: error.message,
    });

  }
};
export const deleteAccount = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    try {
      await admin.auth().deleteUser(user.firebase_uid);
    } catch (firebaseError) {
      console.warn("Firebase user deletion failed:", firebaseError.message);
    }

    await db.query("DELETE FROM users WHERE id = ?", [user.id]);

    res.json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete account",
      error: error.message,
    });
  }
};