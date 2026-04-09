function resolveVariant(variant) {
  if (variant === "secondary") {
    return "border border-brand-400/30 bg-white/5 text-brand-50 hover:border-brand-300/60 hover:bg-brand-400/10 hover:text-brand-200";
  }

  if (variant === "ghost") {
    return "border border-transparent bg-transparent text-slate-300 hover:border-brand-400/20 hover:bg-brand-400/10 hover:text-brand-100";
  }

  return "border border-brand-400/30 bg-brand-300 text-black shadow-brand-glow hover:bg-brand-200 hover:shadow-brand-glow-strong";
}

export default function Button({
  children,
  className = "",
  variant = "primary",
  as: Component = "button",
  ...props
}) {
  return (
    <Component
      className={[
        "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45",
        resolveVariant(variant),
        className
      ].join(" ")}
      {...props}
    >
      {children}
    </Component>
  );
}
