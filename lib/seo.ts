import { getSite, type Doc } from "./content";

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
const TRAILING_SLASH = process.env.NEXT_PUBLIC_TRAILING_SLASH === "1";

/** Absolute site base: root meta.json `url`, $SITE_URL, or the origin of the first external menu link */
export function siteBase(): string {
  const site = getSite();
  const explicit = (site.url || process.env.SITE_URL || "").trim().replace(/\/+$/, "");
  if (explicit) return explicit;

  for (const { href } of site.links) {
    try {
      const u = new URL(href);
      if (u.protocol === "http:" || u.protocol === "https:") return u.origin;
    } catch {
      // not an absolute URL
    }
  }
  return "";
}

/** Absolute URL for a site path, including the deployment base path (`/docs`) */
export function absoluteUrl(path: string, trailingSlash = false): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  const base = siteBase();
  const prefix = base + (BASE_PATH && !base.endsWith(BASE_PATH) ? BASE_PATH : "");
  const addSlash = (url: string) => (trailingSlash && !url.endsWith("/") ? `${url}/` : url);
  if (suffix === "/") return addSlash(prefix || "/");
  return addSlash(`${prefix}${suffix}`);
}

/** URL of a rendered page, using the trailing-slash form when the deployment requires it */
export function pageUrl(path: string): string {
  return absoluteUrl(path, TRAILING_SLASH);
}

/** Static Open Graph / Twitter card image path for a document, or the site default */
export function ogImagePath(doc?: Doc): string {
  if (!doc) return "/og/default.png";
  const segments = [doc.section, ...doc.slug].map((s) => encodeURIComponent(s));
  return `/og/${segments.join("/")}/og.png`;
}

/** Absolute Open Graph / Twitter card image URL */
export function ogImageUrl(doc?: Doc): string {
  return absoluteUrl(ogImagePath(doc));
}
