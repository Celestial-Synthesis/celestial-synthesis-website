import { expect, test } from "@playwright/test";

const origin = "https://celestialsynthesis.com";
const routes = [
  ["/", "WebPage"],
  ["/about", "AboutPage"],
  ["/products", "CollectionPage"],
  ["/contact", "ContactPage"],
] as const;

test.describe("search discovery without client JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const [path, type] of routes) {
    test(`serves canonical metadata and valid social imagery on ${path}`, async ({ page, request }) => {
      const response = await page.goto(`${path}?utm_source=test`);
      expect(response?.status()).toBe(200);
      expect(response?.headers()["x-content-type-options"]).toBe("nosniff");

      const canonical = origin + path;
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", await page.title());
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");

      const image = new URL((await page.locator('meta[property="og:image"]').getAttribute("content"))!);
      expect(image.origin).toBe(origin);
      const asset = await request.get(image.pathname);
      expect(asset.ok()).toBe(true);
      expect(asset.headers()["content-type"]).toMatch(/^image\//);

      const graph = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)["@graph"];
      expect(graph).toEqual(expect.arrayContaining([
        expect.objectContaining({
          "@type": "Organization",
          "@id": `${origin}/#organization`,
          name: "Celestial Synthesis",
          email: "contact@celestialsynthesis.com",
        }),
        expect.objectContaining({ "@type": "WebSite", "@id": `${origin}/#website` }),
        expect.objectContaining({ "@type": type, url: canonical }),
      ]));

      const guide = graph.find((node: { "@type": string }) => node["@type"] === "Article");
      const faq = graph.find((node: { "@type": string }) => node["@type"] === "FAQPage");
      await expect(page.locator("#guide")).toContainText(guide.headline);
      await expect(page.locator("#guide time")).toHaveAttribute("datetime", guide.datePublished);
      expect(guide.author.name).toBe("Celestial Synthesis");
      expect(faq.mainEntity.length).toBeGreaterThanOrEqual(3);
      for (const question of faq.mainEntity) {
        await expect(page.locator("#questions").getByRole("heading", { name: question.name })).toBeVisible();
        await expect(page.locator("#questions").getByText(question.acceptedAnswer.text, { exact: true })).toBeVisible();
      }
    });
  }

  test("links the products page from the homepage and the reading index", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: "Products" }))
      .toHaveAttribute("href", "/products");

    const response = await request.get("/llms.txt");
    expect(response.ok()).toBe(true);
    const index = await response.text();
    for (const [path] of routes) expect(index).toContain(`(${origin}${path})`);
  });

  test("publishes its guides as a feed and an extended reading index", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.locator('link[type="application/rss+xml"]')).toHaveAttribute("href", `${origin}/guides.xml`);

    const feed = await request.get("/guides.xml");
    expect(feed.ok()).toBe(true);
    expect(feed.headers()["content-type"]).toMatch(/xml/);
    const xml = await feed.text();
    expect(xml.match(/<item>/g)).toHaveLength(routes.length);

    const summary = await request.get("/ai/summary.json");
    expect(summary.ok()).toBe(true);
    const { name, guides } = await summary.json();
    expect(name).toBe("Celestial Synthesis");
    expect(guides).toHaveLength(routes.length);

    const full = await request.get("/llms-full.txt");
    expect(full.ok()).toBe(true);
    const index = await full.text();
    for (const guide of guides) {
      expect(xml).toContain(guide.url);
      expect(index).toContain(guide.url);
    }
  });
});

test("updates the canonical URL after client navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-app-ready", "true");
  await page.evaluate(() => document.body.setAttribute("data-navigation-test", "same-document"));
  await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: "Products" }).click();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.locator("body")).toHaveAttribute("data-navigation-test", "same-document");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/products`);
  await expect.poll(() => page.locator('script[type="application/ld+json"]').textContent()).toContain('"CollectionPage"');
});

test("opens the mobile menu when clicked while Vue is still loading", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let resumeEntry: () => void = () => {};
  const entryReady = new Promise<void>((resolve) => { resumeEntry = resolve; });
  await page.route("**/_nuxt/entry.*.js", async (route) => {
    await entryReady;
    await route.continue();
  });

  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    test.skip(!await page.locator("script[data-nuxt-entry]").count(), "Production bootstrap required");
    const menu = page.getByRole("button", { name: "Toggle navigation menu" });
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    resumeEntry();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#site-navigation")).toBeVisible();
  } finally {
    resumeEntry();
  }
});

test("starts Vue when the browser exposes paint timing but emits no paint entries", async ({ page }) => {
  await page.addInitScript(() => {
    const BrowserObserver = window.PerformanceObserver;
    window.PerformanceObserver = class extends BrowserObserver {
      observe(options?: PerformanceObserverInit) {
        if (options?.type !== "paint") super.observe(options);
      }
    };
  });
  await page.goto("/");
  test.skip(!await page.locator("script[data-nuxt-entry]").count(), "Production bootstrap required");
  await expect(page.locator("html")).toHaveAttribute("data-app-ready", "true");
});

test("shows catalog entries without an external URL without linking to a missing local page", async ({ page }) => {
  const product = {
    _id: "content:products:catalog-preview.md",
    _path: "/products/catalog-preview",
    _file: "products/catalog-preview.md",
    _source: "content",
    _type: "markdown",
    title: "Catalog preview",
    description: "A product with details still being prepared.",
  };
  const invalidDestination = {
    ...product,
    _id: "content:products:catalog-draft.md",
    _path: "/products/catalog-draft",
    _file: "products/catalog-draft.md",
    title: "Catalog draft",
    externalUrl: "/product/catalog-draft",
  };
  const entries = [product, invalidDestination];
  await page.route(/\/api\/_content\/(query(?:\/|\?|$)|cache\.)/, async (route) => {
    if (new URL(route.request().url()).pathname.includes("/cache.")) {
      const response = await route.fetch();
      const data = await response.json();
      await route.fulfill({ response, json: { ...data, contents: [...data.contents, ...entries] } });
    } else {
      const response = await route.fetch();
      const products = await response.json();
      await route.fulfill({ response, json: Array.isArray(products) ? [...products, ...entries] : products });
    }
  });
  await page.goto("/about");
  await expect(page.locator("html")).toHaveAttribute("data-app-ready", "true");
  await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: "Products" }).click();
  for (const entry of entries) {
    const card = page.locator(".product-card").filter({ has: page.getByRole("heading", { name: entry.title }) });
    await expect(card).toBeVisible();
    await expect(card.getByRole("link")).toHaveCount(0);
    await expect(card.getByText("View Details")).toHaveCount(0);
  }
});

test("loads the homepage hero eagerly and defers below-the-fold illustrations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const hero = page.locator(".hero-surface");
  const image = hero.locator("img");
  await expect(image).toHaveAttribute("fetchpriority", "high");
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc))
    .toMatch(/celestial-synthesis-hero-mobile\.webp$/);
  await expect(hero).toHaveCSS("opacity", "1");
  const illustration = page.getByAltText("Business systems and SaaS illustration");
  await expect(illustration).toHaveAttribute("loading", "lazy");
  await expect(page.getByRole("heading", { name: "Website traffic is not becoming real enquiries.", level: 3 })).toBeVisible();
  await expect(page.getByRole("link", { name: /^WhatsApp us/ })).toBeVisible();

  await expect(page.locator("html")).toHaveAttribute("data-app-ready", "true");
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect.poll(() => hero.locator(".lead").evaluate((element) => Number(getComputedStyle(element).opacity)))
    .toBeLessThan(1);
  await illustration.scrollIntoViewIfNeeded();
  await expect.poll(() => illustration.evaluate((element: HTMLImageElement) => element.currentSrc))
    .toMatch(/business-system-illustration-560\.webp$/);
});
