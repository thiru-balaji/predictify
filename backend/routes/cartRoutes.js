import { Router } from "express";

import { getCart, updateCart } from "../controllers/cartController.js";

const router = Router();

router.post("/cart", updateCart);
router.get("/cart", getCart);

export default router;
