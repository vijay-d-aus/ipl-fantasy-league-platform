import Player from "../models/Player.js";

export async function listPlayers(req, res) {
  const players = await Player.find().sort({ team: 1, role: 1, credit: -1 });
  res.json(players);
}
