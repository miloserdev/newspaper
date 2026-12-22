import type { Metadata } from "next";
import "./globals.css";
import { getMenu, getSite } from "@/lib/content";
import { Sidebar } from "@/components/sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { SearchProvider } from "@/components/search";
import { SectionIcon } from "@/components/icons";
import { Analytics } from "@/components/analytics";
import { toReactProps } from "@/lib/script-tags";
import { BASE_PATH } from "@/lib/base-path";
import { jsonLdString, websiteJsonLd } from "@/lib/jsonld";
import { ogImageUrl, pageUrl } from "@/lib/seo";

export function generateMetadata(): Metadata {
  const site = getSite();
  let metadataBase: URL | undefined;
  try {
    if (site.url) metadataBase = new URL(site.url);
  } catch {
    // ignore a malformed root meta url; pages still emit absolute canonical links when available
  }
  return {
    title: { default: site.title, template: `%s — ${site.title}` },
    description: site.description,
    ...(metadataBase ? { metadataBase } : {}),
    openGraph: {
      title: site.title,
      description: site.description,
      url: pageUrl("/"),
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const site = getSite();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(websiteJsonLd()) }}
        />
        <link rel="sitemap" type="application/xml" href={`${BASE_PATH}/sitemap.xml`} />
        <link rel="alternate" type="text/plain" title="llms.txt" href={`${BASE_PATH}/llms.txt`} />
        <link rel="alternate" type="text/plain" title="llms-full.txt" href={`${BASE_PATH}/llms-full.txt`} />
        <meta httpEquiv="Content-Signal" content="ai-train=no, search=yes, ai-input=yes" />
        <meta name="content-signal" content="ai-train=no, search=yes, ai-input=yes" />
        <meta name="ai-content-declaration" content="ai-train=no, search=yes, ai-input=yes" />
        {/* scripts from the root meta.json (analytics, …) */}
        {site.scripts.map((t, i) => (
          <script key={i} {...toReactProps(t.attrs)} dangerouslySetInnerHTML={t.inline ? { __html: t.inline } : undefined} />
        ))}
      </head>
      <body className="h-dvh overflow-hidden antialiased">
        <Analytics />
        <ThemeProvider>
        <SearchProvider>
          <div className="flex h-full flex-col lg:flex-row">
            <Sidebar siteName={site.title} siteIcon={<SectionIcon name={site.icon} color={site.color} className="size-5" />} items={getMenu().map((m) =>
              m.kind === "section"
                ? { kind: "section" as const, title: m.section.title, slug: m.section.slug, count: m.section.count, depth: m.section.depth, icon: <SectionIcon name={m.section.icon} color={m.section.color} className="size-4" /> }
                : m,
            )} links={site.links} />
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <main className="flex min-h-0 min-w-0 flex-1">{children}</main>
              <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-4 py-2 text-xs text-muted-foreground">
                <span>{site.title}</span>
                <nav aria-label="Footer" className="flex flex-wrap items-center gap-3">
                  {site.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="hover:text-foreground">{l.title}</a>
                  ))}
                  <a href={`${BASE_PATH}/llms.txt`} className="hover:text-foreground">llms.txt</a>
                </nav>
              </footer>
            </div>
          </div>
        </SearchProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
