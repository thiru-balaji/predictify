import { Search, SlidersHorizontal, Sparkles, Target } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import AgentPanel from "../components/AgentPanel.jsx";
import CartPanel from "../components/CartPanel.jsx";
import { ProductGridSkeleton } from "../components/LoadingCards.jsx";
import ProductCard from "../components/ProductCard.jsx";
import RecommendationPanel from "../components/RecommendationPanel.jsx";
import TrendPanel from "../components/TrendPanel.jsx";
import useDebouncedValue from "../hooks/useDebouncedValue.js";
import { productApi } from "../services/api.js";
import { syncFirebaseSearch, trackFirebaseEvent } from "../services/firebase.js";
import Card from "../components/ui/Card.jsx";
import RangeSlider from "../components/ui/RangeSlider.jsx";
import TextField from "../components/ui/TextField.jsx";
import { formatInr } from "../utils/money.js";

const BUDGET_LIMIT = 5000;

function isValidBudget(minValue, maxValue) {
  const min = Number(minValue);
  const max = Number(maxValue);

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return false;
  }

  if (min < 0 || max <= 0) {
    return false;
  }

  return min <= max;
}

export default function ExplorePage({
  budgetProfile,
  cart,
  totals,
  onTrack,
  onAddToCart,
  onRemoveFromCart,
  setError,
  peopleAlsoBuy,
  trending,
  userTag,
  recentSearches,
  suggestionProducts
}) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  const [budgetMin, setBudgetMin] = useState(() => String(budgetProfile?.min ?? 0));
  const [budgetMax, setBudgetMax] = useState(() => String(budgetProfile?.max ?? 2000));
  const [searchLoading, setSearchLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [related, setRelated] = useState([]);
  const [tokens, setTokens] = useState([]);
  const [agentMessage, setAgentMessage] = useState(
    "Search something to get started, then set a budget to unlock recommendations."
  );
  const [intent, setIntent] = useState(null);
  const [dynamicRecentSearches, setDynamicRecentSearches] = useState(recentSearches ?? []);

  useEffect(() => {
    setDynamicRecentSearches(recentSearches ?? []);
  }, [recentSearches]);

  const budgetReady = useMemo(() => isValidBudget(budgetMin, budgetMax), [budgetMax, budgetMin]);
  const queryReady = Boolean(String(debouncedQuery ?? "").trim());
  const canRecommend = budgetReady && queryReady;

  useEffect(() => {
    if (!canRecommend) {
      setResults([]);
      setRelated([]);
      setTokens([]);
      setSearchLoading(false);
      setIntent(null);
      if (!queryReady) {
        setAgentMessage("Search something to get started.");
      } else if (!budgetReady) {
        setAgentMessage("Set your budget to unlock recommendations.");
      }
      return;
    }

    let cancelled = false;
    setSearchLoading(true);

    productApi
      .aiSearch({
        query: String(debouncedQuery).trim(),
        minBudget: Number(budgetMin),
        maxBudget: Number(budgetMax)
      })
      .then((response) => {
        if (cancelled) {
          return;
        }

        const payload = response.data ?? {};
        const rawUser = window.localStorage.getItem("sns-predictify-user");
        const currentUser = rawUser ? JSON.parse(rawUser) : null;
        setResults(payload.results ?? []);
        setRelated(payload.related ?? []);
        setTokens(payload.tokens ?? []);
        setIntent(payload.intent ?? null);
        setDynamicRecentSearches(payload.recentSearches ?? []);
        setAgentMessage(payload.agentMessage ?? "I found a few matches.");
        trackFirebaseEvent("search", {
          search_term: String(debouncedQuery).trim(),
          results_count: (payload.results ?? []).length
        }).catch(() => {});
        syncFirebaseSearch(currentUser?.id, String(debouncedQuery).trim(), {
          min: Number(budgetMin),
          max: Number(budgetMax)
        }).catch(() => {});
      })
      .catch((err) => {
        setError?.(err.response?.data?.message ?? "Search failed.");
      })
      .finally(() => {
        if (!cancelled) {
          setSearchLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [budgetMax, budgetMin, budgetReady, canRecommend, debouncedQuery, queryReady, setError]);

  const trimmedQuery = String(debouncedQuery ?? "").trim();
  const recentPills = dynamicRecentSearches.length
    ? dynamicRecentSearches.slice(-3).reverse()
    : ["gaming", "perfume", "phones"];

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr,0.65fr]">
      <section className="space-y-6">
        <Card className="overflow-hidden rounded-[2.25rem] p-6 sm:p-7 lg:p-8" glow>
          <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
            <div className="space-y-5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
                <Target className="h-4 w-4" />
                Explore
              </p>
              <h2 className="max-w-3xl font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
                Premium product discovery, tuned to your search and budget.
              </h2>
              <p className="max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">
                The ranking engine now blends recent searches, viewed products, cart intent, and trending demand into one explainable storefront.
              </p>

              <div className="flex flex-wrap gap-2">
                {recentPills.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className="rounded-full border border-brand-300/20 bg-brand-300/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-100 transition duration-300 hover:-translate-y-0.5 hover:border-brand-300/45 hover:bg-brand-300/18"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-black/40 p-5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
                <SlidersHorizontal className="h-4 w-4 text-brand-300" />
                Discovery brief
              </p>

              <div className="mt-5 space-y-5">
                <TextField
                  label="Search"
                  icon={Search}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder='Try "gaming setup under 2000"'
                />

                <div className="rounded-[1.6rem] border border-white/10 bg-black/45 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">
                      Budget window
                    </span>
                    <span className="text-sm font-semibold text-brand-200">
                      {formatInr(Number(budgetMin) || 0)} - {formatInr(Number(budgetMax) || 0)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-4">
                    <RangeSlider
                      label="Budget min"
                      value={Number(budgetMin) || 0}
                      displayValue={formatInr(Number(budgetMin) || 0)}
                      min={0}
                      max={BUDGET_LIMIT}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        setBudgetMin(String(Math.min(next, Number(budgetMax) || BUDGET_LIMIT)));
                      }}
                    />
                    <RangeSlider
                      label="Budget max"
                      value={Number(budgetMax) || BUDGET_LIMIT}
                      displayValue={formatInr(Number(budgetMax) || 0)}
                      min={0}
                      max={BUDGET_LIMIT}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        setBudgetMax(String(Math.max(next, Number(budgetMin) || 0)));
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <AgentPanel
          message={searchLoading ? "Analyzing your intent..." : agentMessage}
          budgetProfile={{
            min: Number(budgetMin) || 0,
            max: Number(budgetMax) || 0
          }}
          recommendationCount={related.length}
          userTag={userTag}
          recentSearches={dynamicRecentSearches}
        />

        {!queryReady && (
          <>
            <Card className="rounded-[2rem] p-10 text-center">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-brand-100">
                <Sparkles className="h-4 w-4" />
                Getting started
              </p>
              <h3 className="mt-4 font-display text-3xl font-bold text-white">Search something to get started</h3>
              <p className="mt-4 text-sm leading-7 text-slate-300">
                Try searching gaming, perfume, or phones to see the agent adapt in real time.
              </p>
            </Card>
            <TrendPanel products={trending} onTrack={onTrack} onAddToCart={onAddToCart} />
          </>
        )}

        {queryReady && !budgetReady && (
          <Card className="rounded-[2rem] p-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-100">Budget required</p>
            <h3 className="mt-4 font-display text-3xl font-bold text-white">Set a valid budget to unlock recommendations</h3>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Move the sliders or type exact values, and the engine will only surface matching products.
            </p>
          </Card>
        )}

        {canRecommend && searchLoading && <ProductGridSkeleton />}

        {canRecommend && results.length === 0 && !searchLoading && (
          <Card className="rounded-[2rem] p-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-100">No results</p>
            <h3 className="mt-4 font-display text-3xl font-bold text-white">
              No products found for "{trimmedQuery}"
            </h3>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Try searching gaming, perfume, phones, keyboard, or laptop.
            </p>
          </Card>
        )}

        {canRecommend && results.length > 0 && (
          <div className="space-y-5">
            <Card className="rounded-[2rem] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">Results</p>
              <h3 className="mt-3 font-display text-3xl font-bold text-white">Results for "{trimmedQuery}"</h3>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
                {intent?.summary ?? "Showing products within your budget range and prioritized by search intent."}
              </p>
            </Card>

            <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
              {results.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onTrack={onTrack}
                  onAddToCart={onAddToCart}
                  highlightTokens={tokens}
                />
              ))}
            </div>
          </div>
        )}

        {peopleAlsoBuy?.length > 0 && (
          <RecommendationPanel
            products={peopleAlsoBuy}
            onTrack={onTrack}
            onAddToCart={onAddToCart}
            eyebrow="People also buy"
            title="Related picks from the same shopping mission"
            description="These products are linked to the item you just viewed."
          />
        )}

        {canRecommend && related.length > 0 && (
          <RecommendationPanel
            products={related}
            onTrack={onTrack}
            onAddToCart={onAddToCart}
            eyebrow="Personalized"
            title="AI picks based on search, behavior, and cart intent"
            description="The engine balances your last three searches, viewed products, and basket signals."
          />
        )}
      </section>

      <CartPanel
        cart={cart}
        totals={totals}
        onRemove={onRemoveFromCart}
        suggestions={suggestionProducts}
        savings={totals?.savings ?? 0}
        onTrack={onTrack}
        onAddToCart={onAddToCart}
      />
    </div>
  );
}
