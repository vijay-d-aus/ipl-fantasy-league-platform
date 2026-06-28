export function playerFantasyPoints(player) {
  const stats = player.stats || {};
  return (
    (stats.runs || 0) +
    (stats.wickets || 0) * 25 +
    (stats.catches || 0) * 8 +
    (stats.strikeRateBonus || 0) +
    (stats.economyBonus || 0)
  );
}

export function teamFantasyPoints(team) {
  return team.players.reduce((total, player) => {
    let points = playerFantasyPoints(player);
    const playerId = String(player._id);
    if (playerId === String(team.captain?._id || team.captain)) points *= 2;
    if (playerId === String(team.viceCaptain?._id || team.viceCaptain)) points *= 1.5;
    return total + points;
  }, 0);
}

export function validateSquad(players, captainId, viceCaptainId) {
  if (players.length !== 11) {
    return "A fantasy team must contain exactly 11 players.";
  }

  const uniquePlayers = new Set(players.map((player) => String(player._id)));
  if (uniquePlayers.size !== 11) {
    return "A fantasy team cannot contain duplicate players.";
  }

  const totalCredits = players.reduce((sum, player) => sum + player.credit, 0);
  if (totalCredits > 100) {
    return `Team credits cannot exceed 100. Current total is ${totalCredits}.`;
  }

  const roleCounts = players.reduce((counts, player) => {
    counts[player.role] = (counts[player.role] || 0) + 1;
    return counts;
  }, {});

  const roleRules = {
    WK: [1, 4],
    BAT: [3, 6],
    AR: [1, 4],
    BOWL: [3, 6]
  };

  for (const [role, [min, max]] of Object.entries(roleRules)) {
    const count = roleCounts[role] || 0;
    if (count < min || count > max) {
      return `${role} count must be between ${min} and ${max}.`;
    }
  }

  const teamCounts = players.reduce((counts, player) => {
    counts[player.team] = (counts[player.team] || 0) + 1;
    return counts;
  }, {});

  if (Object.values(teamCounts).some((count) => count > 7)) {
    return "Pick no more than 7 players from one IPL team.";
  }

  if (String(captainId) === String(viceCaptainId)) {
    return "Captain and vice-captain must be different players.";
  }

  if (!uniquePlayers.has(String(captainId)) || !uniquePlayers.has(String(viceCaptainId))) {
    return "Captain and vice-captain must be part of the selected squad.";
  }

  return null;
}
