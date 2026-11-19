import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { fetchAllProducts, Product } from "@/services/digitalProductsService";
import { ALL_PLATFORMS, PLATFORM_GROUPS, Platform } from "@/lib/platforms";

// "Browse by platform": every platform as a logo tile, one tap to its accounts. Platforms with stock come first.
const COLLAPSED = 18;

const Logo = ({ platform }: { platform: Platform }) =>
  platform.icon ? (
    <img src={platform.icon} alt="" loading="lazy" className="h-10 w-10 object-contain" />
  ) : (
    <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-800">
      {platform.label.charAt(0)}
    </span>
  );

const PlatformGrid = () => {
  const [group, setGroup] = useState<string>("All");
  const [expanded, setExpanded] = useState(false);
  // Same query as the hero, so this is served from cache.
  const { data: products = [] } = useQuery({ queryKey: ["allProducts"], queryFn: fetchAllProducts });

  const stock = useMemo(() => {
    const c: Record<string, number> = {};
    products.forEach((p: Product) => (c[p.platform_name] = (c[p.platform_name] || 0) + 1));
    return c;
  }, [products]);

  const list = useMemo(() => {
    const base = group === "All" ? ALL_PLATFORMS : PLATFORM_GROUPS.find((g) => g.group === group)?.platforms || [];
    return [...base].sort((a, b) => (stock[b.value] || 0) - (stock[a.value] || 0)); // stable: keeps list order on ties
  }, [group, stock]);

  const shown = group === "All" && !expanded ? list.slice(0, COLLAPSED) : list;
  const chips = ["All", ...PLATFORM_GROUPS.map((g) => g.group)];

  return (
    <section className="container mx-auto px-4 py-12" aria-labelledby="browse-platforms">
      <div className="text-center">
        <h2 id="browse-platforms" className="text-2xl font-semibold text-slate-900">Browse by platform</h2>
        <p className="mt-1 text-slate-600">{ALL_PLATFORMS.length}+ platforms in one place. Tap a logo to see its accounts.</p>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center sm:overflow-visible">
        {chips.map((c) => (
          <button
            key={c}
            onClick={() => { setGroup(c); setExpanded(false); }}
            aria-pressed={group === c}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition ${
              group === c ? "bg-brand-800 text-white ring-brand-800" : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
        {shown.map((pl) => (
          <li key={pl.value}>
            <Link
              to={`/digital-products?platform=${encodeURIComponent(pl.value)}`}
              className="group flex h-full flex-col items-center gap-2 rounded-xl bg-white p-3 text-center ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-brand-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
            >
              <Logo platform={pl} />
              <span className="text-sm font-medium leading-tight text-slate-800">{pl.label}</span>
              {/* "In stock", not a number: "1 listing" makes the catalogue look thin */}
              {stock[pl.value] ? (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">In stock</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>

      {group === "All" && list.length > COLLAPSED && (
        <div className="mt-6 text-center">
          <button
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50 hover:text-brand-900"
          >
            {expanded ? "Show fewer" : `Show all ${list.length} platforms`}
            <ChevronDown className={`h-4 w-4 transition ${expanded ? "rotate-180" : ""}`} aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
};

export default PlatformGrid;
