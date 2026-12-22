import type { Metadata } from "next";
import { getHomeLanding, getRootIndex, getSite } from "@/lib/content";
import { absoluteUrl, ogImageUrl, pageUrl } from "@/lib/seo";
import { queryFeed } from "@/lib/feed";
import { Feed } from "@/components/feed";
import { EmptyReader } from "@/components/empty-reader";
import { ArticleView } from "@/components/article";
import { AutoOpen } from "@/components/auto-open";

export function generateMetadata(): Metadata {
  const site = getSite();
  const url = pageUrl("/");
  return {
    title: { absolute: site.title },
    description: site.description,
    alternates: { canonical: url, types: { "text/markdown": absoluteUrl("/index.md") } },
    openGraph: {
      title: site.title,
      description: site.description,
      url,
      siteName: site.title,
      type: "website",
      images: [{ url: ogImageUrl(), width: 1200, height: 630, alt: site.title, type: "image/png" }],
    },
    twitter: {
      card: "summary_large_image",
      title: site.title,
      description: site.description,
      images: [{ url: ogImageUrl(), alt: site.title }],
    },
  };
}

/** Home: global feed. On the right — index.md from the contentDir root, otherwise the first article, otherwise the splash screen */
export default function Home() {
  const site = getSite();
  const rootIndex = getRootIndex();
  const { items, total } = queryFeed({});
  const landing = rootIndex ? undefined : getHomeLanding();
  return (
    <>
      <Feed title="All posts" description={site.description} scope={{}} initial={items} total={total} />
      {rootIndex ? (
        <ArticleView doc={rootIndex} className="hidden lg:block" back={false} />
      ) : landing ? (
        <>
          <h1 className="sr-only">{site.title}</h1>
          <AutoOpen href={landing.href} />
        </>
      ) : (
        <>
          <h1 className="sr-only">{site.title}</h1>
          <EmptyReader />
        </>
      )}
    </>
  );
}
