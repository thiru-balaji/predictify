import { recommendationAgent } from "../agent/recommendationAgent.js";
import { buildGlobalInsights } from "../services/catalogInsights.js";
import { readProducts, readUsers, writeUsers } from "../utils/fileDb.js";

function normalizeQuery(query) {
  return String(query ?? "").trim();
}

function parseBudget(req) {
  const min = Number(req.query.min ?? req.query.budgetMin ?? 0);
  const max = Number(req.query.max ?? req.query.budgetMax ?? 0);

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return null;
  }

  if (min < 0 || max <= 0 || min > max) {
    return null;
  }

  return { min, max };
}

export async function searchProducts(req, res) {
  const query = normalizeQuery(req.query.q);
  const budget = parseBudget(req);
  const [products, users] = await Promise.all([readProducts(), readUsers()]);
  const userId = req.headers["x-user-id"];
  const user = users.find((entry) => String(entry.id) === String(userId)) ?? null;
  const insights = buildGlobalInsights(users, products);

  if (!query) {
    if (!user) {
      return res.json({ query: "", results: [], related: [] });
    }

    const agent = await recommendationAgent(user, products, user.behavior, { insights });
    return res.json({
      query: "",
      results: [],
      related: agent.recommendations,
      agentMessage: agent.agentMessage,
      userTag: agent.userTag,
      recentSearches: agent.recentSearches
    });
  }

  // If logged in, use the agent scoring so search blends relevance + behavior + popularity.
  if (user) {
    user.behavior.events.push({
      action: "search",
      query,
      timestamp: new Date().toISOString()
    });
    await writeUsers(users);

    const refreshedInsights = buildGlobalInsights(users, products);
    const agent = await recommendationAgent(user, products, user.behavior, {
      searchQuery: query,
      budgetOverride: budget,
      insights: refreshedInsights
    });

    const results = agent.catalog
      .filter((product) => product.searchScore > 0)
      .filter((product) => {
        if (!budget) {
          return true;
        }
        return product.price >= budget.min && product.price <= budget.max;
      })
      .sort((a, b) => b.searchScore - a.searchScore || b.score - a.score)
      .slice(0, 24)
      .map((product) => ({
        ...product,
        agentExplanation: product.reason
      }));

    const highlightTokens = new Set();
    for (const product of results) {
      for (const token of product.searchMatchedPrimary ?? []) {
        highlightTokens.add(token);
      }
      for (const token of product.searchMatchedExpanded ?? []) {
        highlightTokens.add(token);
      }
    }

    const resultIds = new Set(results.map((product) => product.id));
    const related = agent.recommendations
      .filter((product) => !resultIds.has(product.id))
      .filter((product) => {
        if (!budget) {
          return true;
        }
        return product.price >= budget.min && product.price <= budget.max;
      })
      .slice(0, 6);

    return res.json({
      query,
      tokens: [...highlightTokens].slice(0, 8),
      results,
      related,
      agentMessage: agent.agentMessage,
      budgetProfile: agent.budgetProfile,
      userTag: agent.userTag,
      recentSearches: agent.recentSearches
    });
  }

  // Anonymous search: lightweight case-insensitive filter.
  const lowered = query.toLowerCase();
  const results = products
    .filter((product) => {
      const haystack = `${product.name} ${product.category} ${product.subcategory ?? ""} ${
        product.description ?? ""
      }`.toLowerCase();
      return haystack.includes(lowered);
    })
    .filter((product) => {
      if (!budget) {
        return true;
      }
      const price = Number(product.basePrice ?? product.price);
      return price >= budget.min && price <= budget.max;
    })
    .slice(0, 24);

  return res.json({ query, tokens: [lowered], results, related: [] });
}
