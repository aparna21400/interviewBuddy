import crypto from 'crypto';
import { google } from 'googleapis';
import db from '../config/mysql.js';

const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events'
];

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

export const generateState = (userId) => {
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `${userId}:${nonce}:${Date.now()}`;
  return Buffer.from(payload, 'utf8').toString('base64url');
};

export const parseState = (state) => {
  try {
    const decoded = Buffer.from(state, 'base64url').toString('utf8');
    const [userIdStr, nonce, timestamp] = decoded.split(':');
    const userId = Number(userIdStr);

    if (!userId || Number.isNaN(userId) || !nonce || !timestamp) {
      throw new Error('Invalid state payload');
    }

    const ageMs = Date.now() - Number(timestamp);
    if (ageMs > 15 * 60 * 1000) { // 15 min
      throw new Error('State parameter expired');
    }

    return { userId, nonce, timestamp: Number(timestamp) };
  } catch (error) {
    console.error('Failed to parse OAuth state:', error);
    throw error;
  }
};

export const getAuthUrl = (state) => {
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
    state,
  });
};

export const saveUserTokens = async (userId, code) => {
  try {
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const refreshToken = tokens.refresh_token || (await db.query('SELECT google_refresh_token FROM users WHERE id = ?', [userId]))[0][0].google_refresh_token;

    await db.query(
      `UPDATE users
       SET google_access_token = ?,
           google_refresh_token = ?,
           google_calendar_connected = 1
       WHERE id = ?`,
      [tokens.access_token, refreshToken, userId]
    );

    console.log('Saved tokens for user', userId, { accessToken: !!tokens.access_token, refreshToken: !!refreshToken });

    return { success: true };
  } catch (error) {
    console.error('Error saving user tokens for user', userId, error);
    throw error;
  }
};

const refreshAccessToken = async (userId, refreshToken) => {
  try {
    if (!refreshToken) {
      throw new Error('Missing refresh token for user ' + userId);
    }

    oauth2Client.setCredentials({
      refresh_token: refreshToken
    });

    const tokenResponse = await oauth2Client.refreshAccessToken();
    const credentials = tokenResponse?.credentials;

    if (!credentials || !credentials.access_token) {
      throw new Error('Failed to refresh access token for user ' + userId);
    }

    oauth2Client.setCredentials(credentials);

    await db.query(
      `UPDATE users
       SET google_access_token = ?
       WHERE id = ?`,
      [credentials.access_token, userId]
    );

    console.log('Refreshed access token for user', userId);

    return credentials.access_token;
  } catch (error) {
    console.error('Error refreshing access token for user', userId, error);
    throw error;
  }
};

const getValidAccessToken = async (userId) => {
  let users;
  try {
    [users] = await db.query(
      'SELECT google_access_token, google_refresh_token FROM users WHERE id = ?',
      [userId]
    );

    if (!users.length || !users[0].google_refresh_token) {
      throw new Error('No Google tokens found for user ' + userId);
    }

    const { google_access_token, google_refresh_token } = users[0];

    oauth2Client.setCredentials({
      access_token: google_access_token,
      refresh_token: google_refresh_token
    });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
    await calendar.calendarList.list({ maxResults: 1 });

    console.log('Existing access token valid for user', userId);

    return google_access_token;
  } catch (error) {
    console.warn('Token validation failed for user', userId, 'error', error.message || error);
    if (users && users.length > 0 && (error.code === 401 || error?.response?.status === 401 || /invalid_grant/i.test(error.message || ''))) {
      return await refreshAccessToken(userId, users[0].google_refresh_token);
    }
    throw error;
  }
};

export const createMeetLink = async (userId, interviewDetails) => {
  try {
    const accessToken = await getValidAccessToken(userId);
    oauth2Client.setCredentials({ access_token: accessToken });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    // Calculate end time (45 minutes from start)
    const startTime = new Date(interviewDetails.scheduled_time);
    const endTime = new Date(startTime.getTime() + 45 * 60 * 1000);

    const event = {
      summary: `Interview: ${interviewDetails.skill} - ${interviewDetails.level}`,
      description: `Interview scheduled between ${interviewDetails.requester_name} and ${interviewDetails.interviewer_name}`,
      start: {
        dateTime: startTime.toISOString(),
        timeZone: 'Asia/Kolkata',
      },
      end: {
        dateTime: endTime.toISOString(),
        timeZone: 'Asia/Kolkata',
      },
      conferenceData: {
        createRequest: {
          requestId: `interview-${interviewDetails.id}-${Date.now()}`,
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      },
      attendees: [
        { email: interviewDetails.requester_email },
        { email: interviewDetails.interviewer_email }
      ],
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
      conferenceDataVersion: 1,
    });

    const meetLink = response.data.hangoutLink;
    const eventId = response.data.id;

    console.log('Google Meet link created for user', userId, 'eventId', eventId, 'meetLink', meetLink);

    return { meetLink, eventId };
  } catch (error) {
    console.error('Error creating Meet link for user', userId, error);
    throw error;
  }
};
