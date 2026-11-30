<template>
	<div
		id="site-wrapper"
	>
		<NuxtLayout>
			<NuxtPage />
		</NuxtLayout>
	</div>
</template>

<script setup>
import regularFont from "~/assets/fonts/axia-regular-webfont.woff2";
import boldFont from "~/assets/fonts/axia-bold-webfont.woff2";

useHead({
  link: [regularFont, boldFont].map((href) => ({
    rel: "preload",
    as: "font",
    type: "font/woff2",
    crossorigin: "",
    href,
  })),
});
</script>
