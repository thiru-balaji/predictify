import { Router } from "express";

import { trackBehavior } from "../controllers/trackingController.js";

const router = Router();

router.post("/track", trackBehavior);

export default router;
