import { CheckCircle2 } from "lucide-react";

export default function ToastViewport({ toasts = [], onDismiss }) {
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto surface-card rounded-[1.75rem] border border-brand-300/20 px-4 py-4 shadow-brand-glow"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-2xl bg-brand-300 text-black">
                <CheckCircle2 className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{toast.title}</p>
                {toast.message && <p className="mt-1 text-sm text-slate-300">{toast.message}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-xs uppercase tracking-[0.2em] text-slate-200 transition hover:text-brand-100"
            >
              Close
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
