import auth from '../config/firebase.js';
import db from '../config/mysql.js';
import { validateEmail } from '../middleware/validators.js';
// REGISTER
export const register = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, message: 'Token missing' });
    }
    
    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const decoded = await auth.verifyIdToken(token);
    const { email, name } = decoded;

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
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [name || '', email]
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

    const decoded = await auth.verifyIdToken(token);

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

  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};