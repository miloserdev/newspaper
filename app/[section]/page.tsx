import type { Metadata } from "next";
import { EmptyReader } from "@/components/empty-reader";
import { ArticleView } from "@/components/article";
import { AutoOpen } from "@/components/auto-open";
import { getLandingDoc, getSection, getSections } from "@/lib/content";
import { pageUrl } from "@/lib/seo";

export function generateStaticParams() {
  return getSections().map((s) => ({ section: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const slug = decodeURIComponent((await params).section);
  const section = getSection(slug);
  if (!section) return {};
  const url = pageUrl(`/${section.slug}`);
  return {
    title: section.title,
    description: section.description || undefined,
    alternates: { canonical: url },
    openGraph: { title: section.title, description: section.description || undefined, url },
  };
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const slug = decodeURIComponent((await params).section);
  const section = getSection(slug);
  const doc = getLandingDoc(slug);
  if (!doc) {
    return (
      <>
        <h1 className="sr-only">{section?.title ?? slug}</h1>
        <EmptyReader />
      </>
    );
  }
  const isIndex = doc.slug.length === 1 && doc.slug[0].toLowerCase() === "index";
  if (!isIndex) {
    return (
      <>
        <h1 className="sr-only">{section?.title ?? doc.title}</h1>
        <AutoOpen href={doc.href} />
      </>
    );
  }
  return <ArticleView doc={doc} className="hidden lg:block" back={false} />;
}
