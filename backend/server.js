import cors from "cors";
import "dotenv/config";
import express from "express";

import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import trackingRoutes from "./routes/trackingRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";
import stripeRoutes from "./routes/stripeRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

const app = express();
const PORT = Number(process.env.PORT ?? 5000);
const FRONTEND_ORIGIN = (process.env.FRONTEND_ORIGIN ?? "http://localhost:5173").replace(/\/$/, "");

app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "sns-predictify-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api", productRoutes);
app.use("/api", searchRoutes);
app.use("/api", recommendationRoutes);
app.use("/api", trackingRoutes);
app.use("/api", cartRoutes);
app.use("/api", checkoutRoutes);
app.use("/api", stripeRoutes);
app.use("/api", aiRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    message: "Something went wrong inside the AI shopping agent.",
    error: err.message
  });
});

app.listen(PORT, () => {
  console.log(`SNS Predictify backend running at http://localhost:${PORT}`);
});
