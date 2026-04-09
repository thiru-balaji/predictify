import { recommendationAgent } from "../agent/recommendationAgent.js";
import { buildGlobalInsights } from "../services/catalogInsights.js";
import { extractIntentFromQuery, getAssistantResponse } from "../services/llmService.js";
import { readProducts, readUsers, writeUsers } from "../utils/fileDb.js";

function extractBudgetFromText(query) {
  const text = String(query ?? "").toLowerCase();
  const underMatch = text.match(/under\s+₹?\s*([0-9,]+)/i);
  const betweenMatch = text.match(/between\s+₹?\s*([0-9,]+)\s+and\s+₹?\s*([0-9,]+)/i);

  if (betweenMatch) {
    return {
      min: Number(betweenMatch[1].replaceAll(",", "")),
      max: Number(betweenMatch[2].replaceAll(",", ""))
    };
  }

  if (underMatch) {
    return {
      min: 0,
      max: Number(underMatch[1].replaceAll(",", ""))
    };
  }

  return null;
}

function fallbackIntent(query) {
  const lowered = String(query ?? "").toLowerCase();
  const budget = extractBudgetFromText(query);
  const keywords = lowered
    .split(/[^a-z0-9]+/g)
    .map((token) => token.trim())
    .filter(Boolean)
    .slice(0, 8);

  const categories = [
    "gaming",
    "beauty",
    "fragrances",
    "smartphones",
    "laptops",
    "womens-dresses",
    "mens-shirts"
  ];
  const category = categories.find((entry) => lowered.includes(entry.replace("-", " "))) ?? null;

  return {
    summary: `Searching for ${query}`,
    category,
    minBudget: budget?.min ?? null,
    maxBudget: budget?.max ?? null,
    keywords,
    preferences: keywords
  };
}

export async function aiSearch(req, res) {
  const { query = "", minBudget, maxBudget } = req.body ?? {};
  const normalizedQuery = String(query).trim();

  if (!normalizedQuery) {
    return res.status(400).json({ message: "Query is required." });
  }

  const [products, users] = await Promise.all([readProducts(), readUsers()]);
  const userId = req.headers["x-user-id"];
  const user = users.find((entry) => String(entry.id) === String(userId)) ?? null;
  const insights = buildGlobalInsights(users, products);

  if (user) {
    user.behavior.events.push({
      action: "search",
      query: normalizedQuery,
      timestamp: new Date().toISOString()
    });
    await writeUsers(users);
  }

  let intent = null;
  try {
    intent = (await extractIntentFromQuery(normalizedQuery)) ?? fallbackIntent(normalizedQuery);
  } catch {
    intent = fallbackIntent(normalizedQuery);
  }

  const budget = {
    min:
      Number(minBudget ?? intent?.minBudget ?? 0) >= 0 ? Number(minBudget ?? intent?.minBudget ?? 0) : 0,
    max: Number(maxBudget ?? intent?.maxBudget ?? 0) > 0 ? Number(maxBudget ?? intent?.maxBudget ?? 0) : 0
  };

  const effectiveBudget = budget.max > 0 ? budget : null;
  const agent = await recommendationAgent(user ?? { cart: [], preferences: {}, behavior: { events: [] } }, products, user?.behavior ?? { events: [] }, {
    searchQuery: normalizedQuery,
    budgetOverride: effectiveBudget,
    insights
  });

  const results = agent.catalog
    .filter((product) => product.searchScore > 0)
    .filter((product) => {
      if (!effectiveBudget) {
        return true;
      }

      return product.price >= effectiveBudget.min && product.price <= effectiveBudget.max;
    })
    .sort((a, b) => b.searchScore - a.searchScore || b.score - a.score)
    .slice(0, 20)
    .map((product) => ({
      ...product,
      agentExplanation: product.reason
    }));

  const resultIds = new Set(results.map((product) => product.id));
  const related = agent.recommendations.filter((product) => !resultIds.has(product.id)).slice(0, 6);

  return res.json({
    query: normalizedQuery,
    intent,
    tokens: agent.searchTokensPrimary,
    results,
    related,
    agentMessage: agent.agentMessage,
    budgetProfile: agent.budgetProfile,
    userTag: agent.userTag,
    recentSearches: agent.recentSearches
  });
}

export async function aiChat(req, res) {
  const { query = "" } = req.body ?? {};
  const normalizedQuery = String(query).trim();

  if (!normalizedQuery) {
    return res.status(400).json({ message: "Query is required." });
  }

  const [products, users, user] = await Promise.all([
    readProducts(),
    readUsers(),
    Promise.resolve(req.headers["x-user-id"])
  ]);
  const resolvedUser = users.find((entry) => String(entry.id) === String(user)) ?? null;
  const insights = buildGlobalInsights(users, products);
  const agent = await recommendationAgent(resolvedUser ?? { cart: [], preferences: {}, behavior: { events: [] } }, products, resolvedUser?.behavior ?? { events: [] }, {
    searchQuery: normalizedQuery,
    insights
  });

  let response = null;
  try {
    response = await getAssistantResponse({
      query: normalizedQuery,
      userContext: {
        userTag: agent.userTag?.label,
        recentSearches: agent.recentSearches,
        cart: resolvedUser?.cart ?? []
      },
      products: agent.catalog.slice(0, 12)
    });
  } catch {
    response = null;
  }

  const rankedIds = response?.recommendedProductIds ?? [];
  const productMap = new Map(agent.catalog.map((product) => [product.id, product]));
  const recommendedProducts = rankedIds.length
    ? rankedIds.map((id) => productMap.get(String(id))).filter(Boolean).slice(0, 4)
    : agent.recommendations.slice(0, 4);

  return res.json({
    message:
      response?.message ??
      `I found ${recommendedProducts.length} strong picks for "${normalizedQuery}" based on your search, budget fit, and recent behavior.`,
    recommendedProducts
  });
}
