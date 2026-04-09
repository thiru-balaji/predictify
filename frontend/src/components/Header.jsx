import { Sparkles } from "lucide-react";

import Button from "./ui/Button.jsx";

export default function Header({ user, onLogout }) {
  return (
    <header className="surface-card sticky top-4 z-20 rounded-[2rem] px-6 py-5 shadow-soft">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-brand-100">
            <Sparkles className="h-4 w-4" />
            AI Shopping Agent
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-white">Predictify Workspace</h1>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-200">Shopper</p>
            <p className="mt-1 font-semibold text-white">{user.name}</p>
          </div>
          <Button type="button" variant="secondary" onClick={onLogout}>
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
