import { guides, site } from "~/data/site-guides";

export default defineEventHandler(() => ({
  name: site.name,
  description: site.description,
  url: `${site.url}/`,
  contact: site.email,
  guides: Object.entries(guides).map(([path, guide]) => ({
    title: guide.title,
    url: `${site.url}${path}#guide`,
    description: guide.summary,
    published: guide.published,
  })),
}));
