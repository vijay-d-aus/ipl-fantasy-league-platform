import mongoose from "mongoose";

const fantasyTeamSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    players: [{ type: mongoose.Schema.Types.ObjectId, ref: "Player", required: true }],
    captain: { type: mongoose.Schema.Types.ObjectId, ref: "Player", required: true },
    viceCaptain: { type: mongoose.Schema.Types.ObjectId, ref: "Player", required: true },
    contests: [{ type: mongoose.Schema.Types.ObjectId, ref: "Contest" }]
  },
  { timestamps: true }
);

export default mongoose.model("FantasyTeam", fantasyTeamSchema);
