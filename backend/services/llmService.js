import OpenAI from "openai";

const MODEL = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";

let client = null;

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  if (!client) {
    client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  return client;
}

function safeJsonParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function isLlmEnabled() {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function extractIntentFromQuery(query) {
  const openai = getClient();

  if (!openai) {
    return null;
  }

  const completion = await openai.chat.completions.create({
    model: MODEL,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You extract structured ecommerce filters from shopping queries. Return JSON only with keys: summary, category, minBudget, maxBudget, keywords, preferences."
      },
      {
        role: "user",
        content: query
      }
    ]
  });

  const content = completion.choices?.[0]?.message?.content ?? "{}";
  return safeJsonParse(content, null);
}

export async function rerankRecommendations({
  query,
  userTag,
  recentSearches,
  recentViews,
  cartItems,
  budgetProfile,
  candidates
}) {
  const openai = getClient();

  if (!openai || !candidates?.length) {
    return null;
  }

  const completion = await openai.chat.completions.create({
    model: MODEL,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are an ecommerce ranking assistant. Return JSON only with keys: rankedIds (array of numeric product ids in preferred order) and summary (string). Focus on search intent, budget fit, recent views, and cart intent."
      },
      {
        role: "user",
        content: JSON.stringify({
          query,
          userTag,
          recentSearches,
          recentViews,
          cartItems,
          budgetProfile,
          candidates: candidates.map((candidate) => ({
            id: candidate.id,
            name: candidate.name,
            category: candidate.category,
            price: candidate.price,
            reason: candidate.reason,
            tags: candidate.tags ?? [],
            description: candidate.description
          }))
        })
      }
    ]
  });

  const content = completion.choices?.[0]?.message?.content ?? "{}";
  return safeJsonParse(content, null);
}

export async function getAssistantResponse({ query, userContext, products }) {
  const openai = getClient();

  if (!openai) {
    return null;
  }

  const completion = await openai.chat.completions.create({
    model: MODEL,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are an AI shopping assistant. Return JSON only with keys: message and recommendedProductIds. Keep the message concise and helpful."
      },
      {
        role: "user",
        content: JSON.stringify({
          query,
          userContext,
          products: products.map((product) => ({
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            reason: product.reason,
            tags: product.tags ?? [],
            description: product.description
          }))
        })
      }
    ]
  });

  const content = completion.choices?.[0]?.message?.content ?? "{}";
  return safeJsonParse(content, null);
}
