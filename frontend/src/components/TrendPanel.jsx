import { Flame } from "lucide-react";

import ProductCard from "./ProductCard.jsx";
import Card from "./ui/Card.jsx";

export default function TrendPanel({ products = [], onTrack, onAddToCart }) {
  if (!products.length) {
    return null;
  }

  return (
    <section className="space-y-5">
      <Card className="rounded-[2rem] p-6">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
          <Flame className="h-4 w-4" />
          Trending now
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold text-white">
          Most viewed and most added today
        </h2>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          These picks are rising fast across current shopper activity.
        </p>
      </Card>

      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onTrack={onTrack}
            onAddToCart={onAddToCart}
            compact
          />
        ))}
      </div>
    </section>
  );
}
