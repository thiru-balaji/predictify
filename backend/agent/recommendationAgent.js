import {
  buildAnalyticsSnapshot,
  buildPeopleAlsoBuy,
  deriveUserTag,
  formatInrRange,
  getRelatedCategories
} from "../services/catalogInsights.js";
import { rerankRecommendations } from "../services/llmService.js";

const ACTION_WEIGHTS = {
  search: 5,
  view: 2,
  click: 5,
  cart_add: 10,
  cart_remove: -4,
  purchase_intent: 12,
  login: 1
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);

function average(values) {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function dedupe(values) {
  return [...new Set(values.filter(Boolean))];
}

function normalizeText(value) {
  return String(value ?? "").toLowerCase();
}

function tokenizeQuery(query) {
  if (!query) {
    return [];
  }

  return String(query)
    .toLowerCase()
    .split(/[^a-z0-9]+/g)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2)
    .slice(0, 10);
}

function expandTokens(tokens) {
  const expansions = {
    gaming: ["laptop", "pc", "computer", "keyboard", "mouse", "headset", "monitor"],
    laptop: ["notebook", "computer", "gaming"],
    phone: ["smartphone", "mobile", "android", "iphone"],
    perfume: ["fragrance", "fragrances", "body spray", "cologne"],
    skincare: ["beauty", "serum", "cleanser", "cream"],
    fashion: ["dress", "bag", "shirt", "shoes", "watch"]
  };

  const expanded = new Set(tokens);
  for (const token of tokens) {
    for (const extra of expansions[token] ?? []) {
      expanded.add(extra);
    }
  }

  return [...expanded];
}

function scoreSearchRelevance(product, tokens, primaryTokens) {
  if (!tokens.length) {
    return { score: 0, matchedPrimary: [], matchedExpanded: [] };
  }

  const haystack = `${product.name} ${product.category} ${product.subcategory ?? ""} ${product.brand ?? ""} ${
    product.description ?? ""
  } ${(product.tags ?? []).join(" ")}`.toLowerCase();

  let score = 0;
  const matchedPrimary = [];
  const matchedExpanded = [];

  for (const token of tokens) {
    if (!haystack.includes(token)) {
      continue;
    }

    const isPrimary = primaryTokens.includes(token);
    const weight = isPrimary ? 1 : 0.5;

    if (isPrimary) {
      matchedPrimary.push(token);
    } else {
      matchedExpanded.push(token);
    }

    if (product.name.toLowerCase().includes(token)) {
      score += 8 * weight;
    } else if (product.category.toLowerCase().includes(token)) {
      score += 5 * weight;
    } else {
      score += 2 * weight;
    }
  }

  if (matchedPrimary.length + matchedExpanded.length >= 2) {
    score += 4;
  }

  return { score, matchedPrimary, matchedExpanded };
}

function buildBudgetProfile(user, products, behavior) {
  const overrideMin = Number(user?.budgetOverride?.min ?? 0);
  const overrideMax = Number(user?.budgetOverride?.max ?? 0);

  if (overrideMin >= 0 && overrideMax > 0 && overrideMin <= overrideMax) {
    return {
      min: Number(overrideMin.toFixed(2)),
      max: Number(overrideMax.toFixed(2)),
      baseline: Number(((overrideMin + overrideMax) / 2).toFixed(2))
    };
  }

  const explicitMin = Number(user?.budget?.min ?? 0);
  const explicitMax = Number(user?.budget?.max ?? 0);

  const viewedProducts = (behavior?.events ?? [])
    .map((event) => products.find((product) => product.id === event.productId))
    .filter(Boolean);

  const cartProducts = (user?.cart ?? [])
    .map((item) => products.find((product) => product.id === item.productId))
    .filter(Boolean);

  const observedPrices = [...viewedProducts, ...cartProducts].map((product) => Number(product.price));
  const baseline = average(observedPrices) || 1800;
  const min = explicitMin > 0 ? explicitMin : Math.max(0, baseline * 0.7);
  const max = explicitMax > 0 ? explicitMax : Math.max(min + 300, baseline * 1.35);

  return {
    min: Number(min.toFixed(2)),
    max: Number(max.toFixed(2)),
    baseline: Number(baseline.toFixed(2))
  };
}

function getRecentSearches(behavior) {
  return (behavior?.events ?? [])
    .filter((event) => event.action === "search" && event.query)
    .slice(-3)
    .map((event) => String(event.query).trim())
    .filter(Boolean);
}

function getRecentViews(behavior) {
  return (behavior?.events ?? [])
    .filter((event) => ["click", "view"].includes(event.action) && event.productId)
    .slice(-8)
    .reverse();
}

function buildInterestProfile(user, products, behavior) {
  const categoryScores = {};
  const tagScores = {};
  const productScores = {};
  const recentSearches = getRecentSearches(behavior);
  const recentViews = getRecentViews(behavior);

  for (const event of behavior?.events ?? []) {
    const weight = ACTION_WEIGHTS[event.action] ?? 1;
    const recencyBoost = event.timestamp
      ? clamp(
          2.4 - (Date.now() - new Date(event.timestamp).getTime()) / (1000 * 60 * 60 * 24 * 5),
          0.8,
          2.4
        )
      : 1;

    if (event.category) {
      categoryScores[event.category] = (categoryScores[event.category] ?? 0) + weight * recencyBoost;
    }

    if (event.productId) {
      productScores[event.productId] = (productScores[event.productId] ?? 0) + weight * recencyBoost;
    }
  }

  for (const item of user?.cart ?? []) {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) {
      continue;
    }

    categoryScores[product.category] = (categoryScores[product.category] ?? 0) + 14;
    productScores[product.id] = (productScores[product.id] ?? 0) + 18;

    for (const tag of product.tags ?? []) {
      tagScores[tag] = (tagScores[tag] ?? 0) + 5;
    }
  }

  for (const recentSearch of recentSearches) {
    for (const token of tokenizeQuery(recentSearch)) {
      tagScores[token] = (tagScores[token] ?? 0) + 6;
    }
  }

  const topCategories = Object.entries(categoryScores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([category]) => category);

  return {
    categoryScores,
    tagScores,
    productScores,
    topCategories,
    recentSearches,
    recentViews
  };
}

function determineDiscount(product, score, budgetProfile, crossSell) {
  let discountPercent = 0;
  const overBudgetGap = product.basePrice - budgetProfile.max;

  if (score > 28) {
    discountPercent += 8;
  } else if (score > 18) {
    discountPercent += 5;
  }

  if (crossSell) {
    discountPercent += 4;
  }

  if (overBudgetGap > 0) {
    discountPercent += clamp((overBudgetGap / product.basePrice) * 30, 4, 15);
  }

  discountPercent = clamp(discountPercent, 0, 18);
  const finalPrice = Number((product.basePrice * (1 - discountPercent / 100)).toFixed(2));

  return {
    basePrice: Number(product.basePrice.toFixed(2)),
    finalPrice,
    discountPercent: Number(discountPercent.toFixed(1))
  };
}

function buildReasoningBullets({ query, budgetProfile, searchMeta, viewedSimilar, crossSell, recentSearchHit }) {
  const bullets = [];

  if (query && (searchMeta.matchedPrimary.length || searchMeta.matchedExpanded.length)) {
    bullets.push(`Based on your search: ${query}`);
  }

  if (budgetProfile?.max > 0) {
    bullets.push(`Fits your budget ${formatInrRange(budgetProfile.min, budgetProfile.max)}`);
  }

  if (viewedSimilar || recentSearchHit) {
    bullets.push("Because you viewed similar items");
  }

  if (crossSell) {
    bullets.push("Pairs well with products already in your cart");
  }

  return bullets.slice(0, 4);
}

function buildReason(product, bullets) {
  if (!bullets.length) {
    return `Recommended because ${product.name} fits your current shopping pattern.`;
  }

  return `Recommended because ${bullets
    .map((bullet) => bullet.replace(/^Based on your search:\s*/i, "it matches your search for "))
    .slice(0, 2)
    .join(" and ")
    .replace(/Pairs well/i, "it pairs well")}.`;
}

function scoreProduct(product, user, behavior, budgetProfile, profile, searchMeta, insights) {
  const recentViewProductIds = profile.recentViews.map((entry) => entry.productId);
  const recentViewCategories = dedupe(profile.recentViews.map((entry) => entry.category));
  const recentSearchTokens = expandTokens(
    profile.recentSearches.flatMap((query) => tokenizeQuery(query)).slice(-12)
  );
  const recentSearchMeta = scoreSearchRelevance(product, recentSearchTokens, recentSearchTokens);
  const categoryScore = profile.categoryScores[product.category] ?? 0;
  const productScore = profile.productScores[product.id] ?? 0;
  const tagScore = (product.tags ?? []).reduce((sum, tag) => sum + (profile.tagScores[tag] ?? 0), 0);
  const isRecentlyViewed =
    recentViewProductIds.includes(product.id) || recentViewCategories.includes(product.category);
  const cartCategories = dedupe(
    (user?.cart ?? [])
      .map((item) => item.category)
      .concat(
        (user?.cart ?? [])
          .map((item) => insights?.productMap?.get?.(item.productId)?.category)
          .filter(Boolean)
      )
  );
  const crossSell = cartCategories.some((category) =>
    getRelatedCategories(category).includes(product.category)
  );
  const budgetFit =
    product.basePrice <= budgetProfile.max
      ? 10
      : clamp(8 - (product.basePrice - budgetProfile.max) / 500, -8, 4);
  const analytics = buildAnalyticsSnapshot(product, insights);
  const popularityScore = product.rating * 2 + analytics.cartCount * 0.08 + analytics.viewCount * 0.01;

  const score =
    categoryScore +
    productScore * 1.3 +
    tagScore * 0.9 +
    budgetFit +
    popularityScore +
    (isRecentlyViewed ? 10 : 0) +
    (crossSell ? 8 : 0) +
    recentSearchMeta.score * 2.2 +
    (searchMeta?.score ?? 0) * 3.8;

  const pricing = determineDiscount(product, score, budgetProfile, crossSell);

  return {
    score: Number(score.toFixed(2)),
    crossSell,
    isRecentlyViewed,
    recentSearchHit: recentSearchMeta.score > 0,
    viewedSimilar: isRecentlyViewed,
    pricing,
    popularityScore: Number(popularityScore.toFixed(2)),
    searchScore: Number((searchMeta?.score ?? 0).toFixed(2)),
    searchMatchedPrimary: searchMeta?.matchedPrimary ?? [],
    searchMatchedExpanded: searchMeta?.matchedExpanded ?? [],
    analytics
  };
}

function buildAgentMessage(topRecommendations, budgetProfile, profile, userTag, llmSummary) {
  const leadCategories = profile.topCategories.slice(0, 2);
  const leadText = leadCategories.length ? leadCategories.join(" and ") : "what you are browsing now";
  const headlineProduct = topRecommendations[0];

  if (!headlineProduct) {
    return `Search with a budget and I will personalize the catalog around ${formatCurrency(
      budgetProfile.max
    )}.`;
  }

  if (llmSummary) {
    return llmSummary;
  }

  return `${userTag.label}. I am prioritizing ${leadText}, your last searches, and cart intent while staying near ${formatCurrency(
    budgetProfile.max
  )}. ${headlineProduct.name} leads because ${headlineProduct.reason
    .replace("Recommended because ", "")
    .replace(/\.$/, "")}.`;
}

function reorderByRankedIds(products, rankedIds = []) {
  if (!rankedIds.length) {
    return products;
  }

  const indexMap = new Map(rankedIds.map((id, index) => [String(id), index]));

  return [...products].sort((a, b) => {
    const rankA = indexMap.has(String(a.id)) ? indexMap.get(String(a.id)) : Number.MAX_SAFE_INTEGER;
    const rankB = indexMap.has(String(b.id)) ? indexMap.get(String(b.id)) : Number.MAX_SAFE_INTEGER;

    if (rankA !== rankB) {
      return rankA - rankB;
    }

    return b.score - a.score;
  });
}

export async function recommendationAgent(user, products, behavior = {}, options = {}) {
  const searchTokensPrimary = tokenizeQuery(options.searchQuery ?? "");
  const searchTokensExpanded = expandTokens(searchTokensPrimary);
  const budgetOverride =
    options.budgetOverride &&
    Number(options.budgetOverride.min) >= 0 &&
    Number(options.budgetOverride.max) > 0
      ? {
          min: Number(options.budgetOverride.min),
          max: Number(options.budgetOverride.max)
        }
      : null;

  const normalizedProducts = products.map((product) => ({
    ...product,
    basePrice: Number(product.basePrice ?? product.price)
  }));

  const budgetProfile = buildBudgetProfile(
    budgetOverride ? { ...user, budgetOverride } : user,
    normalizedProducts,
    behavior
  );
  const profile = buildInterestProfile(user, normalizedProducts, behavior);
  const userTag = deriveUserTag(profile, budgetProfile);

  let scoredProducts = normalizedProducts
    .map((product) => {
      const searchMeta = scoreSearchRelevance(product, searchTokensExpanded, searchTokensPrimary);
      const meta = scoreProduct(
        product,
        user,
        behavior,
        budgetProfile,
        profile,
        searchMeta,
        options.insights
      );
      const reasoning = buildReasoningBullets({
        query: options.searchQuery,
        budgetProfile,
        searchMeta,
        viewedSimilar: meta.viewedSimilar,
        crossSell: meta.crossSell,
        recentSearchHit: meta.recentSearchHit
      });
      const reason = buildReason(product, reasoning);

      return {
        ...product,
        score: meta.score,
        crossSell: meta.crossSell,
        reason,
        reasoning,
        searchScore: meta.searchScore,
        searchMatchedPrimary: meta.searchMatchedPrimary,
        searchMatchedExpanded: meta.searchMatchedExpanded,
        pricingInsight:
          meta.pricing.discountPercent > 0
            ? `Personalized price adjusted from ${formatCurrency(
                meta.pricing.basePrice
              )} to ${formatCurrency(meta.pricing.finalPrice)}.`
            : "Standard price is already within your budget range.",
        price: meta.pricing.finalPrice,
        originalPrice: meta.pricing.basePrice,
        discountPercent: meta.pricing.discountPercent,
        affinitySignals: {
          category: profile.categoryScores[product.category] ?? 0,
          product: profile.productScores[product.id] ?? 0
        },
        popularityScore: meta.popularityScore,
        analytics: meta.analytics,
        userTag
      };
    })
    .sort((a, b) => b.score - a.score);

  let llmSummary = "";
  try {
    const reranked = await rerankRecommendations({
      query: options.searchQuery ?? profile.recentSearches[profile.recentSearches.length - 1] ?? "",
      userTag: userTag.label,
      recentSearches: profile.recentSearches,
      recentViews: profile.recentViews.map((entry) => entry.productId),
      cartItems: (user?.cart ?? []).map((item) => item.productId),
      budgetProfile,
      candidates: scoredProducts.slice(0, 12)
    });

    if (reranked?.rankedIds?.length) {
      scoredProducts = reorderByRankedIds(scoredProducts, reranked.rankedIds);
      llmSummary = String(reranked.summary ?? "").trim();
    }
  } catch {
    // Fallback to the local engine silently.
  }

  const recommendations = scoredProducts.slice(0, 6);
  const recommendedIds = new Set(recommendations.map((product) => product.id));
  const catalog = scoredProducts.map((product) => ({
    ...product,
    recommended: recommendedIds.has(product.id),
    peopleAlsoBuy: buildPeopleAlsoBuy(product, scoredProducts)
  }));
  const agentMessage = buildAgentMessage(recommendations, budgetProfile, profile, userTag, llmSummary);

  return {
    recommendations,
    catalog,
    budgetProfile,
    affinityProfile: profile,
    agentMessage,
    searchTokensPrimary,
    userTag,
    recentSearches: profile.recentSearches
  };
}
