import { data } from 'react-router-dom';
import db from '../../config/mysql.js';
import { validateLevel, validateSkillId, validateDateTime } from '../../middleware/validators.js';
import { createMeetLink } from '../Google/googleCalendarService.js';

const cleanupExpiredInterviews = async (userId) => {
  await db.query(
    `UPDATE interviews
     SET status = 'cancelled'
     WHERE 
       (requester_id = ? OR interviewer_id = ?)
       AND status IN ('requested', 'accepted', 'scheduled')
       AND scheduled_time IS NOT NULL
       AND scheduled_time < DATE_SUB(NOW(), INTERVAL 30 MINUTE)`,
    [userId, userId]
  );
};

// CREATE AN INTERVIEW
export const requestInterview = async (req, res) => {
  const requester_id = req.user.id;
  const { skill_id, level, preferred_time, interviewer_id } = req.body;
  if (!skill_id || !level) {
    return res.status(400).json({ success: false, message: 'skill_id and level are required' });
  }

  const normalizedLevel = String(level).trim().toLowerCase();

  if (!validateLevel(normalizedLevel)) {
    return res.status(400).json({ success: false, message: 'Invalid interview level' });
  }

  try {
    const [requesterSkill] = await db.query(
      `SELECT id FROM user_skills 
       WHERE user_id = ? AND skill_id = ? AND level = 'want_practice'`,
      [requester_id, skill_id]
    );

    if (!requesterSkill.length) {
      return res.status(403).json({
        success: false,
        message: 'You must have want_practice role for this skill to request an interview'
      });
    }

    const skillExists = await validateSkillId(skill_id);
    if (!skillExists) {
      return res.status(400).json({ success: false, message: 'Skill does not exist' });
    }

    if (preferred_time) {
      const time = await validateDateTime(preferred_time);
      if (!time.valid) {
        return res.status(400).json({ success: false, message: time.message });
      }
    }

    const [interviewers] = await db.query(
      `SELECT u.id
       FROM users u
       JOIN user_skills us ON u.id = us.user_id
       WHERE us.skill_id = ?
         AND us.level = 'can_interview'
         AND u.id != ?
       ORDER BY u.rating DESC
       LIMIT 1`,
      [skill_id, requester_id]
    );

    if (!interviewers.length) {
      return res.status(400).json({
        success: false,
        message: 'No suitable interviewer found for this skill'
      });
    }

    const interviewer_id = interviewers[0].id;

    const [result] = await db.query(
      `INSERT INTO interviews
       (requester_id, interviewer_id, skill_id, level, status, scheduled_time)
       VALUES (?, ?, ?, ?, 'requested', ?)`,
      [requester_id, interviewer_id, skill_id, normalizedLevel, preferred_time || null]
    );

    return res.status(201).json({ success: true, interview_id: result.insertId });

  } catch (error) {
    console.error('Error requesting interview:', error.message, error);
    return res.status(500).json({
      success: false,
      message: 'Failed to request interview',
      error: error.message
    });
  }
};

// get
export const getMyInterviews = async (req, res) => {
  const user_id = req.user.id

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  try {
    await cleanupExpiredInterviews(user_id);

    const [[countResult]] = await db.query(
      `SELECT COUNT(*) AS total
       FROM interviews
       WHERE requester_id = ? OR interviewer_id = ?`,
      [user_id, user_id]
    );

    const total = countResult.total;
    const totalPages = Math.ceil(total / limit);

    const [interviews] = await db.query(
      `SELECT i.*,
          s.name AS skill_name,
          s.name AS skill,
          u1.name AS requester_name,
          u2.name AS interviewer_name
   FROM interviews i
   JOIN users u1 ON i.requester_id = u1.id
   JOIN users u2 ON i.interviewer_id = u2.id
   LEFT JOIN skills s ON i.skill_id = s.id
   WHERE i.requester_id = ? OR i.interviewer_id = ?
   ORDER BY i.created_at DESC
   LIMIT ? OFFSET ?`,
      [user_id, user_id, limit, offset]
    );

    res.json({
      success: true,
      pagination: { page, limit, total, totalPages },
      data: interviews
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch interviews' });
  }
};



export const getInterviewById = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id

  try {
    const [rows] = await db.query(
      `SELECT i.*,
            s.name AS skill_name,
              u1.name AS requester_name,
              u1.email AS requester_email,
              u2.name AS interviewer_name,
              u2.email AS interviewer_email

       FROM interviews i
       JOIN users u1 ON i.requester_id = u1.id
       JOIN users u2 ON i.interviewer_id = u2.id
       LEFT JOIN skills s ON i.skill_id = s.id
       WHERE i.id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const interview = rows[0];

    if (interview.requester_id !== user_id && interview.interviewer_id !== user_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    return res.json({ success: true, data: interview });

  } catch (error) {
    console.log('getInterviewById error:', error);
    res.status(500).json({ error: 'Failed to fetch interview' });
  }
};

// UPDATE INTEVIEW
export const updateInterviewStatus = async (req, res) => {
  const { id } = req.params;
  const { status, meet_link, scheduled_time } = req.body;
  const user_id = req.user.id

  const allowedStatuses = [
    'accepted', 'rejected', 'scheduled', 'rescheduled',
    'in_progress', 'completed', 'cancelled'
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  if (status === 'accepted' && interview.interviewer_id === user_id) {
    try {
      const scheduledTime =
        interview.scheduled_time || new Date(Date.now() + 24 * 60 * 60 * 1000);

      finalMeetLink = `https://meet.google.com/mock-${id}`;

      const [users] = await db.query(
        'SELECT google_calendar_connected FROM users WHERE id = ?',
        [user_id]
      );

      if (users.length && users[0].google_calendar_connected === 1) {
        const [interviewDetails] = await db.query(
          `SELECT i.*, u1.name as requester_name, u1.email as requester_email,
                u2.name as interviewer_name, u2.email as interviewer_email
         FROM interviews i
         JOIN users u1 ON i.requester_id = u1.id
         JOIN users u2 ON i.interviewer_id = u2.id
         WHERE i.id = ?`,
          [id]
        );

        if (interviewDetails.length) {
          const { meetLink, eventId: googleEventId } =
            await createMeetLink(user_id, interviewDetails[0]);

          finalMeetLink = meetLink;
          eventId = googleEventId;
        }
      }

      // IMPORTANT: force scheduled status
      status = "scheduled";
      scheduled_time = scheduledTime;

    } catch (err) {
      console.error("Scheduling error:", err);
    }
  }
  try {
    const [rows] = await db.query(
      'SELECT * FROM interviews WHERE id = ?',
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const interview = rows[0];

    if (interview.requester_id !== user_id && interview.interviewer_id !== user_id) {
      return res.status(403).json({ success: false, error: 'Not a participant in this interview' });
    }
    // Role-based checks
    if (['accepted', 'rejected'].includes(status) && req.user.role !== 'interviewer') {
      return res.status(403).json({ error: 'Only interviewer role can accept/reject' });
    }

    if (['cancelled', 'rescheduled'].includes(status) && req.user.role !== 'requester') {
      return res.status(403).json({ error: 'Only requester role can cancel/reschedule' });
    }

    // Participant check fallback
    if (interview.requester_id !== user_id && interview.interviewer_id !== user_id) {
      return res.status(403).json({ error: 'Not participant in this interview' });
    }

    if (status === 'completed' && interview.interviewer_id !== user_id) {
      return res.status(403).json({ success: false, error: 'Only the interviewer can mark an interview as completed' });
    }

    let finalMeetLink = meet_link;
    let eventId = null;

    if (status === 'accepted' && interview.interviewer_id === user_id) {
      try {
        const [users] = await db.query(
          'SELECT google_calendar_connected, email FROM users WHERE id = ?',
          [user_id]
        );

        if (users.length && users[0].google_calendar_connected === 1) {
          const [interviewDetails] = await db.query(
            `SELECT i.*, 
                    u1.name as requester_name, u1.email as requester_email,
                    u2.name as interviewer_name, u2.email as interviewer_email
             FROM interviews i
             JOIN users u1 ON i.requester_id = u1.id
             JOIN users u2 ON i.interviewer_id = u2.id
             WHERE i.id = ?`,
            [id]
          );

          if (interviewDetails.length && interviewDetails[0].scheduled_time) {
            const { meetLink, eventId: googleEventId } = await createMeetLink(user_id, interviewDetails[0]);
            finalMeetLink = meetLink;
            eventId = googleEventId;
          }
        }
      } catch (meetError) {
        console.error('Error creating Meet link:', meetError);
        // Continue without Meet link if creation fails
      }
    }

    const completed_at = status === 'completed' ? new Date() : null;

    await db.query(
      `UPDATE interviews
       SET status = ?,
           meet_link = COALESCE(?, meet_link),
           scheduled_time = COALESCE(?, scheduled_time),
           completed_at = COALESCE(?, completed_at),
           google_event_id = COALESCE(?, google_event_id)
       WHERE id = ?`,
      [status, finalMeetLink, scheduled_time, completed_at, eventId, id]
    );

    // Return updated interview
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

    res.json({ success: true, interview: updated[0] });

  } catch (error) {
    console.error('updateInterviewStatus error:', error);
    res.status(500).json({ error: 'Failed to update interview' });
  }
};

