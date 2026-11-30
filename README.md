# Celestial Synthesis Website

Company website built with Nuxt 3 and Nuxt Content.

## Current pages

- `/` Home
- `/about` About Us
- `/products` Product list
- `/contact` Contact

## Content structure

- `content/pages/home.md` Home page content and SEO metadata
- `content/products/*.md` Product entries and external destinations used by `/products`

## Main UI structure

- `layouts/default.vue` Global layout shell
- `components/layout/header.vue` Site header
- `components/layout/logo.vue` Company logo block
- `components/navigation/mainMenu.vue` Main navigation
- `components/layout/footer.vue` Footer and quick links

## Run locally

1. Install dependencies:

  ```bash
  npm install
  ```

2. Start development server:

  ```bash
  npm run dev
  ```

3. Build for production:

  ```bash
  npm run build
  ```

## End-to-end checks

Run the Playwright regression suite:

```bash
npm run test:e2e
```

Open Playwright UI mode:

```bash
npm run test:e2e:ui
```

## Lighthouse, SEO, and GEO audits

The local audit workflow follows Solent Chem's setup. Use Node 22.18+, Playwright Chromium, and `uv` for GEO Optimizer. Docker Compose is needed for SEOnaut.

```bash
npm ci
npx playwright install chromium
npm run audit:tools:setup
npm run build
HOST=0.0.0.0 PORT=3000 npm start
```

Run the audits from a second terminal while the production build is serving.

| Command | Coverage and report |
| --- | --- |
| `npm run audit:performance` | Sequential Lighthouse 13.6 mobile and desktop checks for Performance, Accessibility, Best Practices, and SEO. Reports in `.audit-output/performance/`. |
| `npm run audit:unlighthouse` | Mobile Lighthouse SEO on every page in `/sitemap.xml`, with a 100/100 budget. Dashboard and CI JSON in `.audit-output/unlighthouse/`. |
| `npm run audit:geo` | GEO Optimizer 4.20.0 v2 scores for server-rendered sitemap pages, using a bounded local HTML snapshot. Report at `.audit-output/geo.json`. |
| `npm run audit:seo` | Start the local SEOnaut dashboard at `http://127.0.0.1:9003/` with a private MySQL database. |
| `npm run audit:seo:crawl` | Follow internal links and export SEOnaut issues and page data as HTML and CSV. |
| `npm run audit:seo:stop` | Stop the audit containers and retain their history. Use `npm run audit:seo:status` to check the stack. |

Use `AUDIT_OUTPUT_DIR=.audit-output/before` or `.audit-output/after` to keep comparison runs. `BASE_URL` defaults to `http://127.0.0.1:3000`. `AUDIT_PATHS=/,/about` restricts the sitemap-based checks. Use `LIGHTHOUSE_RUNS=3` for median timings and `LIGHTHOUSE_DEVICES=mobile` to focus on mobile.

If Chromium returns a browser error such as `NO_FCP`, set `CHROME_PATH` to a working Chrome or Chromium executable. Use the same executable for before and after measurements.

SEOnaut reaches the app at `http://host.docker.internal:3000/`. For a different port, set `SEO_CRAWL_URL` to the corresponding Docker host URL. The local account is `audit@celestial.example`, with its generated password in `.env.audit`. Its crawl follows local links and assets. The sitemap-based checks cover canonical URLs separately.

The audit tools and reports live outside the site build. Unlighthouse's dependency tree has npm advisories, including in browser tooling. Its runner uses the installed Playwright Chromium. Lighthouse measures local lab performance. GEO is a readiness score based on the site's HTML and discovery files. Production hosting, indexing, and AI citations require separate observation.

See the [local audit comparison](docs/seo-geo-review.md) for the measured results.

## Content editing (Decap)

Decap config lives at `public/admin/config.yml`.

Current editable collections:

- Home page (`content/pages/home.md`)
- Products (`content/products/*.md`). Add a full HTTP or HTTPS URL to link to the product website. Entries without a URL appear as informational cards.

## Notes

- Boilerplate extras and unused template pages/files were removed.
- Placeholder assets are currently used for the company logo and FlowR product visual.

## Agent playbook

- Repository agent instructions live in `AGENTS.md`.
- For user-visible changes, agents are expected to verify behavior with Playwright before treating the task as complete.
