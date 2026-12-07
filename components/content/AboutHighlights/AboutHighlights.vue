<!--
  Oś "Z czego jesteśmy dumni". Wpisy edytujesz w about.md, nie tutaj.
-->
<template>
  <ol v-if="items.length" class="hl not-prose">
    <li v-for="it in items" :key="it.title" class="hl__item">
      <span class="hl__when">{{ it.when }}</span>
      <component
        :is="it.href ? 'a' : NuxtLink"
        v-bind="
          it.href
            ? { href: it.href, target: '_blank', rel: 'noopener' }
            : { to: it.to }
        "
        class="hl__card"
      >
        <span class="hl__icon" aria-hidden="true">{{ it.icon }}</span>
        <span class="hl__content">
          <strong class="hl__title">{{ it.title }}</strong>
          <span class="hl__text">{{ it.text }}</span>
        </span>
        <span class="hl__go" aria-hidden="true">→</span>
      </component>
    </li>
  </ol>
</template>

<script setup>
import { resolveComponent } from "vue";

const NuxtLink = resolveComponent("NuxtLink");

// Wpisy przychodzą z about.md (blok YAML pod ::about-highlights).
// Pola: when, icon, title, text oraz to (link wewnętrzny) albo href (link zewnętrzny).
defineProps({
  items: { type: Array, default: () => [] },
});
</script>

<style scoped>
.hl {
  position: relative;
  margin: 1.5rem 0 3rem !important;
  padding: 0 0 0 1.5rem !important;
  list-style: none !important;
  color: inherit;
}
/* pionowa linia osi czasu */
.hl::before {
  content: "";
  position: absolute;
  left: 0.35rem;
  top: 0.5rem;
  bottom: 0.5rem;
  width: 2px;
  background: linear-gradient(
    #f5b301,
    color-mix(in srgb, currentColor 15%, transparent)
  );
}
.hl__item {
  position: relative;
  margin: 0 0 1.25rem !important;
  padding: 0 !important;
}
.hl__item::before {
  content: "" !important;
  position: absolute;
  left: -1.5rem;
  top: 0.35rem;
  width: 0.85rem;
  height: 0.85rem;
  border-radius: 50%;
  background: #f5b301;
  box-shadow: 0 0 0 4px color-mix(in srgb, #f5b301 25%, transparent);
}
.hl__when {
  display: block;
  margin-bottom: 0.4rem;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.6;
}
.hl__card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-radius: 14px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  background: color-mix(in srgb, currentColor 3%, transparent);
  color: inherit !important;
  text-decoration: none !important;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease;
}
.hl__card:hover {
  transform: translateX(4px);
  border-color: #f5b301;
}
.hl__icon {
  font-size: 1.6rem;
  line-height: 1;
  flex-shrink: 0;
}
.hl__content {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  flex: 1;
}
.hl__title {
  font-size: 1.05rem;
}
.hl__text {
  font-size: 0.92rem;
  line-height: 1.55;
  opacity: 0.75;
}
.hl__go {
  opacity: 0.4;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.hl__card:hover .hl__go {
  opacity: 1;
  transform: translateX(3px);
  color: #f5b301;
}
</style>
