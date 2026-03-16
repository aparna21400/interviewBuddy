// import { messaging } from 'firebase-admin';
import auth from '../config/firebase.js';
import db from '../config/mysql.js';


// Get Profile
export const getProfile = async (req, res) => {
  try {
    const email = req.user.email;

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User profile nahi mila' });
    }

    res.json({ success: true, user: rows[0] });

  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update Profile
export const updateProfile = async (req, res) => {
  try {
    const email = req.user.email;
    const { name,
      college,
      year_of_study,
      linkedin_url,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Wrong name",
      });
    }

    if (year_of_study && (year_of_study < 1 || year_of_study > 5)) {
      return res.status(400).json({
        success: false,
        message: "Year of study must be between 1 and 5",
      });
    }

    // update query
    const [result] = await db.query(`UPDATE users SET name = ?, college = ?, year_of_study = ?, linkedin_url = ? WHERE email = ?`, [name,
      college || null,
      year_of_study || null,
      linkedin_url || null,
      email,]);


    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({ success: true, message: 'Profile successfully update ho gaya' });


  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Something went wrong while updating profile',
    });
  }
};

// Delete Accounts
export const deleteAccount = async (req, res) => {
  try {
    const uid = req.user.uid;
    const email = req.user.email;

    await auth.deleteUser(uid);
    await db.query('DELETE FROM users WHERE email = ?', [email]);

    res.json({ success: true, message: 'Account successfully delete ho gaya' });

  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};