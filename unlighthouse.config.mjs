import { chromium } from "@playwright/test";
import { auditBase, auditOutput, requireDevelopmentAudit } from "./scripts/lib/dev-audit.mjs";
import { join } from "node:path";
requireDevelopmentAudit();
export default {
  site: auditBase,
  outputPath: join(auditOutput, "unlighthouse"),
  cache: false,
  scanner: {
    device: "mobile",
    samples: 1,
    throttle: true,
    crawler: false,
    sitemap: false,
    robotsTxt: false,
    dynamicSampling: false,
  },
  // Crawl every canonical page for SEO. Use audit:performance for all four categories.
  lighthouseOptions: { onlyCategories: ["seo"] },
  chrome: { useDownloadFallback: false },
  puppeteerOptions: { executablePath: process.env.CHROME_PATH || chromium.executablePath() },
  puppeteerClusterOptions: { maxConcurrency: 3 },
  ci: { buildStatic: true, reporter: "jsonExpanded", budget: { seo: 100 } },
};
