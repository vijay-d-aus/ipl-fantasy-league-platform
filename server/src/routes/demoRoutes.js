import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { contests as contestSeed, players as playerSeed } from "../data/sampleData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const stateFile = path.resolve(__dirname, "../../../.data/demo-state.json");
const stateVersion = 4;

const nationalities = ["IND", "AUS", "ENG", "SA", "NZ", "WI", "SL", "AFG"];
const battingStyles = ["RHB", "LHB"];
const bowlingStyles = ["Right-arm pace", "Left-arm pace", "Off spin", "Leg spin", "Left-arm spin"];

function makePlayer([name, team, role, credit], index) {
  return {
    _id: `player-${index + 1}`,
    name,
    team,
    role,
    credit,
    nationality: nationalities[index % nationalities.length],
    battingStyle: battingStyles[index % battingStyles.length],
    bowlingStyle: role === "BAT" || role === "WK" ? "Part-time" : bowlingStyles[index % bowlingStyles.length],
    image: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0f172a&color=fff`,
    stats: {
      runs: (index * 7) % 56,
      wickets: index % 4,
      catches: index % 3,
      strikeRateBonus: index % 5 === 0 ? 6 : 0,
      economyBonus: index % 6 === 0 ? 4 : 0
    }
  };
}

function makeContest(contest, index) {
  return { _id: `contest-${index + 1}`, ...contest, joinedUsers: [] };
}

function freshState() {
  return {
    version: stateVersion,
    users: [{ _id: "user-demo", name: "Demo User", email: "demo@ipl.com", password: "password123" }],
    players: playerSeed.map(makePlayer),
    contests: contestSeed.map(makeContest),
    teams: []
  };
}

function loadState() {
  try {
    if (!fs.existsSync(stateFile)) return freshState();
    const saved = JSON.parse(fs.readFileSync(stateFile, "utf8"));
    if (saved.version !== stateVersion || !Array.isArray(saved.players) || saved.players.length !== playerSeed.length) return freshState();
    return saved;
  } catch (error) {
    console.warn("Could not load demo state, starting fresh.", error.message);
    return freshState();
  }
}

function saveState() {
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
}

const state = loadState();

function tokenFor(user) {
  return `demo-token:${user._id}`;
}

function userFromToken(req) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const userId = token?.startsWith("demo-token:") ? token.split(":")[1] : "";
  return state.users.find((user) => user._id === userId);
}

function protect(req, res, next) {
  const user = userFromToken(req);
  if (!user) return res.status(401).json({ message: "Not authorized" });
  req.user = user;
  next();
}

function authResponse(user) {
  return {
    token: tokenFor(user),
    user: { id: user._id, name: user.name, email: user.email }
  };
}

function playerPoints(player) {
  return (
    player.stats.runs +
    player.stats.wickets * 25 +
    player.stats.catches * 8 +
    player.stats.strikeRateBonus +
    player.stats.economyBonus
  );
}

function teamPoints(team) {
  const players = resolveTeamPlayers(team);
  return players.reduce((total, player) => {
    let points = playerPoints(player);
    if (player._id === (team.captainId || team.captain?._id)) points *= 2;
    if (player._id === (team.viceCaptainId || team.viceCaptain?._id)) points *= 1.5;
    return total + points;
  }, 0);
}

function resolveTeamPlayers(team) {
  const ids = team.playerIds || team.players?.map((player) => player._id) || [];
  return ids.map((id) => state.players.find((player) => player._id === id)).filter(Boolean);
}

function validateSquad(players, captainId, viceCaptainId) {
  if (players.length !== 11) return "A fantasy team must contain exactly 11 players.";
  if (new Set(players.map((player) => player._id)).size !== 11) return "A fantasy team cannot contain duplicate players.";
  if (players.reduce((sum, player) => sum + player.credit, 0) > 100) return "Team credits cannot exceed 100.";
  if (captainId === viceCaptainId) return "Captain and vice-captain must be different players.";
  if (!players.some((player) => player._id === captainId) || !players.some((player) => player._id === viceCaptainId)) {
    return "Captain and vice-captain must be part of the selected squad.";
  }

  const roleCounts = players.reduce((counts, player) => {
    counts[player.role] = (counts[player.role] || 0) + 1;
    return counts;
  }, {});
  const roleRules = { WK: [1, 4], BAT: [3, 6], AR: [1, 4], BOWL: [3, 6] };

  for (const [role, [min, max]] of Object.entries(roleRules)) {
    const count = roleCounts[role] || 0;
    if (count < min || count > max) return `${role} count must be between ${min} and ${max}.`;
  }

  const teamCounts = players.reduce((counts, player) => {
    counts[player.team] = (counts[player.team] || 0) + 1;
    return counts;
  }, {});

  if (Object.values(teamCounts).some((count) => count > 7)) {
    return "Pick no more than 7 players from one IPL team.";
  }

  return null;
}

function serializeTeam(team) {
  const players = resolveTeamPlayers(team);
  const captainId = team.captainId || team.captain?._id;
  const viceCaptainId = team.viceCaptainId || team.viceCaptain?._id;
  return {
    ...team,
    players,
    captain: players.find((player) => player._id === captainId),
    viceCaptain: players.find((player) => player._id === viceCaptainId),
    totalPoints: Number(teamPoints(team).toFixed(1))
  };
}

export function createDemoRouter() {
  const router = express.Router();

  router.post("/auth/register", (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email, and password are required." });
    if (state.users.some((user) => user.email === email)) return res.status(409).json({ message: "Email is already registered." });

    const user = { _id: `user-${Date.now()}`, name, email, password };
    state.users.push(user);
    saveState();
    res.status(201).json(authResponse(user));
  });

  router.post("/auth/login", (req, res) => {
    const user = state.users.find((item) => item.email === req.body.email && item.password === req.body.password);
    if (!user) return res.status(401).json({ message: "Invalid email or password." });
    res.json(authResponse(user));
  });

  router.get("/auth/me", protect, (req, res) => {
    res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email } });
  });

  router.get("/players", (req, res) => res.json(state.players));

  router.get("/teams", protect, (req, res) => {
    res.json(state.teams.filter((team) => team.user === req.user._id).map(serializeTeam));
  });

  router.post("/teams", protect, (req, res) => {
    const { name, playerIds, captainId, viceCaptainId } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: "Team name is required." });

    const players = state.players.filter((player) => playerIds?.includes(player._id));
    const error = validateSquad(players, captainId, viceCaptainId);
    if (error) return res.status(400).json({ message: error });

    const team = {
      _id: `team-${Date.now()}`,
      user: req.user._id,
      name,
      playerIds,
      captainId,
      viceCaptainId,
      contests: []
    };

    state.teams.push(team);
    saveState();
    res.status(201).json(serializeTeam(team));
  });

  router.put("/teams/:teamId", protect, (req, res) => {
    const team = state.teams.find((item) => item._id === req.params.teamId && item.user === req.user._id);
    if (!team) return res.status(404).json({ message: "Team not found." });

    const { name, playerIds, captainId, viceCaptainId } = req.body;
    const players = state.players.filter((player) => playerIds?.includes(player._id));
    const error = validateSquad(players, captainId, viceCaptainId);
    if (error) return res.status(400).json({ message: error });

    team.name = name?.trim() || team.name;
    team.playerIds = playerIds;
    team.captainId = captainId;
    team.viceCaptainId = viceCaptainId;
    saveState();
    res.json(serializeTeam(team));
  });

  router.delete("/teams/:teamId", protect, (req, res) => {
    const index = state.teams.findIndex((item) => item._id === req.params.teamId && item.user === req.user._id);
    if (index === -1) return res.status(404).json({ message: "Team not found." });

    state.teams.splice(index, 1);
    saveState();
    res.json({ message: "Team deleted." });
  });

  router.get("/contests", (req, res) => res.json(state.contests));

  router.post("/contests/:contestId/join", protect, (req, res) => {
    const contest = state.contests.find((item) => item._id === req.params.contestId);
    if (!contest) return res.status(404).json({ message: "Contest not found." });

    const team = state.teams.find((item) => item._id === req.body.teamId && item.user === req.user._id);
    if (!team) return res.status(404).json({ message: "Team not found." });
    if (contest.joinedUsers.length >= contest.maxSpots) return res.status(400).json({ message: "Contest is full." });

    if (!contest.joinedUsers.includes(req.user._id)) contest.joinedUsers.push(req.user._id);
    if (!team.contests.some((item) => item._id === contest._id)) team.contests.push(contest);
    saveState();
    res.json({ message: "Contest joined successfully." });
  });

  router.get("/contests/leaderboard", (req, res) => {
    const rows = state.teams
      .map((team) => ({
        id: team._id,
        teamName: team.name,
        owner: state.users.find((user) => user._id === team.user)?.name || "User",
        contests: team.contests.length,
        points: Number(teamPoints(team).toFixed(1))
      }))
      .sort((a, b) => b.points - a.points);

    res.json(rows);
  });

  return router;
}

export function startDemoScoreSimulator(io) {
  const interval = setInterval(() => {
    for (let index = 0; index < 3; index += 1) {
      const player = state.players[Math.floor(Math.random() * state.players.length)];
      player.stats.runs += Math.floor(Math.random() * 7);
      if (Math.random() > 0.88) player.stats.wickets += 1;
      if (Math.random() > 0.92) player.stats.catches += 1;
    }

    io.emit("score:update", state.players);
    saveState();
  }, 8000);

  return () => clearInterval(interval);
}
