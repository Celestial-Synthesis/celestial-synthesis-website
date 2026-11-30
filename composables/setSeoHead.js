import { guides, site } from "~/data/site-guides";

const { url: siteUrl, name: siteName, description, email } = site;
const organizationId = `${siteUrl}/#organization`;
const websiteId = `${siteUrl}/#website`;
const defaultImage = "/images/header/celestial-synthesis-hero.webp";
const contactPoints = [
  { id: "whatsapp-sg", country: "SG", telephone: "+6594869825" },
  { id: "whatsapp-my", country: "MY", telephone: "+60166823630" },
].map(({ id, country, telephone }) => ({
  "@type": "ContactPoint",
  "@id": `${siteUrl}/#${id}`,
  contactType: "general inquiries",
  telephone,
  areaServed: country,
}));

export default function setSeoHead(path, seoData = {}, pageType = "WebPage") {
  const canonical = new URL(path, siteUrl).href;
  const title = seoData.metaTitle || siteName;
  const pageDescription = seoData.metaDescription || description;
  const image = new URL(seoData.metaImage || defaultImage, siteUrl).href;
  const guide = guides[path];
  const pageId = `${canonical}#webpage`;

  useSeoMeta({
    title,
    description: pageDescription,
    keywords: seoData.keywords || undefined,
    ogType: "website",
    ogSiteName: siteName,
    ogUrl: canonical,
    ogTitle: title,
    ogDescription: pageDescription,
    ogImage: image,
    twitterCard: "summary_large_image",
    twitterTitle: title,
    twitterDescription: pageDescription,
    twitterImage: image,
  });

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteName,
        url: `${siteUrl}/`,
        description,
        logo: `${siteUrl}/images/logos/celestial-synthesis.webp`,
        email,
        contactPoint: contactPoints.map((contact) => ({ "@id": contact["@id"] })),
      },
      ...contactPoints,
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: siteName,
        url: `${siteUrl}/`,
        inLanguage: "en",
        publisher: { "@id": organizationId },
      },
      {
        "@type": pageType,
        "@id": pageId,
        url: canonical,
        name: title,
        description: pageDescription,
        inLanguage: "en",
        isPartOf: { "@id": websiteId },
        about: { "@id": organizationId },
      },
      {
        "@type": "Article",
        "@id": `${canonical}#guide`,
        headline: guide.title,
        description: guide.summary,
        datePublished: guide.published,
        image,
        inLanguage: "en",
        isPartOf: { "@id": pageId },
        author: { "@type": "Organization", "@id": organizationId, name: siteName, url: `${siteUrl}/about` },
        publisher: { "@id": organizationId },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#questions`,
        isPartOf: { "@id": pageId },
        mainEntity: guide.questions.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };

  useHead({
    link: [
      { rel: "canonical", href: canonical },
      { rel: "alternate", type: "application/rss+xml", title: "Celestial Synthesis guides", href: `${siteUrl}/guides.xml` },
      ...(path === "/" ? [] : [{ rel: "preload", as: "image", href: seoData.metaImage || defaultImage, fetchpriority: "high" }]),
    ],
    script: [{
      key: "site-structured-data",
      type: "application/ld+json",
      // This Unhead version HTML-escapes textContent during SSR. Escape script delimiters in JSON before embedding it.
      innerHTML: JSON.stringify(graph).replace(/</g, "\\u003c"),
    }],
  });
}
