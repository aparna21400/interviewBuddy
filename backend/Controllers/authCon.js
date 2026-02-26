import auth from '../config/firebase.js';
import db from '../config/mysql.js';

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
      return res.status(401).json({ success: false, error: 'Token not found' });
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

