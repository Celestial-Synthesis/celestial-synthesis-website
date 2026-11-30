(() => {
  const entry = document.currentScript.dataset.nuxtEntry;
  const listeners = new AbortController();
  const { signal } = listeners;
  const menuButton = document.getElementById("mobile-menu__toggle-button");
  let started = false;
  let openMenu = false;

  function start() {
    if (started) return;
    started = true;
    clearTimeout(fallback);
    import(entry).catch((error) => {
      listeners.abort();
      console.error("Unable to initialize site navigation", error);
    });
  }

  // Keep the server-rendered page interactive even if paint timing or load never fires.
  const fallback = setTimeout(start, 2000);

  function startAfterPaint() {
    if (!window.PerformanceObserver?.supportedEntryTypes?.includes("paint")) {
      requestAnimationFrame(() => requestAnimationFrame(start));
      return;
    }

    const observer = new PerformanceObserver((list) => {
      if (!list.getEntriesByName("first-contentful-paint").length) return;
      observer.disconnect();
      requestAnimationFrame(start);
    });
    signal.addEventListener("abort", () => observer.disconnect(), { once: true });
    observer.observe({ type: "paint", buffered: true });
  }

  // Input can start hydration before the initial assets finish loading.
  document.addEventListener("pointerdown", start, { signal, passive: true, once: true });
  document.addEventListener("keydown", start, { signal, once: true });

  // A menu click before the Vue handlers attach is applied when those handlers are ready.
  menuButton?.addEventListener("click", (event) => {
    event.stopImmediatePropagation();
    openMenu = !openMenu;
    start();
  }, { signal, capture: true });
  document.addEventListener("celestial:app-ready", () => {
    listeners.abort();
    if (openMenu) requestAnimationFrame(() => document.getElementById("mobile-menu__toggle-button")?.click());
  }, { signal, once: true });

  if (document.readyState === "complete") startAfterPaint();
  else window.addEventListener("load", startAfterPaint, { signal, once: true });
})();
