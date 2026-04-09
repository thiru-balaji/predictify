import { recommendationAgent } from "../agent/recommendationAgent.js";
import { buildGlobalInsights } from "../services/catalogInsights.js";
import { getUserFromHeader, readProducts, readUsers } from "../utils/fileDb.js";

export async function getProducts(req, res) {
  const [products, user, users] = await Promise.all([
    readProducts(),
    getUserFromHeader(req),
    readUsers()
  ]);
  const insights = buildGlobalInsights(users, products);

  if (!user) {
    return res.json({
      products: products.map((product) => ({
        ...product,
        price: product.basePrice ?? product.price,
        originalPrice: product.basePrice ?? product.price,
        discountPercent: 0,
        agentExplanation: "Sign in and interact with products to unlock AI explanations.",
        pricingInsight: "Base catalog price.",
        recommended: false,
        reasoning: ["Sign in to unlock explainable recommendations."],
        analytics: {
          viewedLabel: "120 people viewed this",
          ratingLabel: `${Number(product.rating ?? 4.2).toFixed(1)} rating`,
          urgencyLabel: "Popular pick"
        }
      })),
      trending: insights.trendingProducts
    });
  }

  const result = await recommendationAgent(user, products, user.behavior, { insights });

  return res.json({
    products: result.catalog.map((product) => ({
      ...product,
      agentExplanation: product.reason
    })),
    agentMessage: result.agentMessage,
    budgetProfile: result.budgetProfile,
    userTag: result.userTag,
    trending: insights.trendingProducts
  });
}
