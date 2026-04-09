import { Router } from "express";

import { getRecommendations } from "../controllers/recommendationController.js";

const router = Router();

router.get("/recommendations", getRecommendations);

export default router;
