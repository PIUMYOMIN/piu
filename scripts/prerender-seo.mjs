import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const SITE_ORIGIN = "https://www.piueducation.org";
const routesFile = resolve(process.cwd(), "node_modules", ".cache", "piu-seo-routes.json");
const distDir = resolve(process.cwd(), "dist");
const sourceHtml = await readFile(resolve(distDir, "index.html"), "utf8");
const routes = JSON.parse(await readFile(routesFile, "utf8"));

function escapeHtml(value = "") {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

function setMeta(html, attribute, key, content) {
  const escaped = escapeHtml(content);
  const pattern = new RegExp(`<meta\\s+${attribute}=["']${key}["'][^>]*>`, "i");
  const tag = `<meta ${attribute}="${key}" content="${escaped}" />`;
  return pattern.test(html) ? html.replace(pattern, () => tag) : html.replace("</head>", `  ${tag}\n  </head>`);
}

function setCanonical(html, href) {
  const tag = `<link rel="canonical" href="${escapeHtml(href)}" />`;
  return /<link\s+rel=["']canonical["'][^>]*>/i.test(html)
    ? html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, () => tag)
    : html.replace("</head>", `  ${tag}\n  </head>`);
}

function setStructuredData(html, data) {
  if (!data) return html;
  const tag = `<script type="application/ld+json" data-seo-structured-data="true">${safeJson(data)}</script>`;
  return html.replace("</head>", `  ${tag}\n  </head>`);
}

function pageHtml(route) {
  const title = route.title?.includes("Phaung Daw Oo International University")
    ? route.title
    : `${route.title || "Phaung Daw Oo International University"} | Phaung Daw Oo International University`;
  const canonical = new URL(route.canonicalPath || route.path, SITE_ORIGIN).toString();
  const image = route.image || `${SITE_ORIGIN}/pwa-icon-512.png`;
  let html = sourceHtml.replace(/<title>[^<]*<\/title>/i, () => `<title>${escapeHtml(title)}</title>`);
  html = setMeta(html, "name", "description", route.description || "Explore Phaung Daw Oo International University in Mandalay, Myanmar.");
  html = setMeta(html, "name", "robots", "index,follow");
  html = setMeta(html, "property", "og:site_name", "Phaung Daw Oo International University");
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", route.description || "Explore Phaung Daw Oo International University in Mandalay, Myanmar.");
  html = setMeta(html, "property", "og:type", route.type || "website");
  html = setMeta(html, "property", "og:url", canonical);
  html = setMeta(html, "property", "og:image", image);
  html = setMeta(html, "name", "twitter:card", "summary_large_image");
  html = setMeta(html, "name", "twitter:title", title);
  html = setMeta(html, "name", "twitter:description", route.description || "Explore Phaung Daw Oo International University in Mandalay, Myanmar.");
  html = setMeta(html, "name", "twitter:image", image);
  html = setCanonical(html, canonical);
  return setStructuredData(html, route.structuredData);
}

for (const route of routes) {
  const html = pageHtml(route);
  if (route.path === "/") {
    await writeFile(resolve(distDir, "index.html"), html, "utf8");
    continue;
  }
  const output = resolve(distDir, route.path.replace(/^\/+/, ""), "index.html");
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, html, "utf8");
}

let notFoundHtml = sourceHtml.replace(/<title>[^<]*<\/title>/i, () => "<title>Page Not Found | Phaung Daw Oo International University</title>");
notFoundHtml = setMeta(notFoundHtml, "name", "robots", "noindex,nofollow");
notFoundHtml = notFoundHtml.replace(/<link\s+rel=["']canonical["'][^>]*>/i, "");
notFoundHtml = notFoundHtml.replace(/<meta\s+property=["']og:url["'][^>]*>/i, "");
await writeFile(resolve(distDir, "404.html"), notFoundHtml, "utf8");
console.log(`Generated route-specific HTML metadata for ${routes.length} public routes.`);
