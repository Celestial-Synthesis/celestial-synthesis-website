export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hooks.hookOnce("app:suspense:resolve", () => {
    document.documentElement.dataset.appReady = "true";
    document.dispatchEvent(new Event("celestial:app-ready"));
  });
});
