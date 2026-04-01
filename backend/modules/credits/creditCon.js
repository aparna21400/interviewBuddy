import db from '../../config/mysql.js';

// Get user's credit balance
export const getCreditBalance = async (req, res) => {
  try {
    const userEmail = req.user.email;

    const query = `SELECT credits FROM users WHERE email = ?`;
    const [user] = await db.query(query, [userEmail]);

    if (user.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({
      success: true,
      balance: user[0].credits || 0
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get credit history
export const getCreditHistory = async (req, res) => {
  try {
    const userEmail = req.user.email;

    const query = `
      SELECT * FROM credit_transactions
      WHERE user_email = ?
      ORDER BY created_at DESC
      LIMIT 50
    `;

    const [transactions] = await db.query(query, [userEmail]);

    res.json({
      success: true,
      transactions: transactions
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Purchase credits
export const purchaseCredits = async (req, res) => {
  try {
    const { amount } = req.body;
    const userEmail = req.user.email;

    const updateQuery = `
      UPDATE users
      SET credits = credits + ?
      WHERE email = ?
    `;

    await db.query(updateQuery, [amount, userEmail]);

    const transQuery = `
      INSERT INTO credit_transactions (user_email, amount, type, description, created_at)
      VALUES (?, ?, 'purchase', 'Credit pack purchased', NOW())
    `;

    await db.query(transQuery, [userEmail, amount]);

    res.json({
      success: true,
      message: `${amount} credits purchased`,
      creditsAdded: amount
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Deduct credits for interview
export const deductCredits = async (req, res) => {
  try {
    const { amount, matchId } = req.body;
    const userEmail = req.user.email;

    const updateQuery = `
      UPDATE users
      SET credits = credits - ?
      WHERE email = ? AND credits >= ?
    `;

    const [result] = await db.query(updateQuery, [amount, userEmail, amount]);

    if (result.affectedRows === 0) {
      return res.status(400).json({ success: false, error: 'Insufficient credits' });
    }

    const transQuery = `
      INSERT INTO credit_transactions (user_email, amount, type, description, match_id, created_at)
      VALUES (?, ?, 'deduct', 'Interview scheduled', ?, NOW())
    `;

    await db.query(transQuery, [userEmail, -amount, matchId]);

    res.json({
      success: true,
      message: 'Credits deducted',
      creditsDeducted: amount
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Earn credits
export const earnCredits = async (req, res) => {
  try {
    const { amount, matchId, reason } = req.body;
    const userEmail = req.user.email;

    const updateQuery = `
      UPDATE users
      SET credits = credits + ?
      WHERE email = ?
    `;

    await db.query(updateQuery, [amount, userEmail]);

    const transQuery = `
      INSERT INTO credit_transactions (user_email, amount, type, description, match_id, created_at)
      VALUES (?, ?, 'earn', ?, ?, NOW())
    `;

    await db.query(transQuery, [userEmail, amount, reason || 'Interview completed', matchId]);

    res.json({
      success: true,
      message: 'Credits earned',
      creditsEarned: amount
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};