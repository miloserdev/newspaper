import { getSite } from "./content";

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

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
export function absoluteUrl(path: string): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  const base = siteBase();
  const prefix = base + (BASE_PATH && !base.endsWith(BASE_PATH) ? BASE_PATH : "");
  if (suffix === "/") return prefix || "/";
  return `${prefix}${suffix}`;
}
