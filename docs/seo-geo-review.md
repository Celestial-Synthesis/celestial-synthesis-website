# Local Lighthouse, SEO, and GEO review

Measured on November 30, 2026 using local production Nuxt builds. The baseline is commit `c14ea5a`. The audit commands use the same tools and scoring as Solent Chem. [Audit setup](../README.md#lighthouse-seo-and-geo-audits)

## Score target follow-up

The four public pages now prerender with Brotli and gzip variants. The renderer preloads the critical hero image and fonts, and Vue startup waits for the first contentful paint unless a visitor interacts sooner. The mobile menu retains early clicks through hydration, and links continue to use client navigation after the app is ready. Narrow screens receive smaller versions of the homepage illustrations.

| Page | Mobile Performance | Desktop Performance | Mobile largest contentful paint |
| --- | ---: | ---: | ---: |
| Home | 89 → 100 | 99 → 100 | 3,762 ms → 1,430 ms |
| About | 94 → 100 | 100 → 100 | 3,055 ms → 1,505 ms |
| Products | 91 → 100 | 100 → 100 | 3,492 ms → 608 ms |
| Contact | 93 → 100 | 100 → 100 | 3,204 ms → 1,806 ms |

Lighthouse 13.6 with Chromium 156 reported 100 in all four categories on every page and device. The homepage mobile checks scored 100 in three runs, and their median LCP was 1,430 ms. The other combinations used one run. Unlighthouse separately verified SEO 100 on all four sitemap pages.

| Page | First GEO pass | Target follow-up |
| --- | ---: | ---: |
| Home | 70 | 90 |
| About | 70 | 92 |
| Products | 65 | 91 |
| Contact | 66 | 92 |
| Mean | 67.75 | 91.25 |

The follow-up shares one content source for visible guides, FAQ and Article structured data, the RSS feed, and machine-readable reading resources. Explicit search-crawler directives retain the site's prior public access. The production build and all 21 Playwright Chromium tests passed, including tests for early menu clicks and same-document navigation. WebKit also passed a startup and mobile menu smoke check. The optional Firefox run stopped at browser launch after a local sandbox and graphics error.

Follow-up reports are under `.audit-output/target-final/`. These are lab measurements from a local production build.

## December 1 playbook recheck

The review added a bounded startup fallback for browsers that emit no paint timing, handled catalog entries with missing or invalid destinations, and added unique Lighthouse report names and final-URL validation.

The rebuilt site passed all 23 production Playwright tests. All 10 Lighthouse samples scored 100 in every category, including three mobile homepage runs with a median LCP of 1,432 ms. Unlighthouse verified SEO 100 on all four routes. GEO remained at 90–92, averaging 91.25. Reports are under `.audit-output/review/`.

## Initial audit

### Lighthouse performance and accessibility

Lighthouse 13.6 ran sequentially with Chromium 156 on both builds, with one run per page and device. The bundled Chromium missed paint events, so both builds were measured with the same working executable selected through `CHROME_PATH`.

| Page | Mobile Performance | Desktop Performance | Mobile largest contentful paint |
| --- | --- | --- | --- |
| Home | 81 → 89 | 98 → 99 | 5.12 s → 3.76 s |
| About | 93 → 94 | 100 → 100 | 3.20 s → 3.05 s |
| Products | 91 → 91 | 100 → 100 | 3.56 s → 3.49 s |
| Contact | 92 → 93 | 100 → 100 | 3.39 s → 3.20 s |

Mobile Performance averaged **89.25 → 91.75**. Accessibility scored 95–100 before and 100 on all eight page and device combinations after. Best Practices and SEO scored 100 in every run.

The homepage prioritizes its hero image and serves a 10 KB crop to tall phone screens. Below-the-fold illustrations load lazily, and the header uses a smaller logo. Removing the initial opacity animations and improving text contrast, heading order, and the WhatsApp link's accessible name addressed the browser audit findings.

### Mobile Lighthouse SEO

Unlighthouse measured SEO 100/100 on all four sitemap pages before and after the changes.

### GEO Optimizer

| Canonical page | Before | After |
| --- | ---: | ---: |
| Home | 59 | 70 |
| About | 53 | 70 |
| Products | 48 | 65 |
| Contact | 49 | 66 |
| Mean | 52.25 | 67.75 |

Each page now declares a canonical URL, Open Graph and Twitter metadata, and structured data connecting the page to Celestial Synthesis. The structured data uses the published company email and the existing Singapore and Malaysia WhatsApp numbers. The homepage preview points to the existing hero image. The reading index describes the company's software services and links to the four public pages.

### SEOnaut link crawl

| Finding | Before | After |
| --- | ---: | ---: |
| Public HTML pages reached from the homepage | 3 | 4 |
| HTML pages missing image dimensions | 3 | 0 |
| HTML pages missing the `nosniff` header | 3 | 0 |
| Pages with heading hierarchy issues | 1 | 0 |

The footer now links to Products. FlowR links go directly to its HTTPS site. SEOnaut still reports HTTP URLs from the local crawl, where the test origin is HTTP and canonicals point to the public domain. The homepage hero image is decorative and deliberately has an empty alt attribute. [FlowR](https://flowr.celestialsynthesis.com/)

The production build and all 19 Playwright tests passed, including browser checks for server-rendered metadata, client navigation, and the mobile hero source.

The before and after reports are under `.audit-output/before/` and `.audit-output/after/`. The local audits cover lab performance and crawl readiness. Production network performance, public indexing, and AI citations require separate measurement.
