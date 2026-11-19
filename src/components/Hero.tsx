import React, { useMemo, useState } from "react";
import { Search, ShieldCheck, Star, LifeBuoy, CreditCard } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { RotatingWords } from "@/components/RotatingWords";
import { fetchAllProducts, Product } from "@/services/digitalProductsService";
import { getPlatformImage } from "@/utils/platformImages";
import { ALL_PLATFORMS, PLATFORM_GROUPS, platformLabel } from "@/lib/platforms";

// Shown as "Popular" when nothing is in stock yet; otherwise in-stock platforms lead.
const DEFAULT_POPULAR = ["Instagram", "TikTok", "Facebook", "Twitter", "Gmail", "Telegram"];

// Decorative logos floating at the sides on large screens: [platform, position, size, delay].
const FLOATING: [string, string, string, string][] = [
  ["Instagram", "left-[6%] top-[18%]", "h-14 w-14", "0s"],
  ["TikTok", "left-[13%] top-[48%]", "h-12 w-12", "1.2s"],
  ["Facebook", "left-[5%] top-[72%]", "h-11 w-11", "2.1s"],
  ["Snapchat", "left-[16%] top-[82%]", "h-9 w-9", "0.6s"],
  ["Twitter", "right-[6%] top-[20%]", "h-12 w-12", "0.9s"],
  ["YouTube", "right-[14%] top-[46%]", "h-14 w-14", "1.8s"],
  ["Telegram", "right-[5%] top-[70%]", "h-11 w-11", "0.3s"],
  ["Discord", "right-[17%] top-[84%]", "h-9 w-9", "2.4s"],
];

const Hero = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [platform, setPlatform] = useState("");
  const navigate = useNavigate();
  const { data: products = [] } = useQuery({ queryKey: ["allProducts"], queryFn: fetchAllProducts });

  const popular = useMemo(() => {
    const inStock = [...new Set(products.map((p: Product) => p.platform_name))];
    return [...new Set([...inStock, ...DEFAULT_POPULAR])].slice(0, 6);
  }, [products]);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (platform) q.set("platform", platform);
    if (searchQuery.trim()) q.set("search", searchQuery.trim());
    navigate(`/digital-products${q.toString() ? `?${q}` : ""}`);
  };

  return (
    <div className="relative overflow-hidden bg-hero-pattern text-white">
      {/* soft glow behind the headline */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[48rem] -translate-x-1/2 rounded-full bg-brand-400/20 blur-3xl" />

      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        {FLOATING.map(([name, pos, size, delay]) => (
          <span
            key={name}
            className={`absolute ${pos} ${size} flex items-center justify-center rounded-2xl bg-white/95 p-2 shadow-xl ring-1 ring-white/40 motion-safe:animate-[hero-float_6s_ease-in-out_infinite]`}
            style={{ animationDelay: delay }}
          >
            <img src={getPlatformImage(name)} alt="" className="h-full w-full object-contain" />
          </span>
        ))}
      </div>

      <div className="container relative mx-auto px-4 py-12 md:py-16 lg:py-20">
        <div className="mx-auto max-w-3xl text-center animate-fade-in">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium tracking-wide text-white/85 backdrop-blur-sm sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
            AccountsHub · {ALL_PLATFORMS.length - 1}+ platforms in one place
          </p>

          <h1 className="mb-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl">
            <span className="sr-only">Buy verified social media accounts</span>
            <span aria-hidden>
              Buy verified
              <br />
              <RotatingWords /> accounts
            </span>
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-base text-white/80 sm:text-lg">
            Instagram, TikTok, X, Facebook and {ALL_PLATFORMS.length - 5}+ more. Ready to use, delivered in your order chat,
            and your payment is held until you confirm it works.
          </p>

          <form onSubmit={search} className="mx-auto flex max-w-2xl items-stretch rounded-xl bg-white p-1.5 shadow-2xl ring-1 ring-white/20">
            <label className="shrink-0 border-r border-slate-200">
              <span className="sr-only">Platform</span>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="h-full w-28 cursor-pointer truncate rounded-lg bg-transparent py-3 pl-3 pr-1 text-sm font-medium text-slate-700 outline-none sm:w-40"
              >
                <option value="">All platforms</option>
                {PLATFORM_GROUPS.map(({ group, platforms }) => (
                  <optgroup key={group} label={group}>
                    {platforms.map((pl) => (
                      <option key={pl.value} value={pl.value}>{pl.label}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search accounts</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. aged, 10k followers"
                className="w-full bg-transparent py-3 pl-10 pr-3 text-slate-900 outline-none placeholder:text-slate-400"
              />
            </label>
            <button
              type="submit"
              aria-label="Search"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand-800 px-4 font-medium text-white hover:bg-brand-900 sm:px-6"
            >
              <Search className="h-5 w-5 sm:hidden" aria-hidden />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-white/60">Popular:</span>
            {popular.map((name) => (
              <Link
                key={name}
                to={`/digital-products?platform=${encodeURIComponent(name)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur-sm transition hover:bg-white/20"
              >
                <img src={getPlatformImage(name)} alt="" className="h-4 w-4 rounded-sm bg-white object-contain p-px" />
                {platformLabel(name)}
              </Link>
            ))}
          </div>

          {/* Reassurance instead of live counts: stock/platform/rating numbers reveal more than they sell. */}
          <ul className="mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-3 border-t border-white/15 pt-6 text-sm text-white/80 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-6">
            <li className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden />Payment held until delivery</li>
            <li className="inline-flex items-center gap-2"><Star className="h-4 w-4 shrink-0 text-amber-300" aria-hidden />Rated sellers</li>
            <li className="inline-flex items-center gap-2"><CreditCard className="h-4 w-4 shrink-0 text-sky-300" aria-hidden />Card &amp; crypto</li>
            <li className="inline-flex items-center gap-2"><LifeBuoy className="h-4 w-4 shrink-0 text-violet-300" aria-hidden />Ticket support</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Hero;
