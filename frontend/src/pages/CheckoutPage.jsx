import { ArrowLeft, CreditCard, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import { productApi } from "../services/api.js";
import { formatInr } from "../utils/money.js";

export default function CheckoutPage({ cart, totals, onCheckout }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const canCheckout = cart.length > 0 && status !== "processing";

  const runCheckout = async () => {
    if (!canCheckout) {
      return;
    }

    setStatus("processing");
    setMessage("");

    try {
      const response = await onCheckout();
      setStatus("success");
      setMessage(response?.message ?? "Payment successful.");
    } catch (err) {
      setStatus("error");
      setMessage(err?.message ?? "Checkout failed.");
    }
  };

  const runStripe = async () => {
    if (!canCheckout) {
      return;
    }

    setStatus("processing");
    setMessage("");

    try {
      const response = await productApi.createStripeCheckoutSession();
      const url = response.data?.url;
      if (!url) {
        throw new Error("Stripe did not return a checkout URL.");
      }
      window.location.assign(url);
    } catch (err) {
      setStatus("error");
      setMessage(err.response?.data?.message ?? err.message ?? "Stripe checkout failed.");
    }
  };

  useEffect(() => {
    const incomingStatus = searchParams.get("status");
    if (incomingStatus !== "success") {
      return;
    }

    setStatus("processing");
    onCheckout()
      .then((data) => {
        setStatus("success");
        setMessage(data?.message ?? "Payment successful.");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err?.message ?? "Could not finalize checkout.");
      });
  }, [onCheckout, searchParams]);

  return (
    <div className="mx-auto w-full max-w-[1160px] space-y-6">
      <Card className="rounded-[2rem] p-6 sm:p-7" glow>
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
          <CreditCard className="h-4 w-4" />
          Checkout
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold text-white">Secure payment experience</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
          This flow keeps the premium storefront experience intact while simulating success locally or handing off to Stripe test mode when configured.
        </p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.15fr,0.85fr]">
        <Card className="rounded-[2rem] p-6">
          <h3 className="font-display text-2xl font-bold text-white">Order summary</h3>
          <div className="mt-6 space-y-4">
            {cart.length ? (
              cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between rounded-[1.6rem] border border-white/10 bg-black/40 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-300">Qty {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-brand-200">{formatInr(item.price)}</p>
                </div>
              ))
            ) : (
              <div className="rounded-[1.6rem] border border-dashed border-brand-300/16 px-4 py-10 text-center text-slate-200">
                Your cart is empty.
              </div>
            )}
          </div>
        </Card>

        <Card className="rounded-[2rem] p-6" glow>
          <h3 className="font-display text-2xl font-bold text-white">Payment</h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            Press Pay to simulate a successful payment and clear the cart.
          </p>

          <div className="mt-6 space-y-4 rounded-[1.75rem] border border-white/10 bg-black/40 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm uppercase tracking-[0.2em] text-slate-200">Total</span>
              <span className="text-2xl font-bold text-white">{formatInr(totals?.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm uppercase tracking-[0.2em] text-slate-200">Savings</span>
              <span className="text-lg font-semibold text-brand-200">{formatInr(totals?.savings ?? 0)}</span>
            </div>
            <div className="rounded-[1.4rem] border border-brand-300/14 bg-brand-300/10 px-4 py-3 text-sm text-brand-50">
              <p className="inline-flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-4 w-4" />
                Protected checkout state
              </p>
            </div>
          </div>

          {message && (
            <div
              className={`mt-6 rounded-2xl border px-4 py-3 text-sm ${
                status === "success"
                  ? "border-brand-300/24 bg-brand-300/10 text-brand-50"
                  : "border-rose-500/24 bg-rose-500/10 text-rose-100"
              }`}
            >
              {message}
            </div>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button type="button" disabled={!canCheckout} onClick={runCheckout}>
              {status === "processing" ? "Processing..." : "Pay now"}
            </Button>
            <Button type="button" disabled={!canCheckout} onClick={runStripe} variant="secondary">
              <Sparkles className="h-4 w-4" />
              Stripe test
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate("/explore")} className="sm:col-span-2">
              <ArrowLeft className="h-4 w-4" />
              Back to explore
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
