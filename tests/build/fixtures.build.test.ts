import { test, before } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/**
 * Renders the representative vaults with the real static export and checks the generated site.
 * Slow (a full `next build`), so it is a separate script: `npm run test:build`.
 */
const root = path.resolve(import.meta.dirname, "../..");
const out = path.join(root, ".fixture-out/basic");
const read = (f: string) => fs.readFileSync(path.join(out, f), "utf8");
const hrefs = (html: string) => [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

before(() => {
  fs.rmSync(out, { recursive: true, force: true });
  const r = spawnSync("npx", ["next", "build"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, CONTENT_DIR: "fixtures/basic", STATIC_EXPORT: "1", BASE_PATH: "/fx", EXPORT_DIR: ".fixture-out/basic" },
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("every post and section of the awkward vault becomes a page", () => {
  for (const f of [
    "index.html",
    "handbook/index.html",
    "handbook/setup/index.html",
    "news/2026/index.html", // folder URL without a document of its own
    "news/2026/launch/index.html", // folder 2026 stays in the URL
    "news/old post/index.html", // "(archive)" group is not part of the URL
    "notes-ru/Привет мир/index.html", // cyrillic + space
    "nested-ru/глубоко/index.html", // section nested inside another section
    "tag/project~alpha/index.html", // a tag with a slash
    "tag/заметка/index.html",
    "404.html",
  ]) assert.ok(fs.existsSync(path.join(out, f)), `missing ${f}`);
});

test("relative links between posts are rewritten to site URLs", () => {
  const links = hrefs(read("handbook/index.html"));
  assert.ok(links.includes("/fx/handbook/setup/"), "./setup.md");
  assert.ok(links.includes("/fx/news/2026/launch/#intro"), "../news/2026/launch.md#intro");
  assert.ok(links.includes("/fx/news/old%20post/"), "<../news/(archive)/old post.md>");
  assert.ok(!links.includes("setup"), "extension-less relative link must be rewritten too");
  const anchors = [...read("handbook/index.html").matchAll(/<a\b[^>]*href="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(!anchors.some((l) => l.endsWith(".md")), "no content link may keep a .md target");
});

test("wikilinks, embeds and images resolve under the base path", () => {
  const setup = read("handbook/setup/index.html");
  assert.ok(hrefs(setup).includes("/fx/news/2026/launch/"), "[[Launch]]");
  assert.ok(hrefs(setup).some((l) => decodeURIComponent(l) === "/fx/notes-ru/Привет мир/"), "[[Привет мир]]");
  assert.match(setup, /src="\/fx\/files\/handbook\/img\/diagram\.svg"/);
  assert.ok(fs.existsSync(path.join(out, "files/handbook/img/diagram.svg")));
});

test("search index and feed pages are generated and contain the posts", () => {
  const index = fs.readFileSync(path.join(out, "data/search-index.json"), "utf8");
  assert.ok(index.includes("Handbook home") && index.includes("Глубоко"));
  const feed = JSON.parse(read("data/feed/all/0.json")) as { total: number };
  assert.equal(feed.total, 6);
});

test("site metadata comes from the vault's root meta.json", () => {
  const home = read("index.html");
  assert.match(home, /<title>Fixture Basic<\/title>/);
  assert.ok(hrefs(home).includes("https://example.com"));
});

test("pages use semantic landmarks, a single h1 and content-signal metadata", () => {
  for (const f of ["index.html", "handbook/index.html", "handbook/setup/index.html", "tag/project~alpha/index.html"]) {
    const html = read(f);
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `exactly one h1 in ${f}`);
    assert.match(html, /<footer\b/, `footer in ${f}`);
    assert.match(html, /Content-Signal/, `content signal in ${f}`);
  }
  assert.match(read("index.html"), /<link rel="alternate" type="text\/markdown" href="https:\/\/example\.com\/fx\/index\.md"/);
  assert.match(read("robots.txt"), /Content-Signal: ai-train=no, search=yes, ai-input=yes/);
  assert.ok(fs.existsSync(path.join(out, "index.md")), "missing index.md");
  assert.match(read("index.md"), /^# Fixture Basic/);
});

test("pages expose canonical, Open Graph and JSON-LD metadata; llms-full.txt is generated", () => {
  const setup = read("handbook/setup/index.html");
  const head = setup.match(/<head>([\s\S]*?)<\/head>/)![1];
  assert.match(head, /<link rel="canonical" href="https:\/\/example\.com\/fx\/handbook\/setup\/"/);
  assert.match(head, /<meta property="og:type" content="article"/);
  assert.match(head, /<link rel="alternate" type="text\/plain" title="llms-full\.txt" href="\/fx\/llms-full\.txt"/);
  assert.match(setup, /<script type="application\/ld\+json">[^<]*"@type":"TechArticle"/);
  assert.match(setup, /<script type="application\/ld\+json">[^<]*"author":\{"@type":"Person","@id":"https:\/\/example\.com\/#me","name":"Example","url":"https:\/\/example\.com\/"\}/);
  assert.match(setup, /<script type="application\/ld\+json">[^<]*"@type":"BreadcrumbList"/);
  assert.ok(fs.existsSync(path.join(out, "llms-full.txt")), "missing llms-full.txt");
  const full = read("llms-full.txt");
  assert.ok(full.includes("Setup") && full.includes("https://example.com/fx/handbook/setup/"));
});

test("scripts from the root meta.json land in the <head> of every page (analytics)", () => {
  for (const f of ["index.html", "handbook/setup/index.html", "news/2026/launch/index.html", "404.html"]) {
    const head = read(f).match(/<head>([\s\S]*?)<\/head>/)![1];
    assert.match(head, /<script[^>]*data-goatcounter="https:\/\/example\.goatcounter\.com\/count"[^>]*>/, `goatcounter in ${f}`);
    assert.match(head, /src="\/\/gc\.zgo\.at\/count\.js"/, `src in ${f}`);
    assert.match(head, /<script[^>]*src="https:\/\/example\.com\/obj\.js"[^>]*data-site="fx"|<script[^>]*data-site="fx"[^>]*src="https:\/\/example\.com\/obj\.js"/, `object form in ${f}`);
  }
});
