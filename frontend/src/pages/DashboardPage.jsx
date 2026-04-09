import { useDeferredValue, useMemo } from "react";

import AgentPanel from "../components/AgentPanel.jsx";
import CartPanel from "../components/CartPanel.jsx";
import Header from "../components/Header.jsx";
import ProductCard from "../components/ProductCard.jsx";
import ProductFilters from "../components/ProductFilters.jsx";
import RecommendationPanel from "../components/RecommendationPanel.jsx";

export default function DashboardPage({
  user,
  products,
  recommendations,
  cart,
  totals,
  agentMessage,
  budgetProfile,
  search,
  setSearch,
  category,
  setCategory,
  onTrack,
  onAddToCart,
  onRemoveFromCart,
  onLogout
}) {
  const deferredSearch = useDeferredValue(search);
  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory = category === "all" || product.category === category;
      const haystack = `${product.name} ${product.brand} ${product.category} ${(product.tags ?? []).join(" ")}`.toLowerCase();
      const matchesSearch = !query || haystack.includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [category, deferredSearch, products]);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
      <Header user={user} onLogout={onLogout} />

      <AgentPanel
        message={agentMessage}
        budgetProfile={budgetProfile}
        recommendationCount={recommendations.length}
      />

      <RecommendationPanel
        products={recommendations}
        onTrack={onTrack}
        onAddToCart={onAddToCart}
      />

      <div className="grid gap-6 xl:grid-cols-[1.3fr,0.7fr]">
        <section className="space-y-5">
          <ProductFilters
            search={search}
            setSearch={setSearch}
            category={category}
            setCategory={setCategory}
            categories={categories}
          />

          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onTrack={onTrack}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </section>

        <CartPanel cart={cart} totals={totals} onRemove={onRemoveFromCart} />
      </div>
    </div>
  );
}
