import { Sparkles } from "lucide-react";

import ProductCard from "./ProductCard.jsx";
import Card from "./ui/Card.jsx";

export default function RecommendationPanel({
  products,
  onTrack,
  onAddToCart,
  eyebrow = "Personalized",
  title = "Recommendations with reasons",
  description = ""
}) {
  return (
    <section className="space-y-5">
      <Card className="rounded-[2rem] p-6">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
          <Sparkles className="h-4 w-4" />
          {eyebrow}
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold text-white">{title}</h2>
        {description && <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">{description}</p>}
      </Card>

      <div className="grid gap-5 xl:grid-cols-3">
        {products.map((product) => (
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
