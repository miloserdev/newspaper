import type { MetadataRoute } from "next";
import {
  getAllTags,
  getDocs,
  getLandingDoc,
  getSections,
  lastUpdated,
  tagSlug,
  type Doc,
} from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

type Entry = MetadataRoute.Sitemap[number];

const isIndex = (doc: Doc) => doc.slug.length === 1 && doc.slug[0].toLowerCase() === "index";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = new Map<string, Entry>();
  const add = (url: string, lastModified: Date, priority: number, changeFrequency: Entry["changeFrequency"]) => {
    if (!entries.has(url)) entries.set(url, { url, lastModified, priority, changeFrequency });
  };

  add(absoluteUrl("/"), new Date(lastUpdated() || Date.now()), 1, "daily");

  for (const doc of getDocs()) {
    // an index document is served at its section URL, which is added below
    if (isIndex(doc)) continue;
    add(absoluteUrl(doc.href), new Date(doc.updated), 0.8, "monthly");
  }

  for (const section of getSections()) {
    const landing = getLandingDoc(section.slug);
    if (!landing || !isIndex(landing)) continue;
    add(absoluteUrl(`/${section.slug}`), new Date(landing.updated), 0.7, "monthly");
  }

  for (const tag of getAllTags()) {
    const slug = encodeURIComponent(tagSlug(tag));
    const docs = getDocs().filter((doc) => doc.tags.some((t) => tagSlug(t) === tagSlug(tag)));
    const updated = docs.reduce((max, doc) => Math.max(max, doc.updated), 0);
    add(absoluteUrl(`/tag/${slug}`), new Date(updated || Date.now()), 0.5, "weekly");
  }

  return [...entries.values()];
}
