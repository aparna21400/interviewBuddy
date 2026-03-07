<<<<<<< HEAD
import db from '../config/database.js';

// Get all available peers (excluding current user)
export const getAvailablePeers = async (req, res) => {
  try {
    const userEmail = req.user.email;

    const query = `
      SELECT id, name, email, skills, availability
      FROM users
      WHERE email != ? AND id IS NOT NULL
      LIMIT 20
    `;

    const [peers] = await db.query(query, [userEmail]);

    res.json({
      success: true,
      peers: peers
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get user's matches
export const getUserMatches = async (req, res) => {
  try {
    const userEmail = req.user.email;

    const query = `
      SELECT * FROM matches
      WHERE (user1_email = ? OR user2_email = ?)
      AND status = 'accepted'
      ORDER BY created_at DESC
    `;

    const [matches] = await db.query(query, [userEmail, userEmail]);

    res.json({
      success: true,
      matches: matches
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create match request
export const createMatchRequest = async (req, res) => {
  try {
    const { peerId, topic, availableTime } = req.body;
    const userEmail = req.user.email;

    const query = `
      INSERT INTO matches (user1_email, user2_id, topic, available_time, status, created_at)
      VALUES (?, ?, ?, ?, 'pending', NOW())
    `;

    const [result] = await db.query(query, [userEmail, peerId, topic, availableTime]);

    res.status(201).json({
      success: true,
      message: 'Match request sent',
      matchId: result.insertId
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Respond to match request
export const respondToMatchRequest = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    const status = action === 'accept' ? 'accepted' : 'rejected';

    const query = `
      UPDATE matches
      SET status = ?
      WHERE id = ?
    `;

    await db.query(query, [status, matchId]);

    res.json({
      success: true,
      message: `Match ${status}`
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Get match details
export const getMatchDetails = async (req, res) => {
  try {
    const { matchId } = req.params;

    const query = `
      SELECT * FROM matches
      WHERE id = ?
    `;

    const [match] = await db.query(query, [matchId]);

    if (match.length === 0) {
      return res.status(404).json({ success: false, error: 'Match not found' });
    }

    res.json({
      success: true,
      match: match[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
=======
import {
  enterWaitingRoomService,
  getWaitingRoomStatusService,
  leaveWaitingRoomService
} from "../services/match.js";

export const enterWaitingRoom = async (req, res) => {
  try {
    const result = await enterWaitingRoomService(req.user.id, req.body);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
};

export const getWaitingRoomStatus = async (req, res) => {
  try {
    const result = await getWaitingRoomStatusService(req.user.id);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to check waiting room" });
  }
};

export const leaveWaitingRoom = async (req, res) => {
  try {
    await leaveWaitingRoomService(req.user.id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to leave waiting room" });
>>>>>>> 353260a26c29ed50ec9565298e9ad8da8da28f9f
  }
};