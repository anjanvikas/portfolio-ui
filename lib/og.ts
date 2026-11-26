import type { Metadata } from "next";

// Production origin. Set NEXT_PUBLIC_SITE_URL on Vercel; the localhost default
// only exists so dev and local builds produce valid absolute URLs.
export function siteURL(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}

// Site-wide OG card: the notebook home card from the Go renderer (R2) when
// NEXT_PUBLIC_HOMEPAGE_OG_URL is set, else the committed public/og-home.png.
export function defaultOGImage(): string {
  return process.env.NEXT_PUBLIC_HOMEPAGE_OG_URL || `${siteURL()}/og-home.png`;
}

const SITE_NAME = "Anjan Vikas Reddy";

// A page-level `openGraph` replaces the root layout's instead of merging, so
// every page that sets its own title/description must restate `images`.
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
}): Metadata {
  const image = opts.image || defaultOGImage();
  return {
    title: opts.title,
    description: opts.description,
    openGraph: {
      type: opts.type ?? "website",
      url: opts.path,
      siteName: SITE_NAME,
      title: opts.title,
      description: opts.description,
      images: [{ url: image, width: 1200, height: 630, alt: opts.imageAlt ?? opts.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [image],
    },
  };
}
