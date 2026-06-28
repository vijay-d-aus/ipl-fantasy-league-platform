const groups = {
  A: ["CSK", "KKR", "RR", "RCB", "PBKS"],
  B: ["MI", "SRH", "GT", "DC", "LSG"]
};

const teamNames = {
  CSK: "Chennai Super Kings",
  DC: "Delhi Capitals",
  GT: "Gujarat Titans",
  KKR: "Kolkata Knight Riders",
  LSG: "Lucknow Super Giants",
  MI: "Mumbai Indians",
  PBKS: "Punjab Kings",
  RR: "Rajasthan Royals",
  RCB: "Royal Challengers Bengaluru",
  SRH: "Sunrisers Hyderabad"
};

const homeVenues = {
  CSK: "M. A. Chidambaram Stadium, Chennai",
  DC: "Arun Jaitley Stadium, Delhi",
  GT: "Narendra Modi Stadium, Ahmedabad",
  KKR: "Eden Gardens, Kolkata",
  LSG: "Ekana Cricket Stadium, Lucknow",
  MI: "Wankhede Stadium, Mumbai",
  PBKS: "Maharaja Yadavindra Singh Stadium, Mullanpur",
  RR: "Sawai Mansingh Stadium, Jaipur",
  RCB: "M. Chinnaswamy Stadium, Bengaluru",
  SRH: "Rajiv Gandhi International Stadium, Hyderabad"
};

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function leagueDates() {
  const dates = [];
  let day = new Date("2026-03-28T00:00:00+05:30");
  while (dates.length < 70) {
    dates.push({ date: formatDate(day), time: "19:30" });
    if ([0, 6].includes(day.getDay()) && dates.length < 70) {
      dates.push({ date: formatDate(day), time: "15:30" });
    }
    day = addDays(day, 1);
  }
  return dates;
}

function sameGroupFixtures(groupTeams) {
  const matches = [];
  for (let i = 0; i < groupTeams.length; i += 1) {
    for (let j = i + 1; j < groupTeams.length; j += 1) {
      matches.push([groupTeams[i], groupTeams[j]]);
    }
  }
  return matches;
}

function crossGroupFixtures() {
  return groups.A.flatMap((home) => groups.B.flatMap((away) => [[home, away], [away, home]]));
}

function makeLeagueMatches() {
  const opener = ["RCB", "SRH"];
  const pairings = [
    opener,
    ...crossGroupFixtures().filter(([home, away]) => !(home === opener[0] && away === opener[1])),
    ...sameGroupFixtures(groups.A),
    ...sameGroupFixtures(groups.B)
  ];
  const dates = leagueDates();

  return pairings.slice(0, 70).map(([home, away], index) => ({
    id: `match-${index + 1}`,
    number: index + 1,
    stage: "League",
    date: dates[index].date,
    time: dates[index].time,
    home,
    away,
    venue: homeVenues[home],
    status: index < 70 ? "Completed" : "Scheduled"
  }));
}

const playoffMatches = [
  {
    id: "qualifier-1",
    number: 71,
    stage: "Qualifier 1",
    date: "2026-05-26",
    time: "19:30",
    home: "RCB",
    away: "GT",
    venue: "HPCA Cricket Stadium, Dharamshala",
    status: "Completed"
  },
  {
    id: "eliminator",
    number: 72,
    stage: "Eliminator",
    date: "2026-05-27",
    time: "19:30",
    home: "SRH",
    away: "RR",
    venue: "Maharaja Yadavindra Singh Stadium, Mullanpur",
    status: "Completed"
  },
  {
    id: "qualifier-2",
    number: 73,
    stage: "Qualifier 2",
    date: "2026-05-29",
    time: "19:30",
    home: "GT",
    away: "RR",
    venue: "Maharaja Yadavindra Singh Stadium, Mullanpur",
    status: "Completed"
  },
  {
    id: "final",
    number: 74,
    stage: "Final",
    date: "2026-05-31",
    time: "19:30",
    home: "RCB",
    away: "GT",
    venue: "Narendra Modi Stadium, Ahmedabad",
    status: "Completed"
  }
];

export const IPL_2026_MATCHES = [...makeLeagueMatches(), ...playoffMatches];
export { teamNames };
