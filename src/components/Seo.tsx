import { Helmet } from "react-helmet";

// Per-page title, description, canonical link, share previews (WhatsApp/X/Facebook) and optional
// structured data for Google. The site address comes from VITE_BUYER_URL, so a domain change is one env edit.
export const SITE_URL = String(import.meta.env.VITE_BUYER_URL || "").replace(/\/$/, "");
export const SITE_NAME = "AccountsHub";

interface SeoProps {
  title: string;
  description: string;
  path?: string; // e.g. "/digital-products?platform=Instagram"; defaults to the current path
  image?: string;
  jsonLd?: object | object[];
}

const Seo = ({ title, description, path, image, jsonLd }: SeoProps) => {
  const url = `${SITE_URL}${path ?? window.location.pathname}`;
  const img = image || `${SITE_URL}/logo.png`;
  const desc = description.length > 160 ? `${description.slice(0, 157).trimEnd()}…` : description;
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={img} />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
};

export default Seo;
