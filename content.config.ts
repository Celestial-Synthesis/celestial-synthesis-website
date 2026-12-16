import { defineCollection, defineContentConfig, z } from "@nuxt/content";

export default defineContentConfig({
	collections: {
		home: defineCollection({
			type: "page",
			source: "pages/home.md",
			schema: z.object({
				SEOmetaData: z.object({
					metaTitle: z.string().optional(),
					metaDescription: z.string().optional(),
					metaImage: z.string().optional(),
					keywords: z.string().optional(),
				}).optional(),
			}),
		}),
		products: defineCollection({
			type: "page",
			source: "products/**/*.md",
			schema: z.object({
				externalUrl: z.string().optional(),
				image: z.string().optional(),
				imageWidth: z.number().optional(),
				imageHeight: z.number().optional(),
			}),
		}),
	},
});
