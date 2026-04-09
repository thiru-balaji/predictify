import { Eye, IndianRupee, Sparkles, Star, Zap } from "lucide-react";

import { highlightText } from "../utils/highlight.jsx";
import { formatInr } from "../utils/money.js";
import Button from "./ui/Button.jsx";

export default function ProductCard({
  product,
  onTrack,
  onAddToCart,
  compact = false,
  highlightTokens = []
}) {
  return (
    <article
      className={[
        "surface-card group card-enter flex h-full flex-col overflow-hidden rounded-[2rem] shadow-soft transition duration-300 hover:-translate-y-2 hover:border-brand-300/30 hover:shadow-brand-glow",
        compact ? "p-0" : "p-0"
      ].join(" ")}
    >
      <button
        type="button"
        onClick={() => onTrack(product)}
        className="relative block overflow-hidden text-left"
      >
        <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          {product.recommended && (
            <span
              title={product.agentExplanation || product.reason}
              className="inline-flex items-center gap-1 rounded-full bg-brand-300 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.25em] text-black shadow-brand-glow"
            >
              <Sparkles className="h-3 w-3" />
              AI pick
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full border border-brand-300/25 bg-black/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-100">
            <Zap className="h-3 w-3" />
            Why this?
          </span>
        </div>

        <img
          src={product.image}
          alt={product.name}
          className={`w-full object-cover transition duration-500 group-hover:scale-110 ${
            compact ? "h-44" : "h-60"
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
              {product.category}
            </p>
            <h3 className="mt-2 text-xl font-semibold text-white">
              {highlightText(product.name, highlightTokens)}
            </h3>
            <p className="mt-1 text-sm text-slate-200">{product.brand}</p>
          </div>

          <div className="text-right">
            <p className="inline-flex items-center gap-1 text-2xl font-bold text-brand-300">
              <IndianRupee className="h-5 w-5" />
              {formatInr(product.price).replace("₹", "")}
            </p>
            {product.discountPercent > 0 && (
              <p className="text-xs text-slate-300 line-through">{formatInr(product.originalPrice)}</p>
            )}
          </div>
        </div>

        <p className="mt-4 line-clamp-2 text-sm leading-7 text-slate-300">
          {highlightText(product.agentExplanation || product.reason, highlightTokens)}
        </p>

        {product.reasoning?.length > 0 && (
          <ul className="mt-4 space-y-2">
            {product.reasoning.map((item) => (
              <li
                key={item}
                className="rounded-2xl border border-brand-300/12 bg-brand-300/8 px-3 py-2 text-xs leading-6 text-slate-100"
              >
                {highlightText(item, highlightTokens)}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {product.analytics?.viewedLabel && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/45 px-3 py-1 text-slate-300">
              <Eye className="h-3.5 w-3.5 text-brand-300" />
              {product.analytics.viewedLabel}
            </span>
          )}
          {product.analytics?.ratingLabel && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/45 px-3 py-1 text-slate-300">
              <Star className="h-3.5 w-3.5 fill-brand-300 text-brand-300" />
              {product.analytics.ratingLabel}
            </span>
          )}
          {product.analytics?.urgencyLabel && (
            <span className="rounded-full border border-brand-300/16 bg-brand-300/10 px-3 py-1 text-brand-100">
              {product.analytics.urgencyLabel}
            </span>
          )}
        </div>

        <p className="mt-4 text-xs uppercase tracking-[0.18em] text-brand-200">{product.pricingInsight}</p>

        <div className="mt-auto pt-5">
          <Button type="button" onClick={() => onAddToCart(product)} className="w-full">
            Add to cart
          </Button>
        </div>
      </div>
    </article>
  );
}
