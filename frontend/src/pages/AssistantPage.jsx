import { Bot, MessageSquareText, Sparkles } from "lucide-react";
import { useState } from "react";

import ProductCard from "../components/ProductCard.jsx";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import TextField from "../components/ui/TextField.jsx";
import { productApi } from "../services/api.js";

export default function AssistantPage({ onTrack, onAddToCart, setError }) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "intro",
      role: "assistant",
      text: "Ask for something natural like “Best gaming setup under ₹2,000” or “Suggest perfume for men”.",
      products: []
    }
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || loading) {
      return;
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      products: []
    };

    setMessages((current) => [...current, userMessage]);
    setQuery("");
    setLoading(true);

    try {
      const response = await productApi.aiChat({ query: trimmed });
      const payload = response.data ?? {};

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: payload.message ?? "I found a few ideas for you.",
          products: payload.recommendedProducts ?? []
        }
      ]);
    } catch (err) {
      setError?.(err.response?.data?.message ?? "Assistant is unavailable right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-[1320px] gap-6 lg:grid-cols-[0.85fr,1.15fr]">
      <Card className="rounded-[2rem] p-6 sm:p-7" glow>
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
          <Bot className="h-4 w-4" />
          AI assistant
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold text-white">
          Chat with your shopping copilot
        </h2>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          The assistant uses OpenAI when available and falls back to the in-house recommendation engine automatically.
        </p>

        <div className="mt-6 space-y-3">
          {["Gaming setup under ₹2,000", "Suggest perfume for men", "Best phone under ₹25,000"].map(
            (prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setQuery(prompt)}
                className="w-full rounded-2xl border border-brand-300/16 bg-brand-300/10 px-4 py-3 text-left text-sm text-slate-100 transition duration-300 hover:-translate-y-0.5 hover:border-brand-300/35 hover:bg-brand-300/16"
              >
                {prompt}
              </button>
            )
          )}
        </div>
      </Card>

      <Card className="flex min-h-[72vh] flex-col rounded-[2rem] p-4 sm:p-5" glow>
        <div className="flex-1 space-y-4 overflow-y-auto px-1 py-1">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`max-w-[92%] rounded-[1.75rem] px-4 py-4 shadow-soft ${
                message.role === "assistant"
                  ? "mr-auto border border-white/10 bg-black/40 text-slate-100"
                  : "ml-auto bg-brand-300 text-black"
              }`}
            >
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] opacity-70">
                {message.role === "assistant" ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Assistant
                  </>
                ) : (
                  <>
                    <MessageSquareText className="h-3.5 w-3.5" />
                    You
                  </>
                )}
              </p>
              <p className="mt-3 text-sm leading-7">{message.text}</p>
              {message.products?.length > 0 && (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {message.products.map((product) => (
                    <ProductCard
                      key={`${message.id}-${product.id}`}
                      product={product}
                      onTrack={onTrack}
                      onAddToCart={onAddToCart}
                      compact
                    />
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="mr-auto max-w-[92%] rounded-[1.75rem] border border-white/10 bg-black/40 px-4 py-4 text-sm text-slate-300">
              Thinking through your shopping brief...
            </div>
          )}
        </div>

        <form onSubmit={sendMessage} className="mt-4 border-t border-white/10 pt-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <TextField
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ask for products, budgets, or gifting ideas"
              className="flex-1"
            />
            <Button type="submit" disabled={!query.trim() || loading} className="sm:min-w-[140px]">
              Send
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
