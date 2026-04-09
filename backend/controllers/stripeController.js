import Stripe from "stripe";

import { readProducts, readUsers } from "../utils/fileDb.js";

export async function createCheckoutSession(req, res) {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(401).json({ message: "Login required." });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return res.status(501).json({
      message: "Stripe is not configured on this server (missing STRIPE_SECRET_KEY)."
    });
  }

  const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";

  const [users, products] = await Promise.all([readUsers(), readProducts()]);
  const user = users.find((entry) => String(entry.id) === String(userId));

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  if (!user.cart?.length) {
    return res.status(400).json({ message: "Cart is empty." });
  }

  const stripe = new Stripe(secretKey, { apiVersion: "2024-06-20" });

  const lineItems = user.cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      if (!product) {
        return null;
      }

      const unitAmount = Math.max(50, Math.round(Number(product.price) * 100));

      return {
        price_data: {
          currency: "inr",
          product_data: {
            name: product.name
          },
          unit_amount: unitAmount
        },
        quantity: Math.max(1, Number(item.quantity) || 1)
      };
    })
    .filter(Boolean);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    success_url: `${frontendUrl}/checkout?status=success`,
    cancel_url: `${frontendUrl}/checkout?status=cancel`
  });

  return res.json({ url: session.url });
}
