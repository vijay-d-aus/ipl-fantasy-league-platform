import FantasyTeam from "../models/FantasyTeam.js";
import Player from "../models/Player.js";
import { teamFantasyPoints, validateSquad } from "../services/scoring.js";

export async function myTeams(req, res) {
  const teams = await FantasyTeam.find({ user: req.user._id })
    .populate("players captain viceCaptain contests")
    .sort({ createdAt: -1 });

  res.json(
    teams.map((team) => ({
      ...team.toObject(),
      totalPoints: teamFantasyPoints(team)
    }))
  );
}

export async function createTeam(req, res) {
  const { name, playerIds, captainId, viceCaptainId } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: "Team name is required." });

  const players = await Player.find({ _id: { $in: playerIds || [] } });
  const validationError = validateSquad(players, captainId, viceCaptainId);
  if (validationError) return res.status(400).json({ message: validationError });

  const team = await FantasyTeam.create({
    user: req.user._id,
    name,
    players: players.map((player) => player._id),
    captain: captainId,
    viceCaptain: viceCaptainId
  });

  const populated = await team.populate("players captain viceCaptain contests");
  res.status(201).json({ ...populated.toObject(), totalPoints: teamFantasyPoints(populated) });
}
