import db from '../../config/mysql.js';

const getUserIdByEmail = async (email) => {
  const [rows] = await db.query(`SELECT id FROM users WHERE email = ?`, [email]);
  if (!rows.length) throw new Error('User not found');
  return rows[0].id;
};

// GET /Get all available peers 
export const getAvailablePeers = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const query = `
  SELECT
    u.id,
    u.name,
    u.email,
    u.rating,
    u.college,
    GROUP_CONCAT(
      DISTINCT s.name
      ORDER BY s.name SEPARATOR ', '
    ) AS skills
  FROM users u
  JOIN user_skills us_peer
    ON us_peer.user_id = u.id
   AND us_peer.level = 'can_interview'
  JOIN skills s
    ON s.id = us_peer.skill_id
  WHERE u.email != ?
    AND us_peer.skill_id IN (
      SELECT us_me.skill_id
      FROM user_skills us_me
      WHERE us_me.user_id = ?
        AND us_me.level = 'want_practice'
    )
  GROUP BY u.id, u.name, u.email, u.rating, u.college
  ORDER BY u.rating DESC
  LIMIT ? OFFSET ?
`;

    const [peers] = await db.query(query, [userEmail, req.user.id, limit, offset]);
    return res.json({
      success: true,
      page,
      limit,
      peers,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// GET /Get user's matches
export const getUserMatches = async (req, res) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT 
        mr.id,
        mr.requester_id,
        mr.interviewer_id,
        mr.skill_id,
        mr.level,
        mr.preferred_time,
        mr.status,
        mr.created_at,
        u1.name AS requester_name,
        u1.email AS requester_email,
        u2.name AS interviewer_name,
        u2.email AS interviewer_email,
        s.name AS skill_name
      FROM match_requests mr
      JOIN users u1 ON u1.id = mr.requester_id
      LEFT JOIN users u2 ON u2.id = mr.interviewer_id
      JOIN skills s ON s.id = mr.skill_id
      WHERE (mr.requester_id = ? OR mr.interviewer_id = ?)
      ORDER BY mr.created_at DESC
    `;

    const [matches] = await db.query(query, [userId, userId]);

    res.json({
      success: true,
      matches
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

//  POST /Create match request
export const createMatchRequest = async (req, res) => {
  try {
    const { peerId, skillId, level, availableTime } = req.body;
    const userEmail = req.user.email;

    if (!peerId || !skillId || !level || !availableTime) {
      return res.status(400).json({
        success: false,
        error: 'peerId, skillId, level, and availableTime are required',
      });
    }

    const normalizedLevel = String(level).toLowerCase();

    if (!['beginner', 'intermediate', 'advanced'].includes(normalizedLevel)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid interview level',
      });
    }

    if (new Date(availableTime) <= new Date()) {
      return res.status(400).json({
        success: false,
        error: 'availableTime must be in future',
      });
    }

    // ✅ FIXED
    const requesterId = await getUserIdByEmail(userEmail);

    if (parseInt(peerId) === requesterId) {
      return res.status(400).json({
        success: false,
        error: 'You cannot match with yourself',
      });
    }

    // check peer exists
    const [peerRows] = await db.query(
      `SELECT id FROM users WHERE id = ?`,
      [peerId]
    );

    if (!peerRows.length) {
      return res.status(404).json({
        success: false,
        error: 'Peer not found',
      });
    }

    // check skill exists
    const [skillRows] = await db.query(
      `SELECT id FROM skills WHERE id = ?`,
      [skillId]
    );

    if (!skillRows.length) {
      return res.status(404).json({
        success: false,
        error: 'Skill not found',
      });
    }

    const query = `
      INSERT INTO match_requests
      (requester_id, interviewer_id, skill_id, level, preferred_time, status)
      VALUES (?, ?, ?, ?, ?, 'waiting')
    `;

    const [result] = await db.query(query, [
      requesterId,
      peerId, // ✅ IMPORTANT: store who you are requesting
      skillId,
      normalizedLevel,
      availableTime
    ]);

    res.status(201).json({
      success: true,
      message: 'Match request sent',
      matchId: result.insertId
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// PUT /Respond to match request
export const respondToMatchRequest = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { action } = req.body;
    const userEmail = req.user.email;

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        error: "action must be either 'accept' or'reject'.",
      });
    }

    const userId = await getUserIdByEmail(userEmail);

    const [matchRows] = await db.query(
      `Select * from match_requests where id = ?`,
      [matchId]
    );

    if (!matchRows.length) {
      return res.status(404).json({ success: false, error: "Match request not found." });
    }

    const match = matchRows[0];

    if (match.interviewer_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'You are not authorized to respond to this match request.',
      });
    }
    if (match.status !== 'waiting') {
      return res.status(409).json({
        success: false,
        error: `Match request is already '${match.status}'.`,
      });
    }

    const status = action === 'accept' ? 'accepted' : 'rejected';

    await db.query(
      `UPDATE match_requests
   SET status = ?,
       matched_at = CASE WHEN ? = 'accepted' THEN NOW() ELSE matched_at END
   WHERE id = ?`,
      [status, status, matchId]
    );


    res.json({
      success: true,
      message: `Match request ${status}`
    });
  } catch (error) {
    console.error('Error responding to match request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

//GET /Get match details
export const getMatchDetails = async (req, res) => {
  try {
    const { matchId } = req.params;
    const userEmail = req.user.email;
    const userId = await getUserIdByEmail(userEmail);

    const query = `
      SELECT mr.*,
             u1.name AS requester_name,
             u1.email AS requester_email,
             u2.name AS interviewer_name,
             u2.email AS interviewer_email,
             s.name AS skill_name
      FROM match_requests mr
      JOIN users u1 ON u1.id = mr.requester_id
      LEFT JOIN users u2 ON u2.id = mr.interviewer_id
      JOIN skills s ON s.id = mr.skill_id
      WHERE mr.id = ?
      AND (mr.requester_id = ? OR mr.interviewer_id = ?)
    `;

    const [rows] = await db.query(query, [matchId, userId, userId]);

    if (!rows.length) {
      return res.status(404).json({ success: false, error: 'Match not found' });
    }

    return res.json({
      success: true,
      match: rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};