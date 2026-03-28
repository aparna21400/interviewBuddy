// import db from "../config/mysql.js";

// const WEIGHTS = {
//   reciprocity: 0.4,
//   availability: 0.3,
//   rating: 0.2,
//   skillMatch: 0.1,
// };

// export const findBestInterviewer = async (requester_id, skill_id, scheduled_at) => {
  
//   const [candidates] = await db.execute(
//     `SELECT
//        u.id,
//        u.name,
//        u.email,
//        u.rating,
//        u.credits,

//        -- RECIPROCITY: candidate wants practice in a skill requester can interview
//        -- FIX: use task ENUM instead of can_interview/want_practice columns
//        EXISTS (
//          SELECT 1
//          FROM user_skills us_candidate
//          JOIN user_skills us_requester
//            ON us_candidate.skill_id = us_requester.skill_id
//          WHERE us_candidate.user_id  = u.id
//            AND us_candidate.task     = 'want_practice'
//            AND us_requester.user_id  = ?
//            AND us_requester.task     = 'can_interview'
//        ) AS has_reciprocity,

//        -- AVAILABILITY: no scheduled interview within 90 min window
//        NOT EXISTS (
//          SELECT 1
//          FROM interviews i
//          WHERE i.interviewer_id = u.id
//            AND i.status = 'scheduled'
//            AND ABS(TIMESTAMPDIFF(MINUTE, i.scheduled_at, ?)) < 90
//        ) AS is_available,

//        -- SKILL MATCH: candidate can interview this skill (1 = yes)
//        EXISTS (
//          SELECT 1
//          FROM user_skills us_sm
//          WHERE us_sm.user_id  = u.id
//            AND us_sm.skill_id = ?
//            AND us_sm.task     = 'can_interview'
//        ) AS skill_match

//      FROM users u
//      -- FIX: join using task ENUM, not can_interview column
//      JOIN user_skills us
//        ON us.user_id  = u.id
//        AND us.skill_id = ?
//        AND us.task     = 'can_interview'
//      WHERE u.id != ?
//        AND u.credits >= 0
//      ORDER BY u.rating DESC`,
//     [requester_id, scheduled_at, skill_id, skill_id, requester_id]
//   );

//   if (candidates.length === 0) return null;

//   // Normalize rating against pool max
//   const maxRating = Math.max(...candidates.map((c) => parseFloat(c.rating) || 0), 1);

//   const scored = candidates.map((candidate) => {
//     const reciprocityScore = candidate.has_reciprocity ? 1 : 0;
//     const availabilityScore = candidate.is_available   ? 1 : 0;
//     const ratingScore       = (parseFloat(candidate.rating) || 0) / maxRating;
//     const skillScore        = candidate.skill_match    ? 1 : 0;

//     const totalScore =
//       reciprocityScore * WEIGHTS.reciprocity +
//       availabilityScore * WEIGHTS.availability +
//       ratingScore       * WEIGHTS.rating +
//       skillScore        * WEIGHTS.skillMatch;

//     return { ...candidate, score: parseFloat(totalScore.toFixed(4)) };
//   });

//   scored.sort((a, b) => b.score - a.score || b.rating - a.rating);

//   return scored[0];
// };

