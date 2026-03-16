import admin from '../config/firebase.js';
import db from '../config/mysql.js';

export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await admin.auth().verifyIdToken(token);

    const [users] = await db.query(
  'SELECT id, email FROM users WHERE firebase_uid = ?',

      [decodedToken.uid]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found in DB' });
    }

    req.user = {
      id: users[0].id,
      firebase_uid: decodedToken.uid,
      email: decodedToken.email 
    };

    next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({ error: 'Invalid token' });
  }
};
export default verifyToken;