import db from '../config/mysql.js';

// POST /api/interviews/request
export const requestInterview = async (req, res) => {
  const { skill, level, preferred_time } = req.body;
  const requester_id = req.user.id;

  if (!skill || !level) {
    return res.status(400).json({ error: 'skill and level are required' });
  }

  try {
    // Find best interviewer: must have that skill, not be the requester, ordered by rating
    const [interviewers] = await db.query(
      `SELECT u.id FROM users u
       JOIN user_skills us ON u.id = us.user_id
       WHERE us.skill_name = ? AND u.id != ?
       ORDER BY u.rating DESC
       LIMIT 1`,
      [skill, requester_id]
    );

    if (interviewers.length === 0) {
      return res.status(400).json({ error: 'No suitable interviewer found' });
    }

    const interviewer_id = interviewers[0].id;
    const scheduled_time = preferred_time || null;

    const [result] = await db.query(
      `INSERT INTO interviews (requester_id, interviewer_id, skill, level, status, scheduled_time)
       VALUES (?, ?, ?, ?, 'requested', ?)`,
      [requester_id, interviewer_id, skill, level, scheduled_time]
    );

    const [interview] = await db.query(
      `SELECT i.*, 
        u1.name AS requester_name, 
        u2.name AS interviewer_name
       FROM interviews i
       JOIN users u1 ON i.requester_id = u1.id
       JOIN users u2 ON i.interviewer_id = u2.id
       WHERE i.id = ?`,
      [result.insertId]
    );

    res.status(201).json(interview[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to request interview' });
  }
};

// GET /api/interviews/mine
export const getMyInterviews = async (req, res) => {
  const user_id = req.user.id;

  try {
    const [interviews] = await db.query(
      `SELECT i.*, 
        u1.name AS requester_name, 
        u2.name AS interviewer_name
       FROM interviews i
       JOIN users u1 ON i.requester_id = u1.id
       JOIN users u2 ON i.interviewer_id = u2.id
       WHERE i.requester_id = ? OR i.interviewer_id = ?
       ORDER BY i.created_at DESC`,
      [user_id, user_id]
    );

    res.json(interviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch interviews' });
  }
};

// GET /api/interviews/:id
export const getInterviewById = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  try {
    const [rows] = await db.query(
      `SELECT i.*, 
        u1.name AS requester_name, 
        u2.name AS interviewer_name
       FROM interviews i
       JOIN users u1 ON i.requester_id = u1.id
       JOIN users u2 ON i.interviewer_id = u2.id
       WHERE i.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const interview = rows[0];

    // Only participants can view
    if (interview.requester_id !== user_id && interview.interviewer_id !== user_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(interview);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch interview' });
  }
};

// PATCH /api/interviews/:id/status
// Used by interviewer to accept/reject, or system to update status
export const updateInterviewStatus = async (req, res) => {
  const { id } = req.params;
  const { status, meet_link, scheduled_time } = req.body;
  const user_id = req.user.id;

  const allowedStatuses = ['accepted', 'rejected', 'scheduled', 'in_progress', 'completed', 'cancelled'];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const [rows] = await db.query(`SELECT * FROM interviews WHERE id = ?`, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const interview = rows[0];

    // Only the interviewer can accept/reject
    if (['accepted', 'rejected'].includes(status) && interview.interviewer_id !== user_id) {
      return res.status(403).json({ error: 'Only the interviewer can accept or reject' });
    }

    // Only participants can cancel
    if (status === 'cancelled' && interview.requester_id !== user_id && interview.interviewer_id !== user_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const completed_at = status === 'completed' ? new Date() : null;

    await db.query(
      `UPDATE interviews 
       SET status = ?, meet_link = COALESCE(?, meet_link), 
           scheduled_time = COALESCE(?, scheduled_time),
           completed_at = COALESCE(?, completed_at)
       WHERE id = ?`,
      [status, meet_link, scheduled_time, completed_at, id]
    );

    const [updated] = await db.query(
      `SELECT i.*, 
        u1.name AS requester_name, 
        u2.name AS interviewer_name
       FROM interviews i
       JOIN users u1 ON i.requester_id = u1.id
       JOIN users u2 ON i.interviewer_id = u2.id
       WHERE i.id = ?`,
      [id]
    );

    res.json(updated[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update interview status' });
  }
};

// POST /api/interviews/:id/feedback
export const submitFeedback = async (req, res) => {
  const { id } = req.params;
  const { rating, comments } = req.body;
  const reviewer_id = req.user.id;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });
  }

  try {
    const [rows] = await db.query(`SELECT * FROM interviews WHERE id = ?`, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const interview = rows[0];

    if (interview.status !== 'completed') {
      return res.status(400).json({ error: 'Interview is not completed yet' });
    }

    // Determine who is being reviewed
    let reviewee_id;
    if (reviewer_id === interview.requester_id) {
      reviewee_id = interview.interviewer_id; // requester reviews interviewer
    } else if (reviewer_id === interview.interviewer_id) {
      reviewee_id = interview.requester_id;   // interviewer reviews requester
    } else {
      return res.status(403).json({ error: 'You are not part of this interview' });
    }

    // Insert feedback (unique_feedback constraint will prevent duplicates)
    const [result] = await db.query(
      `INSERT INTO feedback (interview_id, reviewer_id, reviewee_id, rating, comments)
       VALUES (?, ?, ?, ?, ?)`,
      [id, reviewer_id, reviewee_id, rating, comments || null]
    );

    // Recalculate and update reviewee's average rating
    const [avgResult] = await db.query(
      `SELECT AVG(rating) AS avg_rating FROM feedback WHERE reviewee_id = ?`,
      [reviewee_id]
    );

    const newRating = avgResult[0].avg_rating || 0;

    await db.query(
      `UPDATE users SET rating = ? WHERE id = ?`,
      [newRating.toFixed(2), reviewee_id]
    );

    res.status(201).json({ message: 'Feedback submitted', feedback_id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'You have already submitted feedback for this interview' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
};