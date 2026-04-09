import { recommendationAgent } from "../agent/recommendationAgent.js";
import { buildGlobalInsights, buildPeopleAlsoBuy } from "../services/catalogInsights.js";
import { readProducts, readUsers, writeUsers } from "../utils/fileDb.js";

export async function trackBehavior(req, res) {
  const userId = req.headers["x-user-id"];
  const { productId, action = "click" } = req.body;

  if (!userId) {
    return res.status(401).json({ message: "Missing user context." });
  }

  if (!productId) {
    return res.status(400).json({ message: "productId is required." });
  }

  const users = await readUsers();
  const products = await readProducts();
  const user = users.find((entry) => String(entry.id) === String(userId));
  const product = products.find((entry) => String(entry.id) === String(productId));

  if (!user || !product) {
    return res.status(404).json({ message: "User or product not found." });
  }

  user.behavior.events.push({
    productId: product.id,
    category: product.category,
    action,
    timestamp: new Date().toISOString()
  });

  await writeUsers(users);

  const insights = buildGlobalInsights(users, products);
  const result = await recommendationAgent(user, products, user.behavior, { insights });
  const trackedProduct = result.catalog.find((entry) => entry.id === product.id);

  return res.json({
    message: "Behavior tracked.",
    behavior: user.behavior,
    recommendations: result.recommendations,
    agentMessage: result.agentMessage,
    peopleAlsoBuy: trackedProduct ? buildPeopleAlsoBuy(trackedProduct, result.catalog) : []
  });
}
