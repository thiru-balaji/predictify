import { Bot, Compass, LayoutGrid, LogOut, MessageSquareMore, Sparkles, UserRound } from "lucide-react";
import { NavLink } from "react-router-dom";

import Button from "./ui/Button.jsx";

const ITEMS = [
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Products", href: "/products", icon: LayoutGrid },
  { label: "Assistant", href: "/assistant", icon: MessageSquareMore }
];

export default function TopNav({ user, onLogout, userTag }) {
  return (
    <header className="surface-card sticky top-4 z-30 rounded-[2rem] px-5 py-4 shadow-soft sm:px-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-300 text-black shadow-brand-glow">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-brand-100">
                <Sparkles className="h-3.5 w-3.5" />
                SNS Predictify
              </p>
              <p className="mt-1 text-sm text-slate-200">AI Shopping Agent</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            {ITEMS.map(({ label, href, icon: Icon }) => (
              <NavLink
                key={href}
                to={href}
                className={({ isActive }) =>
                  [
                    "inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm transition duration-300",
                    isActive
                      ? "border-brand-300/40 bg-brand-300 text-black shadow-brand-glow"
                      : "border-white/10 bg-white/5 text-slate-200 hover:-translate-y-0.5 hover:border-brand-300/45 hover:bg-brand-300/10 hover:text-brand-50"
                  ].join(" ")
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 rounded-[1.4rem] border border-white/10 bg-black/40 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-300/12">
              <UserRound className="h-4.5 w-4.5 text-brand-300" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">Shopper</p>
              <p className="mt-1 font-semibold text-white">{user.name}</p>
              {userTag?.label && (
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-brand-200">
                  {userTag.label}
                </p>
              )}
            </div>
          </div>

          <Button type="button" variant="secondary" onClick={onLogout} className="min-w-[124px]">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
