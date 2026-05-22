import crypto from 'crypto';
import { google } from 'googleapis';
import db from '../../config/mysql.js';

const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events'
];

// CREATE OAUTH CLIENT
const createOAuthClient = () => {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
};

// GENERATE STATE
export const generateState = (userId) => {
  const nonce = crypto.randomBytes(16).toString('hex');

  const payload = `${userId}:${nonce}:${Date.now()}`;

  return Buffer.from(payload, 'utf8').toString('base64url');
};

// PARSE STATE
export const parseState = (state) => {
  try {
    const decoded = Buffer.from(state, 'base64url').toString('utf8');

    const [userIdStr, nonce, timestamp] = decoded.split(':');

    const userId = Number(userIdStr);

    if (!userId || Number.isNaN(userId) || !nonce || !timestamp) {
      throw new Error('Invalid state payload');
    }

    const ageMs = Date.now() - Number(timestamp);

    if (ageMs > 15 * 60 * 1000) {
      throw new Error('State parameter expired');
    }

    return {
      userId,
      nonce,
      timestamp: Number(timestamp),
    };

  } catch (error) {
    console.error('Failed to parse OAuth state:', error);
    throw error;
  }
};

// GET GOOGLE AUTH URL
export const getAuthUrl = (state) => {
  const oauth2Client = createOAuthClient();

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
    state,
  });
};

// SAVE USER TOKENS
export const saveUserTokens = async (userId, code) => {
  try {
    const oauth2Client = createOAuthClient();

    const { tokens } = await oauth2Client.getToken(code);

    oauth2Client.setCredentials(tokens);

    const [rows] = await db.query(
      'SELECT google_refresh_token FROM users WHERE id = ?',
      [userId]
    );

    const existingRefreshToken =
      rows.length > 0 ? rows[0].google_refresh_token : null;

    const refreshToken =
      tokens.refresh_token || existingRefreshToken;

    await db.query(
      `UPDATE users
       SET google_access_token = ?,
           google_refresh_token = ?,
           google_calendar_connected = 1
       WHERE id = ?`,
      [
        tokens.access_token,
        refreshToken,
        userId,
      ]
    );

    console.log('Saved Google tokens for user', userId);

    return { success: true };

  } catch (error) {
    console.error('Error saving user tokens:', error);
    throw error;
  }
};

// REFRESH ACCESS TOKEN
const refreshAccessToken = async (userId, refreshToken) => {
  try {
    if (!refreshToken) {
      throw new Error(`Missing refresh token for user ${userId}`);
    }

    const oauth2Client = createOAuthClient();

    oauth2Client.setCredentials({
      refresh_token: refreshToken,
    });

    const { credentials } =
      await oauth2Client.refreshAccessToken();

    if (!credentials?.access_token) {
      throw new Error('Failed to refresh access token');
    }

    await db.query(
      `UPDATE users
       SET google_access_token = ?
       WHERE id = ?`,
      [credentials.access_token, userId]
    );

    console.log('Access token refreshed for user', userId);

    return credentials.access_token;

  } catch (error) {
    console.error('Error refreshing access token:', error);
    throw error;
  }
};

// GET VALID ACCESS TOKEN
const getValidAccessToken = async (userId) => {
  let users;

  try {
    [users] = await db.query(
      `SELECT google_access_token,
              google_refresh_token
       FROM users
       WHERE id = ?`,
      [userId]
    );

    if (!users.length) {
      throw new Error('User not found');
    }

    const {
      google_access_token,
      google_refresh_token,
    } = users[0];

    if (!google_refresh_token) {
      throw new Error('No refresh token found');
    }

    const oauth2Client = createOAuthClient();

    oauth2Client.setCredentials({
      access_token: google_access_token,
      refresh_token: google_refresh_token,
    });

    // TEST TOKEN
    const calendar = google.calendar({
      version: 'v3',
      auth: oauth2Client,
    });

    await calendar.calendarList.list({
      maxResults: 1,
    });

    console.log('Existing token valid for user', userId);

    return google_access_token;

  } catch (error) {
    console.warn(
      'Token validation failed:',
      error.message
    );

    if (
      users &&
      users.length > 0 &&
      (
        error.code === 401 ||
        error?.response?.status === 401 ||
        /invalid_grant/i.test(error.message || '')
      )
    ) {
      return await refreshAccessToken(
        userId,
        users[0].google_refresh_token
      );
    }

    throw error;
  }
};

// CREATE GOOGLE MEET LINK
export const createMeetLink = async (
  userId,
  interviewDetails
) => {
  try {
    const accessToken =
      await getValidAccessToken(userId);

    const [users] = await db.query(
      `SELECT google_refresh_token
       FROM users
       WHERE id = ?`,
      [userId]
    );

    const refreshToken =
      users[0].google_refresh_token;

    const oauth2Client = createOAuthClient();

    oauth2Client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    const calendar = google.calendar({
      version: 'v3',
      auth: oauth2Client,
    });

    const startTime = new Date(
      interviewDetails.scheduled_time
    );

    const endTime = new Date(
      startTime.getTime() + 45 * 60 * 1000
    );

    const event = {
      summary: `Interview - ${interviewDetails.level}`,

      description:
        `Interview between ` +
        `${interviewDetails.requester_name} ` +
        `and ${interviewDetails.interviewer_name}`,

      start: {
        dateTime: startTime.toISOString(),
        timeZone: 'Asia/Kolkata',
      },

      end: {
        dateTime: endTime.toISOString(),
        timeZone: 'Asia/Kolkata',
      },

      attendees: [
        {
          email: interviewDetails.requester_email,
        },
        {
          email: interviewDetails.interviewer_email,
        },
      ],

      conferenceData: {
        createRequest: {
          requestId:
            `interview-${interviewDetails.id}-${Date.now()}`,

          conferenceSolutionKey: {
            type: 'hangoutsMeet',
          },
        },
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
      conferenceDataVersion: 1,
      sendUpdates: 'all',
    });

    console.log(
      'FULL GOOGLE EVENT RESPONSE:',
      JSON.stringify(response.data, null, 2)
    );

    const meetLink = response.data.hangoutLink;

    const eventId = response.data.id;

    if (!meetLink) {
      throw new Error(
        'Google Meet link was not generated'
      );
    }

    console.log('Meet link created:', meetLink);

    return {
      meetLink,
      eventId,
    };

  } catch (error) {
    console.error(
      'Error creating Google Meet link:',
      error
    );

    throw error;
  }
};