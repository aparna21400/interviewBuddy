import express from 'express';
import db from '../../config/mysql.js';
import verifyToken from '../../modules/auth/auth.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// GET /api/skills — return all available skills from skills table
router.get('/', async (req, res) => {
  try {
    const [skills] = await db.query('SELECT * FROM skills WHERE is_active = 1 ORDER BY name');
    res.json({
      success: true,
      skills: skills
    });
  } catch (error) {
    console.error('Error fetching skills:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch skills',
      error: error.message
    });
  }
});

// GET /api/skills/user — return skills for the logged-in user (from user_skills table)
router.get('/user', async (req, res) => {
  try {
    const userId = req.user.id;
    const [userSkills] = await db.query(
      `SELECT 
      s.id,
      s.name,
      s.slug,
      s.category,
      s.is_active,
      us.level
   FROM skills s
   JOIN user_skills us ON s.id = us.skill_id
   WHERE us.user_id = ? AND s.is_active = 1
   ORDER BY s.name`,
      [userId]
    );
    res.json({
      success: true,
      skills: userSkills
    });
  } catch (error) {
    console.error('Error fetching user skills:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user skills',
      error: error.message
    });
  }
});

// POST /api/skills/user — add a skill to logged-in user { skillId }
router.post('/user', async (req, res) => {
  try {
    const userId = req.user.id;
    const { skillId, level } = req.body;

    if (!skillId || !level) {
      return res.status(400).json({
        success: false,
        message: 'Skill ID and level are required'
      });
    }

    if (!['can_interview', 'want_practice'].includes(level)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid level value'
      });
    }

    const [skillCheck] = await db.query(
      'SELECT id FROM skills WHERE id = ? AND is_active = 1',
      [skillId]
    );

    if (skillCheck.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found'
      });
    }

    const [existing] = await db.query(
      'SELECT id FROM user_skills WHERE user_id = ? AND skill_id = ? AND level = ?',
      [userId, skillId, level]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Skill already added for this role'
      });
    }

    await db.query(
      'INSERT INTO user_skills (user_id, skill_id, level) VALUES (?, ?, ?)',
      [userId, skillId, level]
    );

    res.json({
      success: true,
      message: 'Skill added successfully'
    });
  } catch (error) {
    console.error('Error adding user skill:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add skill',
      error: error.message
    });
  }
});
// DELETE /api/skills/user/:skillId — remove a skill from logged-in user
router.delete('/user/:skillId/:level', async (req, res) => {
  try {
    const userId = req.user.id;
    const { skillId, level } = req.params;

    const [result] = await db.query(
      'DELETE FROM user_skills WHERE user_id = ? AND skill_id = ? AND level = ?',
      [userId, skillId, level]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found for user'
      });
    }

    res.json({
      success: true,
      message: 'Skill removed successfully'
    });
  } catch (error) {
    console.error('Error removing user skill:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove skill',
      error: error.message
    });
  }
});

export default router;