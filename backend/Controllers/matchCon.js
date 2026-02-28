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
  }
};