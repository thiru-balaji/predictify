import { recommendationAgent } from "../agent/recommendationAgent.js";
import { buildGlobalInsights } from "../services/catalogInsights.js";
import { getUserFromHeader, readProducts, readUsers } from "../utils/fileDb.js";

export async function getRecommendations(req, res) {
  const user = await getUserFromHeader(req);

  if (!user) {
    return res.status(401).json({ message: "Login required for personalized recommendations." });
  }

  const [products, users] = await Promise.all([readProducts(), readUsers()]);
  const insights = buildGlobalInsights(users, products);
  const result = await recommendationAgent(user, products, user.behavior, { insights });

  return res.json({
    recommendations: result.recommendations,
    agentMessage: result.agentMessage,
    budgetProfile: result.budgetProfile,
    affinityProfile: result.affinityProfile,
    userTag: result.userTag,
    recentSearches: result.recentSearches
  });
}
