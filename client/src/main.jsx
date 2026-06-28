import React from "react";
import ReactDOM from "react-dom/client";
import { io } from "socket.io-client";
import { Activity, CheckCircle2, Clock, Edit3, Home, LogOut, Medal, PlayCircle, ShieldCheck, Sparkles, Trash2, Trophy, Users, WalletCards, Zap } from "lucide-react";
import { api, API_URL, clearToken, getToken, setToken } from "./lib/api";
import { IPL_2026_MATCHES, teamNames } from "./lib/schedule";
import "./styles/app.css";

const socketUrl = API_URL.replace("/api", "");
const roleRules = {
  WK: [1, 4],
  BAT: [3, 6],
  AR: [1, 4],
  BOWL: [3, 6]
};

function fantasyPoints(player) {
  return (
    player.stats.runs +
    player.stats.wickets * 25 +
    player.stats.catches * 8 +
    player.stats.strikeRateBonus +
    player.stats.economyBonus
  );
}

function useAsyncData(load) {
  const [state, setState] = React.useState({ loading: true, error: "", data: null });

  const refresh = React.useCallback(async () => {
    try {
      setState((current) => ({ ...current, loading: current.data === null, error: "" }));
      const data = await load();
      setState({ loading: false, error: "", data });
    } catch (error) {
      setState((current) => ({ loading: false, error: error.message, data: current.data }));
    }
  }, [load]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...state, refresh };
}

function AuthPanel({ onAuthed }) {
  const [mode, setMode] = React.useState("login");
  const [form, setForm] = React.useState({ name: "", email: "demo@ipl.com", password: "password123" });
  const [error, setError] = React.useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const payload = mode === "register" ? form : { email: form.email, password: form.password };
      const data = await api(`/auth/${mode}`, { method: "POST", body: JSON.stringify(payload) });
      setToken(data.token);
      onAuthed(data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="auth-shell">
      <div className="auth-copy">
        <p className="eyebrow">Fantasy Cricket</p>
        <h1>IPL Fantasy League</h1>
        <p>Build your XI, choose captain multipliers, join contests, and climb the leaderboard as live match events change the table.</p>
      </div>
      <form className="panel auth-panel" onSubmit={submit}>
        <div className="segmented">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
          <button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button>
        </div>
        {mode === "register" && (
          <label>
            Name
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
        )}
        <label>
          Email
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="primary" type="submit">{mode === "login" ? "Login" : "Create account"}</button>
      </form>
    </section>
  );
}

function PlayerCard({ player, selected, onToggle, captain, viceCaptain, onCaptain, onViceCaptain }) {
  return (
    <article className={`player-card ${selected ? "selected" : ""}`}>
      <img src={player.image} alt="" />
      <div>
        <strong>{player.name}</strong>
        <span>{player.team} · {player.role} · {player.credit} cr</span>
        <small>{fantasyPoints(player)} pts · {player.nationality} · {player.battingStyle} · {player.bowlingStyle}</small>
      </div>
      <div className="player-actions">
        <button type="button" onClick={() => onToggle(player)}>{selected ? "Remove" : "Pick"}</button>
        <button type="button" disabled={!selected} className={captain ? "pill-active" : ""} onClick={() => onCaptain(player._id)}>C</button>
        <button type="button" disabled={!selected} className={viceCaptain ? "pill-active" : ""} onClick={() => onViceCaptain(player._id)}>VC</button>
      </div>
    </article>
  );
}

function SquadBuilder({ players, onCreated, editingTeam = null, onCancelEdit }) {
  const [selectedIds, setSelectedIds] = React.useState([]);
  const [captain, setCaptain] = React.useState("");
  const [viceCaptain, setViceCaptain] = React.useState("");
  const [name, setName] = React.useState("My Playing XI");
  const [message, setMessage] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [teamFilter, setTeamFilter] = React.useState("ALL");
  const [roleFilter, setRoleFilter] = React.useState("WK");

  React.useEffect(() => {
    if (!editingTeam) return;
    setName(editingTeam.name);
    setSelectedIds(editingTeam.players.map((player) => player._id));
    setCaptain(editingTeam.captain?._id || "");
    setViceCaptain(editingTeam.viceCaptain?._id || "");
  }, [editingTeam]);

  const selected = React.useMemo(
    () => selectedIds.map((id) => players.find((player) => player._id === id)).filter(Boolean),
    [players, selectedIds]
  );
  const credits = selected.reduce((sum, player) => sum + player.credit, 0);
  const roleCounts = selected.reduce((counts, player) => ({ ...counts, [player.role]: (counts[player.role] || 0) + 1 }), {});
  const teamCounts = selected.reduce((counts, player) => ({ ...counts, [player.team]: (counts[player.team] || 0) + 1 }), {});
  const selectedPoints = selected.reduce((sum, player) => {
    let points = fantasyPoints(player);
    if (player._id === captain) points *= 2;
    if (player._id === viceCaptain) points *= 1.5;
    return sum + points;
  }, 0);
  const teams = React.useMemo(() => ["ALL", ...Array.from(new Set(players.map((player) => player.team))).sort()], [players]);
  const filteredPlayers = React.useMemo(
    () =>
      players.filter((player) => {
        const matchesSearch = player.name.toLowerCase().includes(search.trim().toLowerCase());
        const matchesTeam = teamFilter === "ALL" || player.team === teamFilter;
        const matchesRole = roleFilter === "ALL" || player.role === roleFilter;
        return matchesSearch && matchesTeam && matchesRole;
      }),
    [players, roleFilter, search, teamFilter]
  );

  function toggle(player) {
    setMessage("");
    const exists = selected.some((item) => item._id === player._id);
    if (exists) {
      setSelectedIds(selectedIds.filter((id) => id !== player._id));
      if (captain === player._id) setCaptain("");
      if (viceCaptain === player._id) setViceCaptain("");
      return;
    }
    if (selected.length >= 11) return setMessage("You can pick only 11 players.");
    if (credits + player.credit > 100) return setMessage("Budget limit is 100 credits.");
    if ((teamCounts[player.team] || 0) >= 7) return setMessage("Maximum 7 players allowed from one IPL team.");
    setSelectedIds([...selectedIds, player._id]);
  }

  function autoPick() {
    const picked = [];
    const addRole = (role, count) => {
      players
        .filter((player) => player.role === role && !picked.some((item) => item._id === player._id))
        .sort((a, b) => fantasyPoints(b) - fantasyPoints(a))
        .some((player) => {
          const creditsNow = picked.reduce((sum, item) => sum + item.credit, 0);
          const teamNow = picked.filter((item) => item.team === player.team).length;
          if (creditsNow + player.credit <= 100 && teamNow < 7) picked.push(player);
          return picked.filter((item) => item.role === role).length >= count;
        });
    };

    addRole("WK", 1);
    addRole("BAT", 4);
    addRole("AR", 3);
    addRole("BOWL", 3);
    setSelectedIds(picked.slice(0, 11).map((player) => player._id));
    setCaptain(picked[0]?._id || "");
    setViceCaptain(picked[1]?._id || "");
    setMessage("Auto picked a valid XI.");
  }

  const canSave =
    selected.length === 11 &&
    credits <= 100 &&
    captain &&
    viceCaptain &&
    captain !== viceCaptain &&
    Object.entries(roleRules).every(([role, [min, max]]) => {
      const count = roleCounts[role] || 0;
      return count >= min && count <= max;
    }) &&
    Object.values(teamCounts).every((count) => count <= 7);

  async function saveTeam() {
    setMessage("");
    try {
      await api(editingTeam ? `/teams/${editingTeam._id}` : "/teams", {
        method: editingTeam ? "PUT" : "POST",
        body: JSON.stringify({ name, playerIds: selected.map((player) => player._id), captainId: captain, viceCaptainId: viceCaptain })
      });
      setMessage(editingTeam ? "Team updated successfully." : "Team saved successfully.");
      onCreated();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="builder-grid">
      <div className="panel squad-panel">
        <div className="section-title">
          <div>
            <p className="eyebrow">Squad Builder</p>
            <h2>{editingTeam ? "Edit team" : "Create your team"}</h2>
          </div>
          <button className="primary" disabled={!canSave} onClick={saveTeam}>Save XI</button>
        </div>
        <div className="builder-tools">
          <button type="button" onClick={autoPick}><Sparkles size={16} /> Auto Pick</button>
          {editingTeam && <button type="button" onClick={onCancelEdit}>Cancel Edit</button>}
        </div>
        <input className="team-name" value={name} onChange={(event) => setName(event.target.value)} />
        <div className="squad-stats">
          <span><Users size={16} /> {selected.length}/11</span>
          <span><WalletCards size={16} /> {credits}/100 cr</span>
          <span>{Math.round(selectedPoints)} pts</span>
        </div>
        <div className="rule-list">
          {Object.entries(roleRules).map(([role, [min, max]]) => {
            const count = roleCounts[role] || 0;
            const valid = count >= min && count <= max;
            return <span className={valid ? "valid" : ""} key={role}>{role} {count}/{min}-{max}</span>;
          })}
          <span className={captain && viceCaptain && captain !== viceCaptain ? "valid" : ""}>C/VC selected</span>
          <span className={Object.values(teamCounts).every((count) => count <= 7) ? "valid" : ""}>Max 7/team</span>
        </div>
        <div className="selected-xi">
          {selected.length ? selected.map((player) => (
            <button type="button" key={player._id} onClick={() => toggle(player)}>
              <span>{player.name}</span>
              <b>{player._id === captain ? "C 2x" : player._id === viceCaptain ? "VC 1.5x" : player.role}</b>
            </button>
          )) : <p>Select players to build your XI</p>}
        </div>
        {message && <p className={message.includes("success") ? "success" : "error"}>{message}</p>}
      </div>
      <div className="player-browser">
        <div className="panel filters-panel">
          <input placeholder="Search players" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select value={teamFilter} onChange={(event) => setTeamFilter(event.target.value)}>
            {teams.map((team) => <option key={team} value={team}>{team === "ALL" ? "All teams" : team}</option>)}
          </select>
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="ALL">All roles</option>
            <option value="WK">Wicketkeepers</option>
            <option value="BAT">Batters</option>
            <option value="AR">All-rounders</option>
            <option value="BOWL">Bowlers</option>
          </select>
          <span>{filteredPlayers.length} of {players.length}</span>
        </div>
        <div className="role-tabs">
          {["WK", "BAT", "AR", "BOWL", "ALL"].map((role) => (
            <button type="button" className={roleFilter === role ? "active" : ""} key={role} onClick={() => setRoleFilter(role)}>
              {role}
            </button>
          ))}
        </div>
      <div className="players-list">
        {filteredPlayers.map((player) => (
          <PlayerCard
            key={player._id}
            player={player}
            selected={selected.some((item) => item._id === player._id)}
            captain={captain === player._id}
            viceCaptain={viceCaptain === player._id}
            onToggle={toggle}
            onCaptain={setCaptain}
            onViceCaptain={setViceCaptain}
          />
        ))}
      </div>
      </div>
    </section>
  );
}

function Contests({ contests, teams, refresh }) {
  const [teamId, setTeamId] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const categories = ["All", ...Array.from(new Set(contests.map((contest) => contest.category || "Classic")))];
  const visibleContests = category === "All" ? contests : contests.filter((contest) => (contest.category || "Classic") === category);

  async function join(contestId) {
    setMessage("");
    try {
      await api(`/contests/${contestId}/join`, { method: "POST", body: JSON.stringify({ teamId }) });
      setMessage("Contest joined.");
      refresh();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="panel">
      <div className="section-title">
        <div>
          <p className="eyebrow">Contests</p>
          <h2>Join a league</h2>
        </div>
        <select value={teamId} onChange={(event) => setTeamId(event.target.value)}>
          <option value="">Choose team</option>
          {teams.map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}
        </select>
      </div>
      <div className="role-tabs contest-tabs">
        {categories.map((item) => (
          <button type="button" className={category === item ? "active" : ""} key={item} onClick={() => setCategory(item)}>{item}</button>
        ))}
      </div>
      {message && <p className={message.includes("joined") ? "success" : "error"}>{message}</p>}
      <div className="contest-grid">
        {visibleContests.map((contest) => {
          const joined = contest.joinedUsers?.length > 0;
          return (
          <article className="contest-card" key={contest._id}>
            <Trophy size={22} />
            <span className="contest-type">{contest.category || "Classic"}</span>
            <h3>{contest.title}</h3>
            <p>Prize Pool ₹{contest.prizePool.toLocaleString("en-IN")}</p>
            <span>Entry ₹{contest.entryFee} · {contest.joinedUsers.length}/{contest.maxSpots}</span>
            <button disabled={!teamId || joined} onClick={() => join(contest._id)}>{joined ? "Joined" : "Join"}</button>
          </article>
          );
        })}
      </div>
    </section>
  );
}

function MyTeams({ teams, onEdit, onDeleted }) {
  const [message, setMessage] = React.useState("");

  async function deleteTeam(teamId) {
    setMessage("");
    try {
      await api(`/teams/${teamId}`, { method: "DELETE" });
      setMessage("Team deleted.");
      onDeleted();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="panel">
      <div className="section-title">
        <div>
          <p className="eyebrow">My Teams</p>
          <h2>Saved squads</h2>
        </div>
        <Users size={22} />
      </div>
      {message && <p className={message.includes("deleted") ? "success" : "error"}>{message}</p>}
      <div className="team-card-grid">
        {teams.length ? teams.map((team) => (
          <article className="team-card" key={team._id}>
            <div>
              <strong>{team.name}</strong>
              <span>{team.players.length} players · {team.totalPoints} pts</span>
            </div>
            <div className="team-captains">
              <span>C: {team.captain?.name || "-"}</span>
              <span>VC: {team.viceCaptain?.name || "-"}</span>
            </div>
            <div className="mini-player-list">
              {team.players.slice(0, 6).map((player) => <span key={player._id}>{player.team}</span>)}
            </div>
            <div className="team-actions">
              <button type="button" onClick={() => onEdit(team)}><Edit3 size={16} /> Edit</button>
              <button type="button" onClick={() => deleteTeam(team._id)}><Trash2 size={16} /> Delete</button>
            </div>
          </article>
        )) : <p className="empty-state">No saved teams yet.</p>}
      </div>
    </section>
  );
}

function Leaderboard({ rows }) {
  return (
    <section className="panel">
      <div className="section-title">
        <div>
          <p className="eyebrow">Leaderboard</p>
          <h2>Live standings</h2>
        </div>
        <Zap size={22} />
      </div>
      <div className="table">
        {rows.map((row, index) => (
          <div className="table-row" key={row.id}>
            <span>#{index + 1}</span>
            <strong>{row.teamName}</strong>
            <span>{row.owner}</span>
            <b>{row.points}</b>
          </div>
        ))}
      </div>
    </section>
  );
}

function ClassicHome({ topScore, teamCount, playerCount, contestCount, topPlayer, featuredMatch }) {
  const match = featuredMatch || IPL_2026_MATCHES[0];
  return (
    <section className="classic-home">
      <div className="classic-hero">
        <div className="hero-line left"></div>
        <div>
          <p>Welcome to the official-style</p>
          <h2>IPL Season Long 2026</h2>
        </div>
        <div className="hero-line right"></div>
      </div>
      <div className="welcome-card">
        <p>Welcome!</p>
        <div className="welcome-stats">
          <span><Trophy size={22} /> <b>{topScore || "-"}</b><small>Points</small></span>
          <span><Activity size={22} /> <b>Unlimited</b><small>Transfers</small></span>
          <span><Zap size={22} /> <b>5</b><small>Boosters</small></span>
        </div>
      </div>
      <div className="classic-fixture">
        <div>
          <strong>Match {match.number} · {match.stage}</strong>
          <span>{match.venue}</span>
        </div>
        <div className="fixture-teams">
          <b>{match.home}</b>
          <small>vs</small>
          <b>{match.away}</b>
        </div>
      </div>
      <div className="classic-actions">
        <article>
          <span>Create Your Team</span>
          <strong>22h 50m left</strong>
        </article>
        <article>
          <span>Player Pool</span>
          <strong>{playerCount} Players</strong>
        </article>
        <article>
          <span>My Teams</span>
          <strong>{teamCount}</strong>
        </article>
        <article>
          <span>Contests</span>
          <strong>{contestCount}</strong>
        </article>
      </div>
      {topPlayer && (
        <div className="top-performer">
          <img src={topPlayer.image} alt="" />
          <div>
            <span>Top performer</span>
            <strong>{topPlayer.name}</strong>
          </div>
          <b>{fantasyPoints(topPlayer)} pts</b>
        </div>
      )}
    </section>
  );
}

function MatchesPage() {
  const [filter, setFilter] = React.useState("All");
  const filters = ["All", "League", "Playoffs"];
  const matches =
    filter === "All"
      ? IPL_2026_MATCHES
      : IPL_2026_MATCHES.filter((match) => (filter === "Playoffs" ? match.stage !== "League" : match.stage === "League"));

  return (
    <section className="panel matches-page">
      <div className="section-title">
        <div>
          <p className="eyebrow">IPL 2026 Schedule</p>
          <h2>70 league matches + 4 playoffs</h2>
        </div>
        <Clock size={22} />
      </div>
      <div className="role-tabs match-tabs">
        {filters.map((item) => (
          <button type="button" key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>
        ))}
      </div>
      <div className="schedule-list">
        {matches.map((match) => (
          <article className="schedule-card" key={match.id}>
            <div className="match-number">
              <span>{match.stage}</span>
              <strong>#{match.number}</strong>
            </div>
            <div className="schedule-main">
              <div className="fixture-teams compact">
                <b>{match.home}</b>
                <small>vs</small>
                <b>{match.away}</b>
              </div>
              <span>{teamNames[match.home]} vs {teamNames[match.away]}</span>
              <small>{match.venue}</small>
            </div>
            <div className="match-date">
              <strong>{new Date(`${match.date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</strong>
              <span>{match.time}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function PrizeStrip() {
  return (
    <section className="prize-strip">
      <div>
        <p className="eyebrow">Season Prizes</p>
        <h2>Play every matchday, climb the leaderboard</h2>
      </div>
      <div className="prize-grid">
        <span><Medal size={20} /> Rank 1</span>
        <span><Trophy size={20} /> Mega League</span>
        <span><PlayCircle size={20} /> Live points</span>
      </div>
    </section>
  );
}

function App() {
  const [user, setUser] = React.useState(null);
  const [activeNav, setActiveNav] = React.useState("home");
  const [editingTeam, setEditingTeam] = React.useState(null);
  const playersState = useAsyncData(React.useCallback(() => api("/players"), []));
  const teamsState = useAsyncData(React.useCallback(() => (getToken() ? api("/teams") : Promise.resolve([])), [user]));
  const contestsState = useAsyncData(React.useCallback(() => api("/contests"), []));
  const leaderboardState = useAsyncData(React.useCallback(() => api("/contests/leaderboard"), []));

  React.useEffect(() => {
    if (!getToken()) return;
    api("/auth/me").then((data) => setUser(data.user)).catch(clearToken);
  }, []);

  React.useEffect(() => {
    const socket = io(socketUrl);
    socket.on("score:update", () => {
      playersState.refresh();
      leaderboardState.refresh();
      teamsState.refresh();
    });
    return () => socket.disconnect();
  }, [leaderboardState.refresh, playersState.refresh, teamsState.refresh]);

  const topPlayer = React.useMemo(
    () => [...(playersState.data || [])].sort((a, b) => fantasyPoints(b) - fantasyPoints(a))[0],
    [playersState.data]
  );

  function goTo(section) {
    setActiveNav(section);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!user) return <AuthPanel onAuthed={setUser} />;
  if (playersState.loading || contestsState.loading || teamsState.loading || leaderboardState.loading) {
    return <main className="loading">Loading match center...</main>;
  }

  return (
    <main>
      <header className="topbar">
        <div>
          <p className="eyebrow">Match Center</p>
          <h1>IPL Fantasy League</h1>
        </div>
        <div className="top-actions">
          <span><ShieldCheck size={16} /> {user.name}</span>
          <button onClick={() => { clearToken(); setUser(null); }}><LogOut size={16} /> Logout</button>
        </div>
      </header>

      <section className="summary-grid">
        <article><strong>{playersState.data.length}</strong><span>Available players</span></article>
        <article><strong>{teamsState.data.length}</strong><span>My teams</span></article>
        <article><strong>{contestsState.data.length}</strong><span>Open contests</span></article>
        <article><strong>{leaderboardState.data[0]?.points || 0}</strong><span>Top score</span></article>
      </section>

      {activeNav === "home" && (
        <>
          <ClassicHome
            topScore={leaderboardState.data[0]?.points}
            teamCount={teamsState.data.length}
            playerCount={playersState.data.length}
            contestCount={contestsState.data.length}
            topPlayer={topPlayer}
            featuredMatch={IPL_2026_MATCHES[0]}
          />
          <PrizeStrip />
        </>
      )}

      {activeNav === "matches" && (
        <section className="view-grid">
          <MatchesPage />
        </section>
      )}

      {activeNav === "fantasy" && (
        <SquadBuilder
          players={playersState.data}
          editingTeam={editingTeam}
          onCancelEdit={() => setEditingTeam(null)}
          onCreated={() => {
            setEditingTeam(null);
            teamsState.refresh();
            leaderboardState.refresh();
          }}
        />
      )}

      {activeNav === "teams" && (
        <MyTeams
          teams={teamsState.data}
          onDeleted={() => {
            teamsState.refresh();
            leaderboardState.refresh();
          }}
          onEdit={(team) => {
            setEditingTeam(team);
            setActiveNav("fantasy");
          }}
        />
      )}

      {activeNav === "more" && (
        <div className="lower-grid">
          <Contests contests={contestsState.data} teams={teamsState.data} refresh={() => { contestsState.refresh(); teamsState.refresh(); }} />
          <Leaderboard rows={leaderboardState.data} />
        </div>
      )}
      <nav className="bottom-nav" aria-label="Primary">
        <button type="button" className={activeNav === "home" ? "active" : ""} onClick={() => goTo("home")}><Home size={18} /> Home</button>
        <button type="button" className={activeNav === "matches" ? "active" : ""} onClick={() => goTo("matches")}><Clock size={18} /> Matches</button>
        <button type="button" className={activeNav === "fantasy" ? "active" : ""} onClick={() => goTo("fantasy")}><Trophy size={18} /> Fantasy</button>
        <button type="button" className={activeNav === "teams" ? "active" : ""} onClick={() => goTo("teams")}><Users size={18} /> Teams</button>
        <button type="button" className={activeNav === "more" ? "active" : ""} onClick={() => goTo("more")}><Medal size={18} /> More</button>
      </nav>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
