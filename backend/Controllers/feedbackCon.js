import db from '../config/mysql.js';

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

        if (!rows.length || rows[0].status !== 'completed') {
            return res.status(400).json({ error: 'Interview not completed' });
        }

        const interview = rows[0];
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
            [avg.avg_rating.toFixed(2), reviewee_id]
        );

        res.status(201).json({ success: true, message: 'Feedback submitted' });

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Feedback already submitted' });
        }
        res.status(500).json({ error: 'Failed to submit feedback' });
    }

};
export const getFeedback = async (req, res) => {
    try {
        const user_id = req.user.id;
        const [rows] = await db.query(
            `SELECT f.*, 
        u1.name AS given_by_name, 
        u2.name AS given_to_name
       FROM feedback f
       JOIN users u1 ON f.reviewer_id = u1.id
       JOIN users u2 ON f.reviewee_id = u2.id
       WHERE f.reviewer_id = ? OR f.reviewee_id = ?
       ORDER BY f.created_at DESC`,
            [user_id, user_id]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('getFeedback error:', error);
        res.status(500).json({ error: 'Failed to fetch feedback' });
    }
};