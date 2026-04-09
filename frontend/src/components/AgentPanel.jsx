import { BrainCircuit, IndianRupee, Search, Sparkles } from "lucide-react";

import { formatInr } from "../utils/money.js";
import Card from "./ui/Card.jsx";

export default function AgentPanel({
  message,
  budgetProfile,
  recommendationCount,
  userTag,
  recentSearches = []
}) {
  return (
    <Card className="rounded-[2rem] p-6 sm:p-7" glow>
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-100">
            <BrainCircuit className="h-4 w-4" />
            AI Agent Panel
          </p>
          <h2 className="mt-4 font-display text-3xl font-bold text-white">Real-time reasoning</h2>
          {userTag?.label && (
            <p className="mt-4 inline-flex rounded-full border border-brand-300/22 bg-brand-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-brand-100">
              {userTag.label}
            </p>
          )}
          <p className="mt-4 max-w-2xl text-base leading-8 text-slate-300">{message}</p>

          {recentSearches.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {recentSearches.slice(-3).reverse().map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3 py-2 text-xs uppercase tracking-[0.18em] text-slate-300"
                >
                  <Search className="h-3.5 w-3.5 text-brand-300" />
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3 xl:min-w-[380px]">
          {[
            {
              label: "Budget floor",
              value: formatInr(budgetProfile?.min ?? 0),
              icon: IndianRupee
            },
            {
              label: "Budget cap",
              value: formatInr(budgetProfile?.max ?? 0),
              icon: Sparkles
            },
            {
              label: "Live picks",
              value: recommendationCount,
              icon: BrainCircuit
            }
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-[1.75rem] border border-white/10 bg-black/45 p-4 transition duration-300 hover:-translate-y-1 hover:border-brand-300/25"
            >
              <item.icon className="h-4.5 w-4.5 text-brand-300" />
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-300">
                {item.label}
              </p>
              <p className="mt-2 text-2xl font-semibold text-white">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
