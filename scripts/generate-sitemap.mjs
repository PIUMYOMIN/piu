import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const SITE_ORIGIN = "https://www.piueducation.org";
const API_URL = (process.env.SEO_API_URL || process.env.VITE_API_URL || "https://api.piueducation.org/api/v1").replace(/\/$/, "");
const ROUTE_CACHE = resolve(process.cwd(), "node_modules", ".cache", "piu-seo-routes.json");
const apiErrors = [];

const staticRoutes = [
  ["/", "Phaung Daw Oo International University", "Discover academics, admissions, news, and student life at Phaung Daw Oo International University."],
  ["/about-us", "About Us", "Learn the history, mission, and vision of Phaung Daw Oo International University."],
  ["/campus", "Campus", "Explore the PIU campus experience in Mandalay, Myanmar."],
  ["/president-of-piu", "President of PIU", "Read about the founder president and educational vision behind Phaung Daw Oo International University."],
  ["/faculties", "Faculties", "Meet the faculty members and academic leaders at PIU."],
  ["/courses", "Courses", "Browse undergraduate, diploma, certificate, and advanced programs offered by PIU."],
  ["/news", "News & Events", "Stay up to date with PIU news, announcements, and campus events."],
  ["/gallery", "Gallery", "View photos and moments from PIU programs, campus life, and events."],
  ["/contact-us", "Contact Us", "Get in touch with Phaung Daw Oo International University in Mandalay."],
].map(([path, title, description]) => ({ path, title, description, canonicalPath: path }));

function stripHtml(value = "") {
  return String(value)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value, max = 160) {
  const text = stripHtml(value);
  return text.length > max ? `${text.slice(0, max - 3).trim()}...` : text;
}

function absoluteImage(image) {
  if (!image) return `${SITE_ORIGIN}/assets/logo.png`;
  try {
    return new URL(image, `${SITE_ORIGIN}/`).toString();
  } catch {
    return `${SITE_ORIGIN}/assets/logo.png`;
  }
}

function validLastmod(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? undefined : date.toISOString().slice(0, 10);
}

async function fetchJson(path) {
  const response = await fetch(`${API_URL}${path}`, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  return response.json();
}

function listFrom(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

async function fetchPages(path) {
  const records = [];
  for (let page = 1; page <= 100; page += 1) {
    const payload = await fetchJson(`${path}?page=${page}&per_page=100`);
    records.push(...listFrom(payload));
    const lastPage = Number(payload?.last_page || payload?.data?.last_page || page);
    if (!lastPage || page >= lastPage) break;
  }
  return records;
}

async function optional(name, request) {
  try {
    return await request();
  } catch (error) {
    apiErrors.push(`${name}: ${error.message}`);
    console.warn(`SEO sitemap: could not load ${name}: ${error.message}`);
    return [];
  }
}

function makeArticleSchema(record, canonicalUrl, image) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: record.title,
    description: truncate(record.excerpt || record.body),
    datePublished: record.created_at || undefined,
    dateModified: record.updated_at || record.created_at || undefined,
    image: image ? [image] : undefined,
    mainEntityOfPage: canonicalUrl,
    publisher: { "@id": `${SITE_ORIGIN}/#organization` },
  };
}

const [courses, news, teams] = await Promise.all([
  optional("courses", () => fetchPages("/courses")),
  optional("news", () => fetchPages("/news")),
  optional("faculty profiles", () => fetchJson("/team").then(listFrom)),
]);

if (apiErrors.length && process.env.SEO_ALLOW_STATIC_FALLBACK !== "true") {
  throw new Error(`Could not build a complete SEO sitemap. Check the public API or set SEO_ALLOW_STATIC_FALLBACK=true for an offline build. ${apiErrors.join("; ")}`);
}

const routes = [...staticRoutes];
const addRoute = (route) => {
  if (route.path && !routes.some((existing) => existing.path === route.path)) routes.push(route);
};

for (const course of courses) {
  if (!course?.slug || course.is_active === false) continue;
  const path = `/courses/${encodeURIComponent(course.slug)}`;
  addRoute({
    path,
    title: course.title || "Course Details",
    description: truncate(course.description || course.requirement || "Explore course details at PIU."),
    canonicalPath: path,
    image: absoluteImage(course.image_url || course.image),
    type: "article",
    lastmod: validLastmod(course.updated_at),
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Course",
      name: course.title,
      description: truncate(course.description || course.requirement),
      provider: { "@id": `${SITE_ORIGIN}/#organization` },
      url: `${SITE_ORIGIN}${path}`,
    },
  });
}

for (const item of news) {
  if (!item?.slug || item.is_active === false) continue;
  const path = `/news/${encodeURIComponent(item.slug)}`;
  const image = item.image ? absoluteImage(item.image) : undefined;
  addRoute({
    path,
    title: item.title || "News Details",
    description: truncate(item.excerpt || item.body || "Read the latest PIU announcements, updates, and stories."),
    canonicalPath: path,
    image,
    type: "article",
    lastmod: validLastmod(item.updated_at),
    structuredData: makeArticleSchema(item, `${SITE_ORIGIN}${path}`, image),
  });
}

for (const person of teams) {
  if (!person?.slug || person.is_active === false) continue;
  const path = `/faculties/${encodeURIComponent(person.slug)}`;
  const image = person.profile ? absoluteImage(person.profile) : undefined;
  const description = truncate(person.description || person.position?.name || "Meet the PIU faculty and academic team.");
  const profileRoute = {
    path,
    title: person.name || "Faculty Profile",
    description,
    canonicalPath: path,
    image,
    type: "profile",
    lastmod: validLastmod(person.updated_at),
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Person",
      name: person.name,
      description,
      jobTitle: person.position?.name || undefined,
      image,
      worksFor: { "@id": `${SITE_ORIGIN}/#organization` },
      url: `${SITE_ORIGIN}${path}`,
    },
  };
  addRoute(profileRoute);

  // Keep legacy /team links working while consolidating their search signals.
  if (person.slug === "vennayaka") {
    addRoute({ ...profileRoute, path: `/team/${encodeURIComponent(person.slug)}`, canonicalPath: path });
  }
}

if (!routes.some((route) => route.path === "/team/vennayaka")) {
  addRoute({
    path: "/team/vennayaka",
    title: "Ven Nayaka | PIU Leadership",
    description: "Meet Ven Nayaka and learn about his role in Phaung Daw Oo International University.",
    canonicalPath: "/faculties/vennayaka",
  });
}

function xmlEscape(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

const sitemapRoutes = routes.filter((route) => !route.path.startsWith("/team/"));
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapRoutes.map((route) => [
    "  <url>",
    `    <loc>${xmlEscape(`${SITE_ORIGIN}${route.canonicalPath}`)}</loc>`,
    route.lastmod ? `    <lastmod>${route.lastmod}</lastmod>` : null,
    "  </url>",
  ].filter(Boolean).join("\n")),
  "</urlset>",
  "",
].join("\n");

await writeFile(resolve(process.cwd(), "public", "sitemap.xml"), xml, "utf8");
await mkdir(resolve(process.cwd(), "node_modules", ".cache"), { recursive: true });
await writeFile(ROUTE_CACHE, JSON.stringify(routes, null, 2), "utf8");
console.log(`SEO sitemap generated with ${sitemapRoutes.length} canonical public URLs.`);
