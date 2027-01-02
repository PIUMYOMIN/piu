# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Search metadata and sitemap

Production builds fetch active courses, published news, and active faculty profiles from `https://api.piueducation.org/api/v1`. The build regenerates `public/sitemap.xml` and writes route-specific HTML metadata under `dist/`, so direct public URLs have their canonical URL, title, description, social preview tags, and structured data before React loads. If building against another API, set `SEO_API_URL` to its `/api/v1` base URL.

If the public API is unavailable, the build stops rather than shipping a sitemap that silently omits dynamic pages. For an offline static-only build, set `SEO_ALLOW_STATIC_FALLBACK=true`; dynamic URLs will be omitted from that build.

Run `npm run seo:audit:frontend` to build the site, verify title/description/canonical metadata for every sitemap URL, and run Lighthouse on representative public pages. Audit reports are written to a timestamped directory under `.lhci/frontend/`.
