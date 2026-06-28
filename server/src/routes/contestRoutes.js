import express from "express";
import { joinContest, leaderboard, listContests } from "../controllers/contestController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", listContests);
router.post("/:contestId/join", protect, joinContest);
router.get("/leaderboard", leaderboard);

export default router;
