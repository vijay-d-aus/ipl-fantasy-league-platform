import "dotenv/config";
import http from "http";
import cors from "cors";
import express from "express";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import contestRoutes from "./routes/contestRoutes.js";
import playerRoutes from "./routes/playerRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import { createDemoRouter, startDemoScoreSimulator } from "./routes/demoRoutes.js";
import { startLiveScoreSimulator } from "./services/liveScoreSimulator.js";

const app = express();
const server = http.createServer(app);
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const io = new Server(server, {
  cors: { origin: clientUrl, methods: ["GET", "POST"] }
});

app.use(cors({ origin: clientUrl }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

const port = process.env.PORT || 5001;

function startServer(mode, scoreSimulator) {
  app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ message: "Something went wrong." });
  });

  io.on("connection", (socket) => {
    socket.emit("connected", { message: `Live scoring connected in ${mode} mode` });
  });
  const stopScoring = scoreSimulator(io);
  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use. Another backend server is already running.`);
      console.error("Stop the existing process or use the app that is already running.");
      process.exit(1);
    }

    throw error;
  });
  server.listen(port, () => console.log(`Server running on port ${port} (${mode} mode)`));

  function shutdown(signal) {
    if (typeof stopScoring === "function") stopScoring();
    io.close();
    server.close(() => {
      if (signal === "SIGUSR2") {
        process.kill(process.pid, "SIGUSR2");
      } else {
        process.exit(0);
      }
    });
  }

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGUSR2", () => shutdown("SIGUSR2"));
}

if (!process.env.MONGO_URI) {
  console.warn("MONGO_URI not set, starting demo persistent API.");
  app.use("/api", createDemoRouter());
  startServer("demo", startDemoScoreSimulator);
} else {
  connectDB()
    .then(() => {
    app.use("/api/auth", authRoutes);
    app.use("/api/players", playerRoutes);
    app.use("/api/teams", teamRoutes);
    app.use("/api/contests", contestRoutes);
    startServer("mongodb", startLiveScoreSimulator);
    })
    .catch((error) => {
    console.warn("MongoDB unavailable, starting demo in-memory API instead.");
    console.warn(error.message);
    app.use("/api", createDemoRouter());
    startServer("demo", startDemoScoreSimulator);
    });
}
