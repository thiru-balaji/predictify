export default function RangeSlider({
  label,
  value,
  displayValue,
  min = 0,
  max = 5000,
  step = 50,
  onChange
}) {
  return (
    <label className="block">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
          {label}
        </span>
        <span className="text-sm font-semibold text-brand-200">{displayValue ?? value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        className="range-brand h-2 w-full cursor-pointer appearance-none rounded-full"
      />
    </label>
  );
}
