const COMPLEMENT_MAP = {
  beauty: ["fragrances", "skin-care", "womens-bags"],
  fragrances: ["beauty", "skin-care"],
  groceries: ["kitchen-accessories", "smartphones"],
  laptops: ["mobile-accessories", "tablets", "gaming"],
  smartphones: ["mobile-accessories", "laptops"],
  "mobile-accessories": ["smartphones", "tablets"],
  gaming: ["laptops", "mobile-accessories", "tablets"],
  "mens-shirts": ["mens-shoes", "mens-watches"],
  "mens-shoes": ["mens-shirts", "mens-watches"],
  "womens-dresses": ["womens-shoes", "womens-bags", "womens-jewellery"],
  "womens-shoes": ["womens-dresses", "womens-bags"],
  "womens-bags": ["womens-dresses", "womens-shoes"],
  furniture: ["home-decoration", "kitchen-accessories"],
  "home-decoration": ["furniture"]
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function formatInrRange(min, max) {
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });

  return `${formatter.format(toNumber(min))} - ${formatter.format(toNumber(max))}`;
}

export function buildGlobalInsights(users = [], products = []) {
  const viewsByProduct = {};
  const cartsByProduct = {};
  const searchesByToken = {};
  const productMap = new Map(products.map((product) => [product.id, product]));

  for (const user of users) {
    for (const event of user?.behavior?.events ?? []) {
      if (event.action === "click" || event.action === "view") {
        viewsByProduct[event.productId] = (viewsByProduct[event.productId] ?? 0) + 1;
      }

      if (event.action === "cart_add") {
        cartsByProduct[event.productId] = (cartsByProduct[event.productId] ?? 0) + 1;
      }

      if (event.action === "search") {
        for (const token of String(event.query ?? "")
          .toLowerCase()
          .split(/[^a-z0-9]+/g)
          .map((token) => token.trim())
          .filter(Boolean)
          .slice(0, 8)) {
          searchesByToken[token] = (searchesByToken[token] ?? 0) + 1;
        }
      }
    }
  }

  const trendingProducts = products
    .map((product) => {
      const viewCount = viewsByProduct[product.id] ?? 0;
      const cartCount = cartsByProduct[product.id] ?? 0;
      const trendScore = viewCount * 2 + cartCount * 4 + toNumber(product.rating) * 3;

      return {
        id: product.id,
        name: product.name,
        image: product.image,
        category: product.category,
        price: toNumber(product.basePrice ?? product.price),
        originalPrice: toNumber(product.basePrice ?? product.price),
        rating: toNumber(product.rating, 4.2),
        viewCount,
        cartCount,
        trendScore,
        badge: cartCount >= 2 ? "Most added" : "Most viewed"
      };
    })
    .sort((a, b) => b.trendScore - a.trendScore)
    .slice(0, 8);

  return {
    viewsByProduct,
    cartsByProduct,
    searchesByToken,
    trendingProducts,
    productMap
  };
}

export function buildAnalyticsSnapshot(product, insights) {
  const viewCount = (insights?.viewsByProduct?.[product.id] ?? 0) * 17 + 120;
  const cartCount = (insights?.cartsByProduct?.[product.id] ?? 0) * 5 + 14;
  const rating = clamp(toNumber(product.rating, 4.2), 3.9, 4.9);
  const sellingFast = cartCount >= 18 || toNumber(product.stock, 0) <= 40;

  return {
    viewCount,
    cartCount,
    rating,
    viewedLabel: `${viewCount} people viewed this`,
    ratingLabel: `${rating.toFixed(1)} rating`,
    urgencyLabel: sellingFast ? "Selling fast" : "Popular pick",
    sellingFast
  };
}

export function getRelatedCategories(category) {
  return [category, ...(COMPLEMENT_MAP[category] ?? [])];
}

export function buildPeopleAlsoBuy(product, catalog = [], limit = 4) {
  const relatedCategories = new Set(getRelatedCategories(product.category));

  return catalog
    .filter((candidate) => candidate.id !== product.id)
    .filter((candidate) => relatedCategories.has(candidate.category))
    .sort((a, b) => b.score - a.score || b.popularityScore - a.popularityScore)
    .slice(0, limit);
}

export function deriveUserTag(profile, budgetProfile) {
  const leadCategory = profile?.topCategories?.[0] ?? "";
  const baseline = toNumber(budgetProfile?.baseline);

  if (["gaming", "laptops", "mobile-accessories"].includes(leadCategory)) {
    return {
      key: "gamer",
      label: "Recommended for gamers"
    };
  }

  if (
    ["womens-dresses", "womens-shoes", "mens-shirts", "mens-shoes", "womens-bags"].includes(
      leadCategory
    )
  ) {
    return {
      key: "fashion",
      label: "Recommended for fashion buyers"
    };
  }

  if (baseline > 0 && baseline <= 1200) {
    return {
      key: "budget",
      label: "Recommended for budget shoppers"
    };
  }

  return {
    key: "smart-shopper",
    label: "Recommended for smart shoppers"
  };
}
