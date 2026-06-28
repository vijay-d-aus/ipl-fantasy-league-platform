import express from "express";
import { listPlayers } from "../controllers/playerController.js";

const router = express.Router();

router.get("/", listPlayers);

export default router;
