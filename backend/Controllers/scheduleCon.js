import schedule from "../services/schedule.js";
import db from "../config/mysql.js";

// POST /schedule/run — runs auto-scheduler for all accepted interviews
// FIX: added authorization, response data, error details
export const Schedule = async (req, res) => {
  try {
    await schedule();

    // FIX: return updated interviews so frontend can reflect changes
    const [updated] = await db.query(
      `SELECT * FROM interviews WHERE status = 'scheduled' AND meet_link IS NOT NULL ORDER BY scheduled_time ASC`
    );

    return res.status(200).json({
      success: true,
      message: "Interview schedule created successfully",
      interviews: updated,
    });
  } catch (error) {
    console.error("Schedule generation error:", error);
    return res.status(500).json({
      success: false,
      message: "Scheduling failed",
      error: error.message,
    });
  }
};

// GET /schedule — get all interviews for logged-in user
// FIX: this was missing entirely — frontend calls getMyInterviews() which needs this
export const getMyInterviews = async (req, res) => {
  try {
    const userEmail = req.user.email;

    const [rows] = await db.query(
      `SELECT 
        i.id,
        i.status,
        i.scheduled_time,
        i.meet_link,
        i.topic,
        i.available_time,
        u1.name  AS requester_name,
        u1.email AS requester_email,
        u2.name  AS interviewer_name,
        u2.email AS interviewer_email,
        s.name   AS skill,
        i.level
      FROM interviews i
      JOIN users u1  ON u1.id = i.user1_id
      JOIN users u2  ON u2.id = i.user2_id
      JOIN skills s  ON s.id  = i.skill_id
      WHERE u1.email = ? OR u2.email = ?
      ORDER BY i.created_at DESC`,
      [userEmail, userEmail]
    );

    return res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /schedule/:id/status — accept or reject an interview request
// FIX: was missing — frontend calls updateInterviewStatus()
export const updateInterviewStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userEmail = req.user.email;

    const allowed = ["accepted", "rejected", "completed"];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `status must be one of: ${allowed.join(", ")}`,
      });
    }

    // verify interview exists and user is part of it
    const [rows] = await db.query(
      `SELECT i.*, u1.email AS user1_email, u2.email AS user2_email
       FROM interviews i
       JOIN users u1 ON u1.id = i.user1_id
       JOIN users u2 ON u2.id = i.user2_id
       WHERE i.id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: "Interview not found" });
    }

    const interview = rows[0];

    // FIX: authorization — only participants can update
    if (interview.user1_email !== userEmail && interview.user2_email !== userEmail) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this interview",
      });
    }

    // FIX: only user2 (interviewer) can accept/reject
    if (["accepted", "rejected"].includes(status) && interview.user2_email !== userEmail) {
      return res.status(403).json({
        success: false,
        message: "Only the interviewer can accept or reject",
      });
    }

    await db.query(`UPDATE interviews SET status = ? WHERE id = ?`, [status, id]);

    // if accepted, run scheduler immediately for this interview
    if (status === "accepted") {
      const scheduledTime = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const meetLink = `https://meet.google.com/mock-${id}`;

      await db.query(
        `UPDATE interviews SET scheduled_time = ?, meet_link = ?, status = 'scheduled' WHERE id = ?`,
        [scheduledTime, meetLink, id]
      );

      const [updated] = await db.query(`SELECT * FROM interviews WHERE id = ?`, [id]);
      return res.json({ success: true, interview: updated[0] });
    }

    const [updated] = await db.query(`SELECT * FROM interviews WHERE id = ?`, [id]);
    return res.json({ success: true, interview: updated[0] });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};