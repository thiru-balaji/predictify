import { Bolt, Eye, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import Button from "./ui/Button.jsx";
import Card from "./ui/Card.jsx";
import TextField from "./ui/TextField.jsx";

const DEFAULT_LOGIN = {
  email: "",
  password: ""
};

export default function AuthForm({ onAuthenticate, loading, error }) {
  const [loginForm, setLoginForm] = useState(DEFAULT_LOGIN);

  const submit = (event) => {
    event.preventDefault();
    onAuthenticate("login", loginForm);
  };

  return (
    <div className="grid w-full gap-8 lg:grid-cols-[1.15fr,0.85fr]">
      <section className="surface-card relative overflow-hidden rounded-[2.5rem] px-6 py-8 sm:px-8 lg:px-10">
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-br from-brand-300/18 via-brand-200/8 to-transparent blur-3xl" />

        <div className="relative space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
            <Sparkles className="h-4 w-4" />
            SNS Predictify
          </div>

          <div className="max-w-3xl space-y-5">
            <h1 className="font-display text-5xl font-bold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
              Premium AI shopping, designed to feel fast and personal.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              Search naturally, set a budget, and let the shopping agent explain every recommendation with real-time intent signals.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Eye,
                title: "Observe",
                text: "Captures views, searches, and cart intent as you browse."
              },
              {
                icon: Bolt,
                title: "Decide",
                text: "Ranks products against your budget and live shopping behavior."
              },
              {
                icon: ShieldCheck,
                title: "Explain",
                text: "Shows why the agent believes each product deserves attention."
              }
            ].map((item, index) => (
              <Card
                key={item.title}
                className="card-enter min-h-[180px] rounded-[1.75rem] bg-black/40 p-5"
                glow={index === 1}
              >
                <item.icon className="h-5 w-5 text-brand-300" />
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.24em] text-brand-100">
                  {item.title}
                </p>
                <p className="mt-3 text-sm leading-7 text-slate-300">{item.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Card className="rounded-[2.5rem] p-7 sm:p-8 lg:p-9" glow>
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
              Access
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white">Welcome back</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Sign in to continue exploring your personalized storefront.
            </p>
          </div>
          <div className="rounded-2xl border border-brand-300/20 bg-brand-300/10 p-3">
            <ShoppingBag className="h-5 w-5 text-brand-300" />
          </div>
        </div>

        <form className="space-y-4" onSubmit={submit}>
          <TextField
            label="Email"
            type="email"
            value={loginForm.email}
            onChange={(event) => setLoginForm((current) => ({ ...current, email: event.target.value }))}
            placeholder="you@example.com"
          />

          <TextField
            label="Password"
            type="password"
            value={loginForm.password}
            onChange={(event) =>
              setLoginForm((current) => ({ ...current, password: event.target.value }))
            }
            placeholder="Enter your password"
          />

          {error && (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          )}

          <Button type="submit" disabled={loading} className="mt-2 w-full py-4">
            {loading ? "Working..." : "Login"}
          </Button>

          <div className="pt-2 text-center text-sm text-slate-200">
            New here?{" "}
            <Link to="/signup" className="font-semibold text-brand-200 transition hover:text-brand-100">
              Create account
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
