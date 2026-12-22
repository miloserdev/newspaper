import type { MetadataRoute } from "next";
import { getSite, type RobotsRule } from "@/lib/content";
import { absoluteUrl, siteBase } from "@/lib/seo";

export const dynamic = "force-static";

const DEFAULT_RULE: RobotsRule = { userAgent: "*", allow: "/" };
const CONTENT_SIGNAL = "ai-train=no, search=yes, ai-input=yes";

const withContentSignal = (rule: RobotsRule): RobotsRule => ({
  ...rule,
  other: { "Content-Signal": CONTENT_SIGNAL, ...(rule.other ?? {}) },
});

const isRule = (value: unknown): value is RobotsRule => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const rule = value as Record<string, unknown>;
  return typeof rule.userAgent === "string" || Array.isArray(rule.userAgent);
};

const asUrl = (value: string) => (/^https?:\/\//i.test(value) ? value : absoluteUrl(value));

export default function robots(): MetadataRoute.Robots {
  const config = getSite().robots;
  const rules = Array.isArray(config?.rules)
    ? config.rules.filter(isRule)
    : isRule(config?.rules)
      ? [config.rules]
      : [DEFAULT_RULE];

  const base = siteBase();
  let sitemap: string | string[] | undefined;
  if (config?.sitemap === false) {
    sitemap = undefined;
  } else if (typeof config?.sitemap === "string") {
    sitemap = asUrl(config.sitemap);
  } else if (Array.isArray(config?.sitemap)) {
    sitemap = config.sitemap.filter((value): value is string => typeof value === "string").map(asUrl);
  } else if (base) {
    sitemap = absoluteUrl("/sitemap.xml");
  }

  const host =
    config?.host === false
      ? undefined
      : typeof config?.host === "string"
        ? config.host
        : base || undefined;

  return {
    rules: (rules.length ? rules : [DEFAULT_RULE]).map(withContentSignal),
    ...(sitemap ? { sitemap } : {}),
    ...(host ? { host } : {}),
  };
}
