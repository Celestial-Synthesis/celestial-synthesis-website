import { guides } from "~/data/site-guides";

export default defineNitroPlugin((nitro) => {
  if (import.meta.dev) return;

  nitro.hooks.hook("render:html", (html, { event }) => {
    const path = getRequestURL(event).pathname.replace(/\/$/, "") || "/";
    if (!Object.hasOwn(guides, path)) return;

    // The public pages have complete SSR markup. Hydrate once the initial view has painted.
    html.head = html.head.map((fragment) => fragment.replace(
      /<script type="module" src="([^"]*\/_nuxt\/(?:entry\.)?[\w-]+\.js)" crossorigin><\/script>/g,
      '<script defer src="/site-bootstrap.js" data-nuxt-entry="$1"></script>',
    ));
  });
});
