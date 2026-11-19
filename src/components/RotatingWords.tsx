import { useEffect, useState } from "react";
import { getPlatformImage } from "@/utils/platformImages";

// Platform name + logo that cycles inside the hero headline. Sized in em, so it matches the heading's font size.
// Decorative only (the heading carries the real text for screen readers); stays still for reduced-motion users.
const ITEMS = ["Instagram", "TikTok", "Facebook", "X", "YouTube", "Snapchat", "Telegram", "Gmail", "Discord", "Netflix", "LinkedIn", "Reddit"];

export const RotatingWords = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % ITEMS.length), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <span aria-hidden className="relative inline-block h-[1.2em] overflow-hidden align-bottom">
      <span
        className="flex flex-col transition-transform duration-500 ease-out"
        style={{ transform: `translateY(-${index * 1.2}em)` }}
      >
        {ITEMS.map((name) => (
          <span key={name} className="flex h-[1.2em] items-center justify-center gap-[0.25em] whitespace-nowrap text-amber-300">
            <span className="flex h-[0.9em] w-[0.9em] items-center justify-center rounded-[0.2em] bg-white p-[0.1em]">
              <img src={getPlatformImage(name)} alt="" className="h-full w-full object-contain" />
            </span>
            {name}
          </span>
        ))}
      </span>
    </span>
  );
};
