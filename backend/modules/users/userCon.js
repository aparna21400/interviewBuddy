import admin from "../../config/firebase.js"; import db from '../../config/mysql.js';


// Get Profile
export const getProfile = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    // Get fresh data from database
    const [users] = await db.query(
      'SELECT id, email, name AS displayName, firebase_uid, role, created_at FROM users WHERE id = ?',
      [user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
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
        role: userData.role || 'requester',
        created_at: userData.created_at,
      },
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { displayName, role } = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    const updateFields = [];
    const updateValues = [];

    if (displayName) {
      updateFields.push('name = ?');
      updateValues.push(displayName);
    }

    if (role && ['requester', 'interviewer'].includes(role)) {
      updateFields.push('role = ?');
      updateValues.push(role);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update',
      });
    }

    updateValues.push(user.id);

    // Update user in database
    await db.query(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Fetch updated user
    const [updatedUsers] = await db.query(
      'SELECT id, email, name AS displayName, firebase_uid, role FROM users WHERE id = ?',
      [user.id]
    );

    const userData = updatedUsers[0];

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: userData.id,
        email: userData.email,
        displayName: userData.displayName,
        firebase_uid: userData.firebase_uid,
        role: userData.role || 'requester',
      },
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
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
        message: 'User not authenticated',
      });
    }

    // Delete Firebase user account
    try {
      await admin.auth().deleteUser(user.firebase_uid);
    } catch (firebaseError) {
      console.warn('Firebase user deletion failed:', firebaseError.message);
      // Continue with database deletion
    }

    // Delete user from database
    await db.query('DELETE FROM users WHERE id = ?', [user.id]);

    res.json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete account',
      error: error.message,
    });
  }
};
