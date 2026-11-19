// Every platform the buyer site knows, grouped for the search dropdown. `value` is what listings store in
// platform_name (keep it unchanged for platforms that already have listings, e.g. "Twitter"); `label` is what
// buyers see. `icon` is a file in public/platforms (or src/utils); no icon = neutral placeholder.
// Payment, bank and crypto-exchange accounts are left out on purpose (fraud and KYC risk).
import redditLogo from "@/utils/reddit.jpg";
import twitchLogo from "@/utils/twitch.png";
import tumblrLogo from "@/utils/tumblr.png";
import wechatLogo from "@/utils/wechat.png";
import kakaotalkLogo from "@/utils/kakaotalk.png";
import soundcloudLogo from "@/utils/soundcloud.jpg";

export interface Platform {
  value: string;
  label: string;
  icon?: string;
}

const p = (value: string, icon?: string, label = value): Platform => ({ value, label, icon });
const svg = (name: string) => `/platforms/${name}.svg`;

export const PLATFORM_GROUPS: { group: string; platforms: Platform[] }[] = [
  {
    group: "Social media",
    platforms: [
      p("Facebook", svg("facebook")), p("Instagram", svg("instagram")), p("TikTok", svg("tiktok")),
      p("Twitter", svg("twitter"), "X (Twitter)"), p("YouTube", svg("youtube")), p("Snapchat", svg("snapchat")),
      p("Threads", svg("threads")), p("Reddit", redditLogo), p("Pinterest", "/platforms/pinterest.png"),
      p("LinkedIn", "/platforms/linkedin.png"), p("Quora", svg("quora")), p("Tumblr", tumblrLogo),
      p("Medium", svg("medium")), p("Bluesky", svg("bluesky")), p("Mastodon", svg("mastodon")),
      p("BeReal", svg("bereal")), p("Clubhouse", svg("clubhouse")), p("VK", svg("vk")), p("Likee"),
    ],
  },
  {
    group: "Messaging",
    platforms: [
      p("WhatsApp", svg("whatsapp")), p("Telegram", svg("telegram")), p("Discord", svg("discord")),
      p("WeChat", wechatLogo), p("Line", svg("line")), p("Viber", svg("viber")), p("Signal", svg("signal")),
      p("KakaoTalk", kakaotalkLogo),
    ],
  },
  {
    group: "Video & streaming",
    platforms: [
      p("Twitch", twitchLogo), p("Kick", svg("kick")), p("Rumble", svg("rumble")), p("Vimeo", svg("vimeo")),
      p("Netflix", svg("netflix")), p("Amazon Prime", svg("amazonprime")), p("HBO Max", svg("hbo")),
      p("Crunchyroll", svg("crunchyroll")),
    ],
  },
  {
    group: "Music",
    platforms: [
      p("Spotify", svg("spotify")), p("Apple Music", svg("applemusic")), p("SoundCloud", soundcloudLogo),
      p("Tidal", svg("tidal")),
    ],
  },
  {
    group: "Email & cloud",
    platforms: [
      p("Gmail", svg("gmail")), p("Outlook", svg("microsoft")), p("Yahoo Mail"), p("Proton Mail", svg("protonmail")),
      p("iCloud", svg("icloud")),
    ],
  },
  {
    group: "Dating",
    platforms: [p("Tinder", svg("tinder")), p("Bumble"), p("Hinge"), p("Badoo", svg("badoo"))],
  },
  {
    group: "Gaming",
    platforms: [
      p("Steam", svg("steam")), p("Roblox", svg("roblox")), p("Epic Games", svg("epicgames")),
      p("PlayStation", svg("playstation")), p("Xbox", svg("microsoft")),
    ],
  },
  {
    group: "AI, design & work",
    platforms: [
      p("ChatGPT", svg("openai")), p("Canva", svg("canva")), p("GitHub", svg("github")),
      p("Fiverr", svg("fiverr")), p("Upwork", svg("upwork")),
    ],
  },
  {
    group: "Shopping",
    platforms: [p("Amazon", svg("amazon")), p("eBay", svg("ebay")), p("Etsy", svg("etsy")), p("Shopify", svg("shopify"))],
  },
  { group: "Other", platforms: [p("Other")] },
];

export const ALL_PLATFORMS = PLATFORM_GROUPS.flatMap((g) => g.platforms);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const BY_KEY = new Map<string, Platform>();
for (const pl of ALL_PLATFORMS) {
  BY_KEY.set(norm(pl.value), pl);
  BY_KEY.set(norm(pl.label), pl);
}
BY_KEY.set("x", BY_KEY.get("twitter")!);

// Exact match on the platform name (case/spacing/punctuation ignored), e.g. "Epic Games" or "epicgames".
export const findPlatform = (name: string): Platform | undefined => BY_KEY.get(norm(name || ""));

// What buyers see for a stored platform name ("Twitter" → "X (Twitter)").
export const platformLabel = (name: string) => findPlatform(name)?.label ?? name;
