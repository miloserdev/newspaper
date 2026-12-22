import { notFound } from "next/navigation";
import { getDoc, getDocs, getFolderLanding, getFolderParams, getSite } from "@/lib/content";
import { absoluteUrl, pageUrl } from "@/lib/seo";
import { ArticleView } from "@/components/article";
import { AutoOpen } from "@/components/auto-open";

type P = { section: string; slug: string[] };
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

export function generateStaticParams() {
  return [...getDocs(), ...getFolderParams()].map((d) => ({ section: d.section, slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<P> }) {
  const p = await params;
  const doc = getDoc(dec(p.section), p.slug.map(dec));
  if (!doc) return {};
  const site = getSite();
  const url = pageUrl(doc.href);
  const description = doc.description || doc.excerpt || undefined;
  const image = doc.image
    ? /^https?:\/\//i.test(doc.image)
      ? doc.image
      : doc.image.startsWith("/")
        ? absoluteUrl(doc.image)
        : undefined
    : undefined;
  const source = site.source ? `${site.source}/${doc.file}` : undefined;
  return {
    title: doc.title,
    description,
    keywords: doc.tags.length ? doc.tags : undefined,
    alternates: {
      canonical: url,
      ...(source ? { types: { "text/markdown": source } } : {}),
    },
    openGraph: {
      title: doc.title,
      description,
      url,
      siteName: site.title,
      type: "article",
      publishedTime: new Date(doc.date).toISOString(),
      modifiedTime: new Date(doc.updated).toISOString(),
      tags: doc.tags,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: "summary",
      title: doc.title,
      description,
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<P> }) {
  const p = await params;
  const section = dec(p.section);
  const slug = p.slug.map(dec);
  const doc = getDoc(section, slug);
  if (doc) return <ArticleView doc={doc} />;

  const landing = getFolderLanding(section, slug);
  if (!landing) notFound();

  const isFolderIndex = landing.slug.length === slug.length + 1 && landing.slug[landing.slug.length - 1].toLowerCase() === "index";
  if (isFolderIndex) return <ArticleView doc={landing} className="hidden lg:block" back={false} />;
  return <AutoOpen href={landing.href} />;
}
