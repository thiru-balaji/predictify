import TextField from "./ui/TextField.jsx";

export default function ProductFilters({
  search,
  setSearch,
  category,
  setCategory,
  categories
}) {
  return (
    <section className="surface-card rounded-[2rem] p-5 shadow-soft">
      <div className="grid gap-4 lg:grid-cols-[1fr,240px]">
        <TextField
          label="Search catalog"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products, brands, or tags"
        />

        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
            Category
          </span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-2xl border border-yellow-500/40 bg-black/60 px-4 py-3 text-white outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/20"
          >
            <option value="all">All categories</option>
            {categories.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
