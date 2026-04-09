import { Router } from "express";

import { createCheckoutSession } from "../controllers/stripeController.js";

const router = Router();

router.post("/stripe/create-checkout-session", createCheckoutSession);

export default router;

