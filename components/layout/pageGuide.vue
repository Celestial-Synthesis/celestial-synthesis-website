<template>
  <section class="page-guide" aria-label="Guide and frequently asked questions">
    <article id="guide">
      <h2>{{ guide.title }}</h2>
      <p class="byline">
        By <NuxtLink to="/about" rel="author">{{ site.name }}</NuxtLink>
        <span aria-hidden="true"> · </span>
        <time :datetime="guide.published">{{ published }}</time>
      </p>
      <p>{{ guide.summary }}</p>
      <ol>
        <li v-for="step in guide.steps" :key="step">{{ step }}</li>
      </ol>
    </article>
    <section id="questions" aria-labelledby="questions-title">
      <h2 id="questions-title">Frequently asked questions</h2>
      <div v-for="item in guide.questions" :key="item.question" class="answer">
        <h3>{{ item.question }}</h3>
        <p>{{ item.answer }}</p>
      </div>
    </section>
  </section>
</template>

<script setup lang="ts">
import { guides, site } from "~/data/site-guides";

const props = defineProps<{ path: string }>();
const guide = guides[props.path];
const published = new Intl.DateTimeFormat("en", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(guide.published));
</script>
