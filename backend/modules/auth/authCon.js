import admin from '../../config/firebase.js';
import db from '../../config/mysql.js';
import { validateEmail } from '../../middleware/validators.js';

export const register = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Firebase token missing',
        error: 'No token provided in Authorization header',
      });
    }

    let decodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(token);
    } catch (error) {
      console.error('Firebase token verification failed:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Invalid Firebase token',
        error: 'Token verification failed',
      });
    }

    const { email: firebaseEmail, uid } = decodedToken;
    const { email, displayName } = req.body;

    // Validate input
    if (!firebaseEmail && !email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
        error: 'Email not found in token or body',
      });
    }

    const userEmail = email || firebaseEmail;

    if (!validateEmail(userEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
        error: 'Please provide a valid email address',
      });
    }

    // Check if user already exists
    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ? OR firebase_uid = ?',
      [userEmail, uid]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'User already registered',
        error: 'Email or Firebase UID already exists',
      });
    }
    const rawDisplayName = req.body.displayName;

    const safeDisplayName =
      typeof rawDisplayName === "string"
        ? rawDisplayName.trim()
        : typeof decodedToken.name === "string"
          ? decodedToken.name.trim()
          : typeof decodedToken.email === "string"
            ? decodedToken.email.split("@")[0]
            : "";

    // Create new user in database
    const [result] = await db.query(
      'INSERT INTO users (name, email, firebase_uid) VALUES (?, ?, ?)',
      [safeDisplayName, userEmail, uid]
    );

    // Fetch created user data
    const [newUser] = await db.query(
      'SELECT id, name, email, firebase_uid, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: newUser[0].id,
        email: newUser[0].email,
        displayName: newUser[0].name,
        firebase_uid: newUser[0].firebase_uid,
        created_at: newUser[0].created_at,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: err.message,
    });
  }
};


export const login = async (req, res) => {
  try {
    // Extract Firebase token from Authorization header
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Firebase token missing',
        error: 'No token provided in Authorization header',
      });
    }

    // Verify Firebase token
    let decodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(token);
    } catch (error) {
      console.error('Firebase token verification failed:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Invalid Firebase token',
        error: 'Token verification failed',
      });
    }

    // Query database for user
    const [users] = await db.query(
      'SELECT * FROM users WHERE firebase_uid = ?',
      [decodedToken.uid]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'User account does not exist',
      });
    }

    const user = users[0];

    // Return user data 
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        displayName: user.name,
        firebase_uid: user.firebase_uid,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message,
    });
  }
};


export const verifyToken = async (req, res) => {
  try {
    // Extract Firebase token from Authorization header
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Firebase token missing',
        error: 'No token provided in Authorization header',
      });
    }

    // Verify Firebase token
    let decodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(token);
    } catch (error) {
      console.error('Token verification failed:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired Firebase token',
        error: 'Token verification failed',
      });
    }

    // Query database for user
    const [users] = await db.query(
      'SELECT * FROM users WHERE firebase_uid = ?',
      [decodedToken.uid]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        error: 'User account does not exist',
      });
    }

    const user = users[0];

    // Return user data
    res.json({
      success: true,
      message: 'Token is valid',
      user: {
        id: user.id,
        email: user.email,
        displayName: user.name,
        firebase_uid: user.firebase_uid,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error('Verify token error:', error);
    res.status(500).json({
      success: false,
      message: 'Token verification failed',
      error: error.message,
    });
  }
};


export const logout = async (req, res) => {
  try {
    const uid = req.user?.firebase_uid;

    if (!uid) {
      return res.status(400).json({
        success: false,
        message: 'User not authenticated',
        error: 'firebase_uid not found',
      });
    }

    await admin.auth().revokeRefreshTokens(uid);

    res.json({
      success: true,
      message: 'User logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed',
      error: error.message,
    });
  }
};

