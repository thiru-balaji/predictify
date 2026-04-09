import { Router } from "express";

import { aiChat, aiSearch } from "../controllers/aiController.js";

const router = Router();

router.post("/ai/search", aiSearch);
router.post("/ai/chat", aiChat);

export default router;
