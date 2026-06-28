import mongoose from "mongoose";

const contestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    entryFee: { type: Number, default: 0 },
    prizePool: { type: Number, required: true },
    maxSpots: { type: Number, required: true },
    joinedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
  },
  { timestamps: true }
);

export default mongoose.model("Contest", contestSchema);
