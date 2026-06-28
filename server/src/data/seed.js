import "dotenv/config";
import { connectDB } from "../config/db.js";
import Contest from "../models/Contest.js";
import Player from "../models/Player.js";
import { contests, players } from "./sampleData.js";

async function seed() {
  await connectDB();

  const playerCount = await Player.countDocuments();
  if (!playerCount) {
    await Player.insertMany(
      players.map(([name, team, role, credit], index) => ({
        name,
        team,
        role,
        credit,
        image: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0f172a&color=fff`,
        stats: {
          runs: (index * 7) % 56,
          wickets: index % 4,
          catches: index % 3,
          strikeRateBonus: index % 5 === 0 ? 6 : 0,
          economyBonus: index % 6 === 0 ? 4 : 0
        }
      }))
    );
  }

  const contestCount = await Contest.countDocuments();
  if (!contestCount) {
    await Contest.insertMany(contests);
  }

  console.log("Seed data ready");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
