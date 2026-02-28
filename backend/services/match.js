import db from "../config/mysql.js";


//  USER ENTERS WAITING ROOM
 
export const enterWaitingRoomService = async (userId, body) => {
  const { skill_id, level, preferred_time } = body;

  if (!skill_id || !level) {
    throw new Error("Skill and level required");
  }

  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // 1️⃣ Check if already waiting
    const [existing] = await conn.query(
      `SELECT id FROM match_requests
       WHERE requester_id = ? AND status = 'waiting'
       FOR UPDATE`,
      [userId]
    );

    if (existing.length > 0) {
      throw new Error("You are already in the waiting room");
    }

    // 2️⃣ Insert waiting request
    const [insertResult] = await conn.query(
      `INSERT INTO match_requests
       (requester_id, skill_id, level, preferred_time, status)
       VALUES (?, ?, ?, ?, 'waiting')`,
      [userId, skill_id, level, preferred_time || null]
    );

    // 3️⃣ Try to match with another waiting user
    const [candidate] = await conn.query(
      `SELECT *
       FROM match_requests
       WHERE skill_id = ?
         AND level = ?
         AND requester_id != ?
         AND status = 'waiting'
       ORDER BY joined_at ASC
       LIMIT 1
       FOR UPDATE`,
      [skill_id, level, userId]
    );

    if (candidate.length > 0) {
      const matchedUser = candidate[0];

      // 4️⃣ Create interview
      await conn.query(
        `INSERT INTO interviews
         (requester_id, interviewer_id, skill_id, level, status)
         VALUES (?, ?, ?, ?, 'scheduled')`,
        [userId, matchedUser.requester_id, skill_id, level]
      );

      // 5️⃣ Update both match_requests
      await conn.query(
        `UPDATE match_requests
         SET status = 'matched', matched_at = NOW()
         WHERE id IN (?, ?)`,
        [insertResult.insertId, matchedUser.id]
      );

      await conn.commit();

      return {
        success: true,
        matched: true,
        partner_id: matchedUser.requester_id
      };
    }

    await conn.commit();

    return {
      success: true,
      matched: false,
      message: "Waiting for a match..."
    };

  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};


/**
 * CHECK WAITING ROOM STATUS
 */
export const getWaitingRoomStatusService = async (userId) => {
  const [rows] = await db.query(
    `SELECT *,
     TIMESTAMPDIFF(MINUTE, joined_at, NOW()) AS wait_minutes
     FROM match_requests
     WHERE requester_id = ? AND status = 'waiting'`,
    [userId]
  );

  if (rows.length === 0) {
    return { in_waiting_room: false };
  }

  return {
    in_waiting_room: true,
    wait_time_minutes: rows[0].wait_minutes,
    skill_id: rows[0].skill_id,
    level: rows[0].level
  };
};


/**
 * LEAVE WAITING ROOM
 */
export const leaveWaitingRoomService = async (userId) => {
  await db.query(
    `UPDATE match_requests
     SET status = 'cancelled'
     WHERE requester_id = ? AND status = 'waiting'`,
    [userId]
  );
};