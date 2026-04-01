import { data } from 'react-router-dom';
import db from '../../config/mysql.js';
import { error } from 'console';

export const submitFeedback = async (req, res) => {
    const { id } = req.params;
    const { rating, comments } = req.body;
    const reviewer_id = req.user.id

    if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    try {
        const [rows] = await db.query(
            'SELECT * FROM interviews WHERE id = ?',
            [id]
        );

        if (!rows.length) {
            return res.status(400).json({ success: false, error: 'Interview not found' });
        }
        if (rows[0].status !== "compeleted") {
            return res.status(400).json({ success: false, error: "Interview is not Completed" });

        }
        const interview = rows[0];

        if (interview.requester_id !== reviewer_id && interview.interviewer_id !== reviewer_id) {
            return res.status(400).json({ success: false, error: "You are not the participant" });
        }

        const reviewee_id =
            reviewer_id === interview.requester_id
                ? interview.interviewer_id
                : interview.requester_id;

        await db.query(
            `INSERT INTO feedback
       (interview_id, reviewer_id, reviewee_id, rating, comments)
       VALUES (?, ?, ?, ?, ?)`,
            [id, reviewer_id, reviewee_id, rating, comments || null]
        );

        const [[avg]] = await db.query(
            'SELECT AVG(rating) AS avg_rating FROM feedback WHERE reviewee_id = ?',
            [reviewee_id]
        );

        await db.query(
            'UPDATE users SET rating = ? WHERE id = ?',
            [parseFloat(avg.avg_rating).toFixed(2), reviewee_id]
        );

        res.status(201).json({ success: true, message: 'Feedback submitted' });

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Feedback already submitted' });
        }
        res.status(500).json({ error: 'Failed to submit feedback' });
    }
};

export const getMyFeedback = async (req, res) => {
    const user_id = req.user.id;

    try {
        const [rows] = await db.query(
            `SELECT f.id,
    f.interview_id,
    f.rating,
    f.comments,
    f.createdAt,
    reviewer.name AS given_by_name,
    reviewee.name AS given_to_name, 
    s.name AS skill_name,
    i.scheduled_time,
    i.level
    FROM feedback f 
    JOIN users reviewer ON f.reviewer_id = reviewer.id
    JOIN users reviewee ON f.reviewee_id = reviewee.id
    JOIN users interview i ON f.interview_id = i.id
    LEFT JOIN skills s ON i.skill_id = s.id
    WHERE f.reviewee_id =?
    ORDER BY f.created_at DESC`,
            [user_id]
        );

        return res.json({ success: true, data: rows });

    } catch (error) {
        console.error("getMyFeedback error: ", error);
        return res.status(500).json({ success: false, error: "Failed to fetch feedback" });
    }
};

export const getPendingFeedback = async (req, res) => {
    const user_id = req.user.id;

    try {
        const [rows] = await db.query(
            `SELECT i.id AS interview_id,
    i.scheduled_time,
    i.completed_at,
    i.level,
    i.meet_link,
    requester.id AS requester_id,
    requester.name AS requester_name,
   interviewer.id AS interviewer_id,
   CASE
   WHEN i.requester_id =? THEN "interviewee
   WHEN i.interviewer_id =? THEN "interviewer
   END AS my_role
   FROM interview i
       JOIN users requester    ON i.requester_id   = requester.id
       JOIN users interviewer  ON i.interviewer_id = interviewer.id
       LEFT JOIN skills s      ON i.skill_id       = s.id
       WHERE i.status = 'completed'
         AND (i.requester_id = ? OR i.interviewer_id = ?)
         AND NOT EXISTS (
           SELECT 1 FROM feedback f
           WHERE f.interview_id = i.id
             AND f.reviewer_id  = ?
         )
       ORDER BY i.completed_at DESC`,
            [user_id, user_id, user_id, user_id, user_id]
        );

        return res.json({ success: true, data: rows });
    } catch (err) {
        console.error("getMyFeedback error: ", err);
        return res.status(500).json({ success: false, err: "Failed to fetch feedback" });
    }
}

export const getFeedbackByInterview = async (req, res) => {
    const { id } = req.params;
    const user_id = req.user.id;
    try {
        const [interview] = await db.query(
            'SELECT requester_id, interviewer_id FROM interviews WHERE id= ?',
            [id]
        );

        if (!interview.length) {
            return res.status(404).json({ success: false, error: " Interview not Found" });

        }
        const { requester_id, interview_id } = interview[0];
        if (requester_id !== user_id && interviewer_id !== user_id) {
            return res.status(403).json({ success: false, error: "Acces Denied" });
        }
        const [rows] = await db.query(
            ` SELECT 
            f.id,
            f.rating, 
            f.comments,
             f.created_at,
             reviewer.name AS given_by_name,
             reviewee.name  AS given_to_name
             FROM feedback  f
             JOIN users reviewer ON f.reviewer_id = reviewer.id
             JOIN users reviewee ON f.reviewee_id = reviewee.id
                 WHERE f.interview_id =?
                 ORDER BY f.created_at ASC`,
            [id]
        );
        return res.json({ success: true, data: rows });

    } catch (error) {
        console.error("getMyFeedback error: ", err);
        return res.status(500).json({ success: false, err: "Failed to fetch feedback" });
    }
}