import { getSections, getSite } from "@/lib/content";
import { absoluteUrl, pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** Markdown representation of the homepage for agents and content negotiation */
export function GET() {
  const site = getSite();
  const lines = [
    `# ${site.title}`,
    "",
    `> ${site.description}`,
    "",
    `Canonical: ${pageUrl("/")}`,
    `Index: ${absoluteUrl("/llms.txt")}`,
    `Full text: ${absoluteUrl("/llms-full.txt")}`,
    "",
    "## Sections",
    "",
    ...getSections().map(
      (s) => `- [${s.title}](${pageUrl(`/${s.slug}`)})${s.description ? ` — ${s.description}` : ""}`,
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=60",
    },
  });
}
