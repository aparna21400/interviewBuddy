import db from "../config/database.js";

export const getUsers = async (req, res) => {
  try {
    const [users] = await db.query("SELECT * FROM users");

    res.json(users);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
