import admin from '../config/firebase.js';
import db from '../config/mysql.js';
import { validateEmail } from '../middleware/validators.js';


// REGISTER
export const register = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, message: 'Token missing' });
    }

    const decoded = await admin.auth().verifyIdToken(token);
    const { email, name } = decoded;

    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'User already registered'
      });
    }

    await db.query(
      'INSERT INTO users (name, email, firebase_uid) VALUES (?, ?, ?)',
      [name || '', email, decoded.uid]
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully'
    });

  } catch (err) {
    console.error(err);
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};


// LOGIN
export const login = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false });

    const decoded = await admin.auth().verifyIdToken(token);

    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [decoded.email]
    );

    if (!users.length) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user: users[0]
    });

  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
};


// LOGOUT
export const logout = async (req, res) => {
  try {
    const uid = req.user.firebase_uid;

    await admin.auth().revokeRefreshTokens(uid);

    res.json({
      success: true,
      message: "User logged out successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
