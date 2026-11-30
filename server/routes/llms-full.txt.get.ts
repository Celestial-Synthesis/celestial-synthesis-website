import { guides, site } from "~/data/site-guides";

export default defineEventHandler((event) => {
  setHeader(event, "Content-Type", "text/plain; charset=utf-8");
  const sections = Object.entries(guides).map(([path, guide]) => [
    `## [${guide.title}](${site.url}${path}#guide)`,
    "",
    `By ${site.name} · ${guide.published}`,
    "",
    guide.summary,
    "",
    ...guide.steps.map((step, index) => `${index + 1}. ${step}`),
    "",
    ...guide.questions.flatMap(({ question, answer }) => [`### ${question}`, "", answer, ""]),
  ].join("\n"));

  return `# ${site.name}

> ${site.description}

Contact: ${site.email}

${sections.join("\n")}`;
});
