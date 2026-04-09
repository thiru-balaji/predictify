import AgentPanel from "../components/AgentPanel.jsx";
import CartPanel from "../components/CartPanel.jsx";
import ProductCard from "../components/ProductCard.jsx";
import RecommendationPanel from "../components/RecommendationPanel.jsx";

export default function DashboardHome({
  agentMessage,
  budgetProfile,
  recommendations,
  products,
  cart,
  totals,
  onTrack,
  onAddToCart,
  onRemoveFromCart,
  highlightTokens
}) {
  return (
    <div className="space-y-6">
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
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-brand-100">Catalog</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                Products to explore
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
                Click items to teach the agent. Add to cart to unlock cross-sells and
                budget-aware pricing.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {products.slice(0, 12).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onTrack={onTrack}
                onAddToCart={onAddToCart}
                highlightTokens={highlightTokens}
              />
            ))}
          </div>
        </section>

        <CartPanel cart={cart} totals={totals} onRemove={onRemoveFromCart} />
      </div>
    </div>
  );
}
