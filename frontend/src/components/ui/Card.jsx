export default function Card({ children, className = "", glow = false }) {
  return (
    <div
      className={[
        "surface-card rounded-[2rem] border border-white/10 p-6 shadow-soft",
        glow ? "shadow-brand-glow" : "",
        className
      ].join(" ")}
    >
      {children}
    </div>
  );
}
