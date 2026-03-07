import auth from '../config/firebase.js';
import db from '../config/mysql.js';
import { validateEmail } from '../middleware/validators.js';
// REGISTER
export const register = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
<<<<<<< HEAD
      return res.status(401).json({ success: false, error: 'Token not found' });
=======
      return res.status(401).json({ success: false, message: 'Token missing' });
    }
    
    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f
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
<<<<<<< HEAD
      message: 'user suceesfully register',
      user: {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: displayName || ''
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 'auth/email-already-exists') {
      return res.status(400).json({ success: false, error: 'email-already-exists' });
    }
    res.status(400).json({ success: false, error: error.message });
=======
      message: 'User registered successfully'
    });

  } catch (err) {
    console.error(err);
    res.status(401).json({ success: false, message: 'Invalid token' });
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false });

<<<<<<< HEAD
    if (!token) {
      return res.status(401).json({ success: false, error: 'Token not found' });
    }
=======
    const decoded = await auth.verifyIdToken(token);
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f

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

<<<<<<< HEAD
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
};

// Verify Token
export const verifyToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ success: false, error: 'Token not found' });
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
=======
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid token' });
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f
  }
};