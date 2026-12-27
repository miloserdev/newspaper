import { getSite, type Doc } from "./content";
import { absoluteUrl, ogImageUrl, pageUrl, siteBase } from "./seo";

function owner() {
  const site = getSite();
  const external = site.links.find((l) => /^https?:\/\//i.test(l.href));
  return {
    "@type": "Organization",
    name: external?.title.replace(/^@/, "") || site.title,
    url: external?.href || siteBase() || pageUrl("/"),
  };
}

function person() {
  const site = getSite();
  const external = site.links.find((l) => /^https?:\/\//i.test(l.href));
  const base = (site.url || siteBase() || "").replace(/\/+$/, "");
  const rawName = (external?.title.replace(/^@/, "") || site.title).trim();
  const name = rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : rawName;
  return {
    "@type": "Person",
    "@id": base ? `${base}/#me` : `${pageUrl("/")}#me`,
    name,
    url: base ? `${base}/` : pageUrl("/"),
  };
}

function articleImage(doc: Doc): string | undefined {
  if (!doc.image) return undefined;
  if (/^https?:\/\//i.test(doc.image)) return doc.image;
  if (doc.image.startsWith("/")) return absoluteUrl(doc.image);
  return undefined;
}

/** WebSite node rendered once in the root layout */
export function websiteJsonLd() {
  const site = getSite();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${pageUrl("/")}#website`,
    name: site.title,
    description: site.description,
    url: pageUrl("/"),
    inLanguage: "en",
    publisher: owner(),
  };
}

/** TechArticle + BreadcrumbList for an individual document page */
export function articleJsonLd(doc: Doc) {
  const site = getSite();
  const url = pageUrl(doc.href);
  const sectionUrl = pageUrl(`/${doc.section}`);
  const description = doc.description || doc.excerpt;
  const words = doc.text ? doc.text.split(/\s+/).filter(Boolean).length : 0;
  const image = articleImage(doc) ?? ogImageUrl(doc);
  const publisher = owner();
  const author = person();

  const article: Record<string, unknown> = {
    "@type": "TechArticle",
    "@id": `${url}#article`,
    headline: doc.title,
    ...(description ? { description } : {}),
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: new Date(doc.date).toISOString(),
    dateModified: new Date(doc.updated).toISOString(),
    inLanguage: "en",
    articleSection: doc.sectionTitle,
    ...(doc.tags.length ? { keywords: doc.tags.join(", ") } : {}),
    ...(words ? { wordCount: words } : {}),
    ...(image ? { image } : {}),
    ...(site.source
      ? {
          encoding: {
            "@type": "MediaObject",
            encodingFormat: "text/markdown",
            contentUrl: `${site.source}/${doc.file}`,
          },
        }
      : {}),
    author,
    publisher,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${pageUrl("/")}#website`,
      name: site.title,
      url: pageUrl("/"),
    },
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: site.title, item: pageUrl("/") },
      { "@type": "ListItem", position: 2, name: doc.sectionTitle, item: sectionUrl },
      { "@type": "ListItem", position: 3, name: doc.title, item: url },
    ],
  };

  return { "@context": "https://schema.org", "@graph": [article, breadcrumb] };
}

/** Safe inline JSON for <script type="application/ld+json"> */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
