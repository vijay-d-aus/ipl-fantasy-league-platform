import Contest from "../models/Contest.js";
import FantasyTeam from "../models/FantasyTeam.js";
import { teamFantasyPoints } from "../services/scoring.js";

export async function listContests(req, res) {
  const contests = await Contest.find().sort({ prizePool: -1 });
  res.json(contests);
}

export async function joinContest(req, res) {
  const { contestId } = req.params;
  const { teamId } = req.body;

  const contest = await Contest.findById(contestId);
  if (!contest) return res.status(404).json({ message: "Contest not found." });
  if (contest.joinedUsers.length >= contest.maxSpots) {
    return res.status(400).json({ message: "Contest is full." });
  }

  const team = await FantasyTeam.findOne({ _id: teamId, user: req.user._id });
  if (!team) return res.status(404).json({ message: "Team not found." });

  if (!contest.joinedUsers.some((id) => String(id) === String(req.user._id))) {
    contest.joinedUsers.push(req.user._id);
    await contest.save();
  }

  if (!team.contests.some((id) => String(id) === String(contest._id))) {
    team.contests.push(contest._id);
    await team.save();
  }

  res.json({ message: "Contest joined successfully." });
}

export async function leaderboard(req, res) {
  const teams = await FantasyTeam.find()
    .populate("user", "name")
    .populate("players captain viceCaptain contests");

  const rows = teams
    .map((team) => ({
      id: team._id,
      teamName: team.name,
      owner: team.user?.name || "User",
      contests: team.contests.length,
      points: Number(teamFantasyPoints(team).toFixed(1))
    }))
    .sort((a, b) => b.points - a.points);

  res.json(rows);
}
