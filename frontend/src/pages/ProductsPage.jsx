import { LayoutGrid } from "lucide-react";

import CartPanel from "../components/CartPanel.jsx";
import ProductCard from "../components/ProductCard.jsx";
import TrendPanel from "../components/TrendPanel.jsx";
import Card from "../components/ui/Card.jsx";

export default function ProductsPage({
  products,
  cart,
  totals,
  onTrack,
  onAddToCart,
  onRemoveFromCart,
  trending,
  suggestionProducts
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr,0.65fr]">
      <section className="space-y-6">
        <Card className="rounded-[2rem] p-6 sm:p-7">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
            <LayoutGrid className="h-4 w-4" />
            Products
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-white">All products</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
            Browse the full catalog in the new premium storefront, then jump back to Explore for AI-ranked search and explainable recommendations.
          </p>
        </Card>

        <TrendPanel products={trending} onTrack={onTrack} onAddToCart={onAddToCart} />

        {products.length === 0 ? (
          <Card className="rounded-[2rem] p-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-100">Empty catalog</p>
            <h2 className="mt-4 font-display text-3xl font-bold text-white">No products loaded yet</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              If you just logged in, wait a moment while the catalog loads.
            </p>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onTrack={onTrack}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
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
