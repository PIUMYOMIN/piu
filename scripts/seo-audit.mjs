import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const SITE_ORIGIN = "https://www.piueducation.org";
const PREVIEW_PORT = process.env.SEO_PREVIEW_PORT || "4173";
const PREVIEW_ORIGIN = process.env.SEO_PREVIEW_ORIGIN || `http://localhost:${PREVIEW_PORT}`;

if (process.argv[2] !== "frontend") {
  throw new Error("Usage: npm run seo:audit:frontend (SEO audits run against the frontend; the API is not an indexable website.)");
}

function run(cmd, args) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolvePromise();
      else reject(new Error(`${cmd} exited with code ${code}`));
    });
  });
}

async function readSitemap() {
  const xml = await readFile(resolve(process.cwd(), "public", "sitemap.xml"), "utf8");
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => {
    const value = match[1].replace(/&amp;/g, "&");
    const url = new URL(value);
    if (url.origin !== SITE_ORIGIN) throw new Error(`Sitemap URL uses an unexpected origin: ${value}`);
    return url;
  });
  if (urls.length === 0) throw new Error("Sitemap contains no URLs.");
  if (new Set(urls.map((url) => url.href)).size !== urls.length) throw new Error("Sitemap contains duplicate URLs.");
  if (urls.some((url) => /^\/(admission|admissions)(\/|$)/.test(url.pathname))) {
    throw new Error("Sitemap contains disabled admission URLs.");
  }
  return urls;
}

function builtPagePath(pathname) {
  const relative = pathname.replace(/^\/+/, "");
  return resolve(process.cwd(), "dist", relative, "index.html");
}

async function validateBuiltPages(urls) {
  for (const url of urls) {
    const html = await readFile(builtPagePath(url.pathname), "utf8");
    const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)/i)?.[1];
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)/i)?.[1];
    if (canonical !== url.href) throw new Error(`Canonical mismatch for ${url.pathname}: ${canonical || "missing"}`);
    if (!title?.trim()) throw new Error(`Missing title for ${url.pathname}`);
    if (!description?.trim()) throw new Error(`Missing description for ${url.pathname}`);
  }
  console.log(`Verified title, description, and canonical metadata on ${urls.length} sitemap URLs.`);
}

function selectLighthousePaths(urls) {
  const preferred = ["/", "/courses", "/news", "/faculties", "/about-us"];
  const selected = preferred.map((path) => urls.find((url) => url.pathname === path)).filter(Boolean);
  for (const prefix of ["/courses/", "/news/", "/faculties/"]) {
    const example = urls.find((url) => url.pathname.startsWith(prefix));
    if (example) selected.push(example);
  }
  for (const url of urls) {
    if (selected.length >= Number(process.env.SEO_AUDIT_MAX_URLS || 12)) break;
    if (!selected.some((item) => item.pathname === url.pathname)) selected.push(url);
  }
  return [...new Map(selected.map((url) => [url.pathname, url])).values()];
}

await run("npm", ["run", "build"]);
const urls = await readSitemap();
await validateBuiltPages(urls);

const previewCommand = `npm run preview -- --port ${PREVIEW_PORT} --strictPort`;
const lighthousePaths = selectLighthousePaths(urls);
const reportDir = `.lhci/frontend/run-${new Date().toISOString().replace(/[:.]/g, "-")}`;
await run("npx", [
  "lhci",
  "autorun",
  "--config=./lighthouserc.cjs",
  `--collect.startServerCommand=${JSON.stringify(previewCommand)}`,
  "--collect.startServerReadyPattern=Local:",
  ...lighthousePaths.map((url) => `--collect.url=${PREVIEW_ORIGIN}${url.pathname}`),
  "--collect.numberOfRuns=1",
  "--collect.settings.preset=desktop",
  `--upload.outputDir=${reportDir}`,
]);
