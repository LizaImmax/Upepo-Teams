import { Search } from "lucide-react";

/** GET form so filters live in the URL and work without JavaScript. */
export function SearchBar({
  placeholder,
  q,
  filters,
}: {
  placeholder: string;
  q?: string;
  filters?: { name: string; value?: string; options: { value: string; label: string }[] }[];
}) {
  return (
    <form className="flex flex-col sm:flex-row gap-3 mb-8" role="search">
      <div className="relative flex-1">
        <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-trustworthyBlue/40 focus:border-trustworthyBlue"
        />
      </div>
      {filters?.map((f) => (
        <select
          key={f.name}
          name={f.name}
          defaultValue={f.value ?? ""}
          aria-label={f.name}
          className="px-4 py-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-trustworthyBlue/40"
        >
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ))}
      <button type="submit" className="px-5 py-2.5 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800">
        Search
      </button>
    </form>
  );
}
