import db from "../../config/mysql.js";

export const schedule = async () => {
    const [interviews] = await db.query(`
        SELECT id 
        FROM interviews
        WHERE status= 'accepted'
        AND scheduled_time IS NULL`);

    for (const interview of interviews) {
        const scheduledTime = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const meetLink = `https://meet.google.com/mock-${interview.id}`;

        await db.query(
            `UPDATE interviews
            SET
            scheduled_time =?,
            meet_link=?,
            status = 'scheduled'
            WHERE id = ?`,
            [scheduledTime, meetLink, interview.id]
        );
    }
};

export default schedule;