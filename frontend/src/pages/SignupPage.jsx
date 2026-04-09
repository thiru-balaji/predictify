import { LockKeyhole, Mail, Sparkles, UserRound } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import TextField from "../components/ui/TextField.jsx";

export default function SignupPage({ onSignup, loading, error }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLocalError("");

    if (form.password.length < 6) {
      setLocalError("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== confirm) {
      setLocalError("Passwords do not match.");
      return;
    }

    const ok = await onSignup(form);
    if (ok) {
      navigate("/explore", { replace: true });
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1400px] items-center px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid w-full gap-8 lg:grid-cols-[1.05fr,0.95fr]">
        <section className="surface-card relative overflow-hidden rounded-[2.5rem] px-6 py-8 sm:px-8 lg:px-10">
          <div className="absolute -left-16 top-8 h-56 w-56 rounded-full bg-brand-300/14 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-44 w-44 rounded-full bg-brand-300/10 blur-3xl" />

          <div className="relative space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
              <Sparkles className="h-4 w-4" />
              Join SNS Predictify
            </div>

            <div className="space-y-4">
              <h1 className="max-w-2xl font-display text-5xl font-bold leading-tight text-white sm:text-6xl">
                Build your own AI-powered shopping profile.
              </h1>
              <p className="max-w-xl text-lg leading-8 text-slate-300">
                Create an account once, stay signed in, and keep your recommendations getting smarter over time.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: UserRound, title: "Personalized", text: "Every search improves your storefront." },
                { icon: Mail, title: "Simple", text: "Email and password only. No extra steps." },
                { icon: LockKeyhole, title: "Persistent", text: "Your session stays ready for the next visit." }
              ].map((item) => (
                <Card key={item.title} className="rounded-[1.75rem] p-5">
                  <item.icon className="h-5 w-5 text-brand-300" />
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-brand-100">
                    {item.title}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{item.text}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <Card className="rounded-[2.5rem] p-7 sm:p-8 lg:p-9" glow>
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">Access</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white">Create account</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Already have an account?{" "}
              <Link to="/" className="font-semibold text-brand-200 transition hover:text-brand-100">
                Sign in
              </Link>
            </p>
          </div>

          <form className="space-y-4" onSubmit={submit}>
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="you@example.com"
            />

            <TextField
              label="Password"
              type="password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              placeholder="Create a strong password"
            />

            <TextField
              label="Confirm password"
              type="password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              placeholder="Repeat your password"
            />

            {(localError || error) && (
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {localError || error}
              </div>
            )}

            <Button type="submit" disabled={loading} className="mt-2 w-full py-4">
              {loading ? "Working..." : "Create account"}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
