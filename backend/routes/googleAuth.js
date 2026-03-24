import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import { getAuthUrl, saveUserTokens, generateState, parseState } from '../services/googleCalendarService.js';
import db from '../config/mysql.js';

const router = express.Router();

// POST /api/google/url - Return OAuth URL with state
router.post('/url', verifyToken, (req, res) => {
  try {
    const currentUserId = req.user.id;
    const requestedUserId = req.body?.userId;

    if (!requestedUserId || Number(requestedUserId) !== Number(currentUserId)) {
      return res.status(403).json({ success: false, error: 'User ID mismatch in state request' });
    }

    const state = generateState(currentUserId);
    const authUrl = getAuthUrl(state);

    console.log('Generated Google auth URL for user', currentUserId, 'state', state);

    res.json({ success: true, authUrl, state });
  } catch (error) {
    console.error('Error generating auth URL:', error);
    res.status(500).json({ success: false, error: 'Failed to generate auth URL' });
  }
});

// GET /api/google/callback - Handle OAuth redirect
router.get('/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      console.error('OAuth callback missing code or state', { code, state });
      return res.status(400).json({ success: false, error: 'Missing authorization code or state' });
    }

    let parsedState;
    try {
      parsedState = parseState(state);
    } catch (err) {
      console.error('Invalid OAuth state provided:', state, err.message);
      return res.status(400).json({ success: false, error: 'Invalid state parameter' });
    }

    const userId = parsedState.userId;

    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [userId]);
    if (!users.length) {
      console.error('OAuth callback user not found for id', userId);
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    await saveUserTokens(userId, code);
    console.log('OAuth callback complete for user', userId);

    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/settings?google=success`);
  } catch (error) {
    console.error('OAuth callback error:', error);
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/settings?google=error`);
  }
});

// POST /api/google/save-tokens - Save tokens (alternative to callback)
router.post('/save-tokens', verifyToken, async (req, res) => {
  try {
    const { code } = req.body;
    const userId = req.user.id;

    if (!code) {
      return res.status(400).json({ success: false, error: 'Authorization code required' });
    }

    await saveUserTokens(userId, code);
    res.json({ success: true, message: 'Google Calendar connected successfully' });
  } catch (error) {
    console.error('Error saving tokens:', error);
    res.status(500).json({ success: false, error: 'Failed to save tokens' });
  }
});

// GET /api/google/status - Check if connected
router.get('/status', verifyToken, async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT google_calendar_connected FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({
      success: true,
      connected: users[0].google_calendar_connected === 1
    });
  } catch (error) {
    console.error('Error checking Google status:', error);
    res.status(500).json({ success: false, error: 'Failed to check status' });
  }
});

// DELETE /api/google/disconnect - Disconnect Google Calendar
router.delete('/disconnect', verifyToken, async (req, res) => {
  try {
    await db.query(
      `UPDATE users
       SET google_access_token = NULL,
           google_refresh_token = NULL,
           google_calendar_connected = 0
       WHERE id = ?`,
      [req.user.id]
    );

    res.json({ success: true, message: 'Google Calendar disconnected' });
  } catch (error) {
    console.error('Error disconnecting Google:', error);
    res.status(500).json({ success: false, error: 'Failed to disconnect' });
  }
});

export default router;
