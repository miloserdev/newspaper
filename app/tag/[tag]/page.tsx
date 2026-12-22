import type { Metadata } from "next";
import { getAllTags, getSite, tagSlug } from "@/lib/content";
import { pageUrl } from "@/lib/seo";
import { queryFeed } from "@/lib/feed";
import { Feed } from "@/components/feed";
import { EmptyReader } from "@/components/empty-reader";

const tagFromSlug = (slug: string) => getAllTags().find((t) => tagSlug(t) === slug) ?? slug;

export function generateStaticParams() {
  // `output: export` needs at least one route, even when no post has tags
  const tags = getAllTags().map((t) => ({ tag: tagSlug(t) }));
  return tags.length ? tags : [{ tag: "_none" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const slug = decodeURIComponent((await params).tag);
  const tag = tagFromSlug(slug);
  const title = `#${tag}`;
  const description = `Notes tagged #${tag}: ${getSite().description}`;
  const url = pageUrl(`/tag/${encodeURIComponent(tagSlug(tag))}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
  };
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const slug = decodeURIComponent((await params).tag);
  const tag = tagFromSlug(slug);
  const { items, total } = queryFeed({ tag });
  return (
    <>
      <h1 className="sr-only">#{tag}</h1>
      <Feed title={`#${tag}`} scope={{ tag }} initial={items} total={total} />
      <EmptyReader />
    </>
  );
}
