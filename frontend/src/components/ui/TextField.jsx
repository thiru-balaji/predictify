export default function TextField({
  label,
  className = "",
  inputClassName = "",
  icon: Icon,
  ...props
}) {
  return (
    <label className={["block", className].join(" ")}>
      {label && (
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
          {label}
        </span>
      )}
      <span className="input-shell group flex items-center gap-3 rounded-2xl px-4 py-3">
        {Icon && <Icon className="h-4 w-4 text-brand-300 transition group-focus-within:text-brand-100" />}
        <input
          className={[
            "w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-400",
            inputClassName
          ].join(" ")}
          {...props}
        />
      </span>
    </label>
  );
}
