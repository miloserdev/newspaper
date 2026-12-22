import { ImageResponse } from "next/og";
import { getDocs, getSection, getSite, type Doc } from "@/lib/content";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

const WIDTH = 1200;
const HEIGHT = 630;

const dec = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

function findDoc(segments: string[]): Doc | undefined {
  if (segments[segments.length - 1] !== "og.png") return undefined;
  const wanted = segments.slice(0, -1).join("/");
  return getDocs().find((d) => [d.section, ...d.slug].join("/") === wanted);
}

function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

export function generateStaticParams() {
  const defaultRoute = { path: ["default.png"] };
  const docs = getDocs().map((doc) => ({
    path: [...[doc.section, ...doc.slug].map((s) => s), "og.png"],
  }));
  return [defaultRoute, ...docs];
}

export async function GET(_: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: raw } = await ctx.params;
  const segments = raw.map(dec);
  const isDefault = segments.length === 1 && segments[0] === "default.png";
  const doc = isDefault ? undefined : findDoc(segments);
  if (!isDefault && !doc) return new Response("Not found", { status: 404 });

  const site = getSite();
  const accent = (doc && getSection(doc.section)?.color) || "#22d3ee";
  const title = doc ? doc.title : site.title;
  const description = truncate(doc ? doc.description || doc.excerpt : site.description, 190);
  const tags = doc ? doc.tags.slice(0, 4) : [];
  const displayUrl = pageUrl(doc?.href ?? "/").replace(/^https?:\/\//, "");
  const titleSize = doc ? (title.length > 90 ? 46 : title.length > 60 ? 54 : 64) : 78;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px 56px",
          backgroundColor: "#0b1220",
          color: "#e2e8f0",
          fontFamily: "sans-serif",
          borderBottom: `12px solid ${accent}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 46,
                height: 46,
                borderRadius: 12,
                backgroundColor: accent,
                color: "#0b1220",
                fontSize: 28,
                fontWeight: 700,
                marginRight: 16,
              }}
            >
              §
            </div>
            <span style={{ fontSize: 28, fontWeight: 600, color: "#f8fafc" }}>{site.title}</span>
          </div>
          <span style={{ fontSize: 23, color: "#94a3b8" }}>{doc ? doc.sectionTitle : "documentation"}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
          <div
            style={{
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.14,
              letterSpacing: "-0.02em",
              color: "#f8fafc",
            }}
          >
            {title}
          </div>
          {description ? (
            <div style={{ fontSize: 27, lineHeight: 1.35, color: "#cbd5e1", marginTop: 22 }}>{description}</div>
          ) : null}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {tags.map((tag) => (
              <span
                key={tag}
                style={{
                  marginRight: 12,
                  padding: "6px 14px",
                  borderRadius: 999,
                  border: "1px solid #334155",
                  backgroundColor: "#0f172a",
                  fontSize: 21,
                  color: "#cbd5e1",
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
          <span style={{ fontSize: 21, color: "#94a3b8" }}>{displayUrl}</span>
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT },
  );
}
