import { guides, site } from "~/data/site-guides";

const escapeXml = (value: string) => value
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;");

export default defineEventHandler((event) => {
  setHeader(event, "Content-Type", "application/rss+xml; charset=utf-8");
  const items = Object.entries(guides).map(([path, guide]) => {
    const url = `${site.url}${path}#guide`;
    return `<item>
      <title>${escapeXml(guide.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <description>${escapeXml(guide.summary)}</description>
      <pubDate>${new Date(guide.published).toUTCString()}</pubDate>
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${site.name} guides</title>
    <link>${site.url}/</link>
    <description>${escapeXml(site.description)}</description>
    <atom:link href="${site.url}/guides.xml" rel="self" type="application/rss+xml" />
    <language>en</language>
    ${items.join("\n")}
  </channel>
</rss>`;
});
