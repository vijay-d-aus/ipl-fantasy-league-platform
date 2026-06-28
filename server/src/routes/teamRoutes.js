import express from "express";
import { createTeam, myTeams } from "../controllers/teamController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, myTeams);
router.post("/", protect, createTeam);

export default router;
