import { EmptyReader } from "@/components/empty-reader";
import { ArticleView } from "@/components/article";
import { AutoOpen } from "@/components/auto-open";
import { getLandingDoc, getSections } from "@/lib/content";

export function generateStaticParams() {
  return getSections().map((s) => ({ section: s.slug }));
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const slug = decodeURIComponent((await params).section);
  const doc = getLandingDoc(slug);
  if (!doc) return <EmptyReader />;
  const isIndex = doc.slug.length === 1 && doc.slug[0].toLowerCase() === "index";
  if (!isIndex) return <AutoOpen href={doc.href} />;
  return <ArticleView doc={doc} className="hidden lg:block" back={false} />;
}
