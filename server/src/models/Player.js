import mongoose from "mongoose";

const playerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    team: { type: String, required: true },
    role: { type: String, enum: ["BAT", "BOWL", "AR", "WK"], required: true },
    credit: { type: Number, required: true },
    image: { type: String, default: "" },
    stats: {
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      catches: { type: Number, default: 0 },
      strikeRateBonus: { type: Number, default: 0 },
      economyBonus: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

export default mongoose.model("Player", playerSchema);
