<!--
  Spis treści strony (w markdownie:  :table-of-contents ).
  Bierze nagłówki z bieżącej strony (Nuxt Content v2, documentDriven).
  Kolory dziedziczone z motywu, więc działa w jasnym i ciemnym.
-->
<script setup lang="ts">
const { page } = useContent();

interface TocLink {
  id: string;
  text: string;
  depth: number;
  children?: TocLink[];
}

const links = computed<TocLink[]>(() => page.value?.body?.toc?.links ?? []);
</script>

<template>
  <nav v-if="links.length" class="toc not-prose" aria-label="Spis treści">
    <p class="toc__title">Spis treści</p>
    <ol class="toc__list">
      <li v-for="l in links" :key="l.id">
        <a :href="`#${l.id}`" class="toc__link">{{ l.text }}</a>
        <ol v-if="l.children?.length" class="toc__list toc__list--sub">
          <li v-for="c in l.children" :key="c.id">
            <a :href="`#${c.id}`" class="toc__link">{{ c.text }}</a>
          </li>
        </ol>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.toc {
  margin: 2rem 0;
  padding: 1.25rem 1.5rem;
  border-radius: 14px;
  border: 1px solid color-mix(in srgb, currentColor 15%, transparent);
  background: color-mix(in srgb, currentColor 4%, transparent);
  color: inherit;
}
.toc__title {
  margin: 0 0 0.6rem !important;
  font-size: 0.75rem !important;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: inherit !important;
  opacity: 0.6;
}
.toc__list {
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
  counter-reset: toc;
}
.toc__list > li {
  margin: 0 !important;
  padding: 0 !important;
}
.toc__list > li::before {
  content: none !important;
}
.toc__list--sub {
  padding-left: 1rem !important;
}
.toc__link {
  display: block;
  padding: 0.4rem 0.6rem;
  border-radius: 8px;
  color: inherit !important;
  text-decoration: none !important;
  font-weight: 500;
  transition: background 0.2s ease;
}
.toc__link::after {
  content: " ↓";
  opacity: 0;
  transition: opacity 0.2s ease;
}
.toc__link:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.toc__link:hover::after {
  opacity: 0.6;
}
</style>
