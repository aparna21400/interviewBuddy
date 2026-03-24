import admin from '../config/firebase.js';
import db from '../config/mysql.js';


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
      'SELECT * FROM users WHERE id = ?',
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
        displayName: userData.name,
        firebase_uid: userData.firebase_uid,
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
    const { displayName } = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    if (!displayName) {
      return res.status(400).json({
        success: false,
        message: 'Display name is required',
      });
    }

    // Update user in database
    await db.query(
      'UPDATE users SET name = ? WHERE id = ?',
      [displayName, user.id]
    );

    // Fetch updated user
    const [updatedUsers] = await db.query(
      'SELECT * FROM users WHERE id = ?',
      [user.id]
    );

    const userData = updatedUsers[0];

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: userData.id,
        email: userData.email,
        displayName: userData.name,
        firebase_uid: userData.firebase_uid,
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
