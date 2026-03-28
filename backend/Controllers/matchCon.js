import db from '../config/mysql.js';

const getUserIdByEmail = async (email) => {
  const [rows] = await db.query(`SELECT id FROM users WHERE email = ?`, [email]);
  if (!rows.length) throw new Error('User not found');
  return rows[0].id;
};

// GET /Get all available peers
// CHANGED: Auto-matching logic added — peers sorted by skill overlap + rating similarity
export const getAvailablePeers = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const userId = await getUserIdByEmail(userEmail);

    // Step 1: Get current user's skills
    const [mySkills] = await db.query(
      `SELECT skill_id FROM user_skills WHERE user_id = ?`,
      [userId]
    );
    const mySkillIds = mySkills.map((s) => s.skill_id);

    // Step 2: Get current user's rating
    const [myRatingRow] = await db.query(
      `SELECT rating FROM users WHERE id = ?`,
      [userId]
    );
    const myRating = myRatingRow[0]?.rating || 0;

    // Step 3: Fetch all other peers with their skills
    const query = `
      SELECT
        u.id,
        u.name,
        u.email,
        u.rating,
        u.college,
        GROUP_CONCAT(DISTINCT s.name ORDER BY s.name SEPARATOR ', ') AS skills,
        GROUP_CONCAT(DISTINCT us.skill_id) AS skill_ids
      FROM users u
      LEFT JOIN user_skills us ON us.user_id = u.id
      LEFT JOIN skills s       ON s.id = us.skill_id
      WHERE u.email != ?
      GROUP BY u.id, u.name, u.email, u.rating, u.college
    `;

    const [peers] = await db.query(query, [userEmail]);

    // Step 4: Score each peer based on skill overlap + rating similarity
    const scoredPeers = peers.map((peer) => {
      const peerSkillIds = peer.skill_ids
        ? peer.skill_ids.split(',').map(Number)
        : [];

      // Skill overlap count
      const overlap = peerSkillIds.filter((id) => mySkillIds.includes(id)).length;

      // Rating similarity (lower diff = better match)
      const ratingDiff = Math.abs((peer.rating || 0) - myRating);

      // Final score: more overlap = higher score, less rating diff = higher score
      const matchScore = overlap * 10 - ratingDiff;

      return {
        id: peer.id,
        name: peer.name,
        email: peer.email,
        rating: peer.rating,
        college: peer.college,
        skills: peer.skills,
        matchScore,
      };
    });

    // Step 5: Sort by matchScore descending, then paginate
    scoredPeers.sort((a, b) => b.matchScore - a.matchScore);
    const paginated = scoredPeers.slice(offset, offset + limit);

    return res.json({
      success: true,
      page,
      limit,
      peers: paginated,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// GET /Get user's matches
// FIXED: was querying wrong table 'matches', changed to 'match_requests'
export const getUserMatches = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const userId = await getUserIdByEmail(userEmail);

    const query = `
      SELECT * FROM match_requests
      WHERE (user1_id = ? OR user2_id = ?)
      AND status = 'accepted'
      ORDER BY created_at DESC
    `;

    const [matches] = await db.query(query, [userId, userId]);

    res.json({
      success: true,
      matches: matches,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// POST /Create match request
// FIXED: skillId was missing from destructuring (caused ReferenceError)
// FIXED: table name typo 'matche_request' → 'match_requests'
// FIXED: removed manual id insert, let DB auto-increment handle it
export const createMatchRequest = async (req, res) => {
  try {
    const { peerId, skillId, topic, availableTime } = req.body; // FIX: added skillId

    const userEmail = req.user.email;

    if (!peerId || !skillId || !topic || !availableTime) {
      return res.status(400).json({
        success: false,
        error: 'peerId, skillId, topic, and availableTime are all required.',
      });
    }

    if (new Date(availableTime) <= new Date()) {
      return res.status(400).json({
        success: false,
        error: 'availableTime must be a future datetime.',
      });
    }

    const reqId = await getUserIdByEmail(userEmail);

    if (parseInt(peerId) === reqId) {
      return res
        .status(400)
        .json({ success: false, error: 'You cannot match with yourself.' });
    }

    // verify peer exists
    const [peerRows] = await db.query(`SELECT id FROM users WHERE id = ?`, [peerId]);
    if (!peerRows.length) {
      return res.status(404).json({ success: false, error: 'peer not found' });
    }

    // verify skill exists
    const [skillRows] = await db.query(`SELECT id FROM skills WHERE id = ?`, [skillId]);
    if (!skillRows.length) {
      return res.status(404).json({ success: false, error: 'Skills not found' });
    }

    // FIX: table name was 'matche_request', now 'match_requests'
    // FIX: removed 'id' from insert — auto-increment handles it
    const query = `
      INSERT INTO match_requests (user1_id, user2_id, skill_id, topic, available_time, status, created_at)
      VALUES (?, ?, ?, ?, ?, 'pending', NOW())
    `;

    const [result] = await db.query(query, [reqId, peerId, skillId, topic, availableTime]);

    res.status(201).json({
      success: true,
      message: 'Match request sent',
      matchId: result.insertId,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// PUT /Respond to match request
// FIXED: was updating wrong table 'matches', changed to 'match_requests'
export const respondToMatchRequest = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { action } = req.body; // 'accept' or 'reject'
    const userEmail = req.user.email;

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        error: "action must be either 'accept' or 'reject'.",
      });
    }

    const userId = await getUserIdByEmail(userEmail);
    const [matchRows] = await db.query(
      `SELECT * FROM match_requests WHERE id = ?`,
      [matchId]
    );

    if (!matchRows.length) {
      return res.status(404).json({ success: false, error: 'Match request not found.' });
    }

    const match = matchRows[0];

    if (match.user2_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'You are not authorized to respond to this match request.',
      });
    }

    if (match.status !== 'pending') {
      return res.status(409).json({
        success: false,
        error: `Match request is already '${match.status}'.`,
      });
    }

    const status = action === 'accept' ? 'accepted' : 'rejected';

    // FIX: was 'UPDATE matches', now 'UPDATE match_requests'
    const query = `
      UPDATE match_requests
      SET status = ?
      WHERE id = ?
    `;

    await db.query(query, [status, matchId]);

    res.json({
      success: true,
      message: `Match ${status}`,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// GET /Get match details
// FIXED: JOIN condition had '-' (minus) instead of '=' for user2
export const getMatchDetails = async (req, res) => {
  try {
    const { matchId } = req.params;
    const userEmail = req.user.email;
    const userId = await getUserIdByEmail(userEmail);

    const query = `
      SELECT mr.*,
        u1.name  AS requester_name,
        u1.email AS requester_email,
        u2.name  AS peer_name,
        u2.email AS peer_email,
        s.name   AS skill_name
      FROM match_requests mr
      JOIN users u1  ON u1.id = mr.user1_id
      JOIN users u2  ON u2.id = mr.user2_id
      JOIN skills s  ON s.id  = mr.skill_id
      WHERE mr.id = ?
        AND (mr.user1_id = ? OR mr.user2_id = ?)
    `;

    const [rows] = await db.query(query, [matchId, userId, userId]);

    if (!rows.length) {
      return res.status(404).json({ success: false, error: 'Match not found' });
    }

    return res.json({
      success: true,
      match: rows[0],
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};