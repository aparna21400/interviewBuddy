import admin from '../config/firebase.js';
import db from '../config/mysql.js';

/**
 * Middleware to verify Firebase ID token from Authorization header
 * Extracts and validates the Firebase token
 * Loads user data from database and attaches to req.user
 * 
 * Usage: app.use(verifyToken) or router.use(verifyToken)
 * 
 * Expected header: Authorization: Bearer <firebase_token>
 * 
 * req.user will contain: { id, firebase_uid, email, ...userData }
 */
export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check if Authorization header exists and follows Bearer format
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Missing or invalid Authorization header',
        error: 'No token provided',
      });
    }

    // Extract token from "Bearer <token>"
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authorization token is empty',
        error: 'Invalid token format',
      });
    }

    // Verify Firebase ID token
    let decodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(token);
    } catch (firebaseError) {
      console.error('Firebase token verification failed:', firebaseError.message);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired Firebase token',
        error: 'Token verification failed',
      });
    }

    // Query database for user
    let users;
    try {
      [users] = await db.query(
        'SELECT * FROM users WHERE firebase_uid = ?',
        [decodedToken.uid]
      );
    } catch (dbError) {
      console.error('Database query error:', dbError.message);
      return res.status(500).json({
        success: false,
        message: 'Database error',
        error: dbError.message,
      });
    }

    // Check if user exists in database
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found in database',
        error: 'User does not exist',
      });
    }

    // Attach user data to request object
    req.user = {
      id: users[0].id,
      firebase_uid: decodedToken.uid,
      email: decodedToken.email,
      displayName: users[0].name || decodedToken.display_name || '',
      ...users[0], // Include all database fields
    };

    next();
  } catch (error) {
    console.error('Token verification middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication error',
      error: error.message,
    });
  }
};


export const verifyTokenOptional = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // Token not provided, continue without user
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return next();
    }

    const decodedToken = await admin.auth().verifyIdToken(token);

    // Try to get user from database
    const [users] = await db.query(
      'SELECT * FROM users WHERE firebase_uid = ?',
      [decodedToken.uid]
    );

    req.decodedToken = decodedToken;
    if (users.length > 0) {
      req.user = {
        id: users[0].id,
        firebase_uid: decodedToken.uid,
        email: decodedToken.email,
        displayName: users[0].name || decodedToken.display_name || '',
        ...users[0],
      };
    }

    next();
  } catch (error) {
    console.error('Optional token verification error:', error);
    next(); // Continue even if verification fails
  }
};

export default verifyToken;