import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import { formatInr } from "../utils/money.js";
import ProductCard from "./ProductCard.jsx";
import Button from "./ui/Button.jsx";
import Card from "./ui/Card.jsx";

export default function CartPanel({
  cart,
  totals,
  onRemove,
  suggestions = [],
  savings = 0,
  onTrack,
  onAddToCart
}) {
  return (
    <aside className="space-y-6">
      <Card className="rounded-[2rem] p-5 sm:p-6" glow>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
              <ShoppingBag className="h-4 w-4" />
              Cart
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white">Intelligent basket</h2>
          </div>
          <div className="rounded-[1.4rem] border border-white/10 bg-black/45 px-4 py-3 text-right">
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">Items</p>
            <p className="mt-2 text-2xl font-semibold text-white">{totals?.itemCount ?? 0}</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {cart.length ? (
            cart.map((item) => (
              <div
                key={item.productId}
                className="rounded-[1.75rem] border border-white/10 bg-black/45 p-4 transition duration-300 hover:border-brand-300/22"
              >
                <div className="flex gap-4">
                  <img src={item.image} alt={item.name} className="h-20 w-20 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.name}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-slate-300">
                          {item.category}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.productId)}
                        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-300 transition hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-300">{item.reason}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-sm text-slate-200">Qty {item.quantity}</p>
                      <div className="text-right">
                        <p className="font-semibold text-brand-200">{formatInr(item.price)}</p>
                        {item.originalPrice > item.price && (
                          <p className="text-xs text-slate-300 line-through">{formatInr(item.originalPrice)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-[1.75rem] border border-dashed border-brand-300/16 bg-black/35 px-4 py-10 text-center text-slate-200">
              Your cart is empty. Add products to unlock stronger cross-sells.
            </div>
          )}
        </div>

        <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-black/45 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm uppercase tracking-[0.2em] text-slate-200">Subtotal</span>
            <span className="text-2xl font-bold text-white">{formatInr(totals?.subtotal)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm uppercase tracking-[0.2em] text-slate-200">Total savings</span>
            <span className="text-lg font-semibold text-brand-200">{formatInr(savings)}</span>
          </div>

          <div className="mt-5">
            <Button
              as={Link}
              to="/checkout"
              className="w-full"
              aria-disabled={!cart.length}
              onClick={(event) => {
                if (!cart.length) {
                  event.preventDefault();
                }
              }}
              variant={cart.length ? "primary" : "secondary"}
            >
              Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {suggestions.length > 0 && (
        <Card className="rounded-[2rem] p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">You may also need</p>
          <h3 className="mt-3 font-display text-2xl font-bold text-white">Cross-sell picks</h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            These accessories and add-ons fit what is already in your basket.
          </p>

          <div className="mt-5 space-y-4">
            {suggestions.slice(0, 2).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onTrack={onTrack}
                onAddToCart={onAddToCart}
                compact
              />
            ))}
          </div>
        </Card>
      )}
    </aside>
  );
}
