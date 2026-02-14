import auth from '../config/firebase.js';
import db from '../config/database.js';

// Registration
export const register = async (req, res) => {
  console.log("🔥 REGISTER ROUTE HIT");

  try {
    const { email, displayName } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ success: false, error: 'Token nahi hai' });
    }

    // Token verify karo
    const decodedToken = await auth.verifyIdToken(token);

    // MySQL mein save karo — purani table structure ke saath
    const query = 'INSERT INTO users (name, email, created_at) VALUES (?, ?, NOW())';
    await db.query(query, [displayName || '', email]);

    res.status(201).json({
      success: true,
      message: 'User successfully register ho gaya',
      user: {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: displayName || ''
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 'auth/email-already-exists') {
      return res.status(400).json({ success: false, error: 'Ye email pehle se register hai' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ success: false, error: 'Token nahi hai' });
    }

    // Token verify karo
    const decodedToken = await auth.verifyIdToken(token);

    // MySQL se user fetch karo
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [decodedToken.email]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User profile nahi mila' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: rows[0].name,
        id: rows[0].id
      }
    });

  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
};

// Verify Token
export const verifyToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ success: false, error: 'Token nahi hai' });
    }

    const decodedToken = await auth.verifyIdToken(token);

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [decodedToken.email]);

    res.json({
      success: true,
      user: {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: rows[0]?.name || '',
        id: rows[0]?.id || null
      }
    });

  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
};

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
    const { name } = req.body;

    await db.query('UPDATE users SET name = ? WHERE email = ?', [name || '', email]);

    res.json({ success: true, message: 'Profile successfully update ho gaya' });

  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Delete Account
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