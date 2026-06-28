import Player from "../models/Player.js";

export function startLiveScoreSimulator(io) {
  const interval = setInterval(async () => {
    const players = await Player.aggregate([{ $sample: { size: 3 } }]);

    await Promise.all(
      players.map((player) =>
        Player.updateOne(
          { _id: player._id },
          {
            $inc: {
              "stats.runs": Math.floor(Math.random() * 7),
              "stats.wickets": Math.random() > 0.88 ? 1 : 0,
              "stats.catches": Math.random() > 0.92 ? 1 : 0
            }
          }
        )
      )
    );

    const updatedPlayers = await Player.find().sort({ team: 1, role: 1 });
    io.emit("score:update", updatedPlayers);
  }, 8000);

  return () => clearInterval(interval);
}
