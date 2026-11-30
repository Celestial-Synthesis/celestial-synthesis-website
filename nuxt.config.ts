// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	app: {
		head: {
			htmlAttrs: {
				lang: "en",
			},
			charset: "utf-8",
			viewport: "width=device-width, initial-scale=1",
			title: "Celestial Synthesis",
		},
	},
	modules: ["@nuxt/content"],
	routeRules: {
		"/**": { headers: { "x-content-type-options": "nosniff" } },
		"/": { prerender: true },
		"/about": { prerender: true },
		"/products": { prerender: true },
		"/contact": { prerender: true },
		"/guides.xml": { prerender: true },
		"/llms-full.txt": { prerender: true },
		"/ai/summary.json": { prerender: true },
	},
	nitro: {
		compressPublicAssets: { gzip: true, brotli: true },
	},
	hooks: {
		"build:manifest": (manifest) => {
			// The module entry still loads normally. Keep SSR preload hints for visual assets.
			for (const asset of Object.values(manifest)) {
				if (asset.resourceType === "script") asset.preload = false;
			}
		},
	},
	content: {
		markdown: {
			anchorLinks: false
		}
	},
	runtimeConfig: {
		public: {
			cloudinaryEnvUrl: 'https://res.cloudinary.com/sailsnake-api-test',
		}
	},
	css: [
		"@/assets/scss/normalize.css",
		"@/assets/scss/fonts.scss",
		"@/assets/scss/main.scss",
		"@/assets/scss/type.scss",
		"@/assets/scss/forms.scss",
		"@/assets/scss/cards.scss",
	],
	vite: {
		css: {
			preprocessorOptions: {
				scss: {
					additionalData: '@import "@/assets/scss/mixins.scss"; @import "@/assets/scss/variables.scss";',
				},
			},
		},
	},
});
