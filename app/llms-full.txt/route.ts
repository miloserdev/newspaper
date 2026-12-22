import { getDocs, getSite, lastUpdated } from "@/lib/content";
import { preprocess } from "@/lib/markdown";
import { absoluteUrl, pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

function absoluteLinks(md: string): string {
  return md.replace(/\]\((\/(?!\/)[^)\s#?]*)([?#][^)\s]*)?\)/g, (_m, path: string, tail = "") => {
    const url = path.startsWith("/files/") ? absoluteUrl(path) : pageUrl(path);
    return `](${url}${tail})`;
  });
}

/** One plain-text corpus of every note, for LLM ingestion and retrieval. */
export function GET() {
  const site = getSite();
  const docs = getDocs()
    .slice()
    .sort((a, b) =>
      a.sectionTitle.localeCompare(b.sectionTitle) ||
      a.href.localeCompare(b.href),
    );

  const out: string[] = [
    `# ${site.title} — full text for AI/LLM ingestion`,
    "",
    `> ${site.description}`,
    "",
    `Site: ${pageUrl("/")}`,
    `Index: ${absoluteUrl("/llms.txt")}`,
    `Notes: ${docs.length}`,
    `Last updated: ${new Date(lastUpdated() || Date.now()).toISOString()}`,
    "",
    "Each note below is standalone. The canonical HTML URL and source Markdown path are listed for citation; links in Markdown are absolute.",
    "",
  ];

  for (const doc of docs) {
    const body = absoluteLinks(preprocess(doc.body, doc)).trim();
    out.push(
      "---",
      "",
      `# ${doc.title}`,
      "",
      `- Canonical URL: ${pageUrl(doc.href)}`,
      `- Description: ${doc.description || doc.excerpt}`,
      `- Section: ${doc.sectionTitle}`,
      `- Tags: ${doc.tags.join(", ") || "(none)"}`,
      `- Published: ${new Date(doc.date).toISOString()}`,
      `- Updated: ${new Date(doc.updated).toISOString()}`,
      ...(site.source ? [`- Source Markdown: ${site.source}/${doc.file}`] : []),
      "",
      body,
      "",
    );
  }

  return new Response(out.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=60",
    },
  });
}
