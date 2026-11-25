import { httpUrl } from "@/lib/projects";

const SITE_HOST = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").hostname;
  } catch {
    return "";
  }
})();

/**
 * Returns the href when it is safe to render from CMS markdown, else "".
 * Allowed: absolute http(s), mailto:, site-relative "/x" (not protocol-relative
 * "//host"), and "#fragment". Everything else (javascript:, data:, ...) is dropped.
 */
export function safeHref(href: string | null | undefined): string {
  const h = (href ?? "").trim();
  if (!h) return "";
  if (httpUrl(h)) return h;
  if (/^mailto:/i.test(h)) return h;
  if (h.startsWith("#")) return h;
  if (h.startsWith("/") && !h.startsWith("//")) return h;
  return "";
}

/** True only for an absolute http(s) link to a different host than this site. */
export function isExternal(href: string | null | undefined): boolean {
  const h = httpUrl(href);
  if (!h) return false;
  try {
    return new URL(h).hostname !== SITE_HOST;
  } catch {
    return false;
  }
}
