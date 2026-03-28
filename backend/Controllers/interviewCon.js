import db from '../config/mysql.js';
import { validateLevel, validateSkillId, validateDateTime } from '../middleware/validators.js';
import { createMeetLink } from '../services/googleCalendarService.js';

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
  const { skill_id, task, preferrored_time, interviewer_id } = req.body;

  if (!skill_id || !task) {
    return res.status(400).json({ error: 'skill_id and task  are required' });
  }

  if (!validateLevel(task)) {
    return res.status(400).json({ error: 'Invalid interview task ' });
  }

  const skillExists = await validateSkillId(skill_id);

  if (!skillExists) {
    return res.status(400).json({ error: 'Skill does not exist' });
  }

  if (preferrored_time) {
    const time = await validateDateTime(preferrored_time);
    if (!time.valid) {
      return res.status(400).json({ error: time.message });
    }
  }

  let interviewer_id_final;

  try {
    if (interviewer_id) {
      // Validate selected interviewer
      const [interviewerCheck] = await db.query(
        `SELECT u.id FROM users u
         JOIN user_skills us ON u.id = us.user_id
         WHERE u.id = ? AND us.skill_id = ? AND us.task = 'can_interview'`,
        [interviewer_id, skill_id]
      );

      if (interviewerCheck.length === 0) {
        return res.status(400).json({ error: 'Selected interviewer not available for this skill' });
      }

      interviewer_id_final = interviewer_id;
    } else {
      // Find suitable interviewer
      const [interviewers] = await db.query(
        `SELECT u.id 
         FROM users u
         JOIN user_skills us ON u.id = us.user_id
         JOIN skills s ON us.skill_id = s.id
         WHERE s.id = ?
           AND us.task  = 'can_interview'
           AND u.id != ?
         ORDER BY u.rating DESC
         LIMIT 1`,
        [skill_id, requester_id]
      );

      if (interviewers.length === 0) {
        return res.status(400).json({ error: 'No suitable interviewer found' });
      }

      interviewer_id_final = interviewers[0].id;
    }


    const [result] = await db.query(
      `INSERT INTO interviews
   (requester_id, interviewer_id, skill_id, level, status, scheduled_time)
   VALUES (?, ?, ?, ?, 'requested', ?)`,
      [requester_id, interviewer_id_final, skill_id, task, preferrored_time || null]
    );
    res.status(201).json({
      success: true,
      interview_id: result.insertId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to request interview' });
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
              u1.name AS requester_name,
              u2.name AS interviewer_name
       FROM interviews i
       JOIN users u1 ON i.requester_id = u1.id
       JOIN users u2 ON i.interviewer_id = u2.id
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
              u1.name AS requester_name,
              u2.name AS interviewer_name
       FROM interviews i
       JOIN users u1 ON i.requester_id = u1.id
       JOIN users u2 ON i.interviewer_id = u2.id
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

    res.json(interview);

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch interview' });
  }
};

// UPDATE INTEVIEW
export const updateInterviewStatus = async (req, res) => {
  const { id } = req.params;
  const { status, meet_link, scheduled_time } = req.body;
  const user_id = req.user.id

  const allowedStatuses = [
    'accepted', 'rejected', 'scheduled',
    'in_progress', 'completed', 'cancelled'
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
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

    if (['accepted', 'rejected'].includes(status) &&
      interview.interviewer_id !== user_id) {
      return res.status(403).json({ error: 'Only interviewer can accept/reject' });
    }

    if (status === 'cancelled' &&
      interview.requester_id !== user_id &&
      interview.interviewer_id !== user_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    let finalMeetLink = meet_link;
    let eventId = null;

    // Auto-create Meet link when interviewer accepts and has Google Calendar connected
    if (status === 'accepted' && interview.interviewer_id === user_id) {
      try {
        // Check if interviewer has Google Calendar connected
        const [users] = await db.query(
          'SELECT google_calendar_connected, email FROM users WHERE id = ?',
          [user_id]
        );

        if (users.length && users[0].google_calendar_connected === 1) {
          // Get interview details for Meet creation
          const [interviewDetails] = await db.query(
            `SELECT i.*, u1.name as requester_name, u1.email as requester_email,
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

    res.json({ success: true, message: 'Interview status updated' });

  } catch (error) {
    res.status(500).json({ error: 'Failed to update interview' });
  }
};

