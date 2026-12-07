<!-- Karty "Czym się zajmujemy" do strony O nas. W markdownie: ::about-features ... :: -->
<template>
  <div class="about-features">
    <component
      :is="f.href ? 'a' : NuxtLink"
      v-for="f in features"
      :key="f.title"
      v-bind="
        f.href
          ? { href: f.href, target: '_blank', rel: 'noopener' }
          : { to: f.to }
      "
      class="af"
    >
      <span class="af__icon" aria-hidden="true" v-html="f.icon" />
      <h3>{{ f.title }}</h3>
      <p>{{ f.text }}</p>
      <span class="af__link">{{ f.linkText }}</span>
    </component>
  </div>
</template>

<script setup>
import { resolveComponent } from "vue";

const NuxtLink = resolveComponent("NuxtLink");

const svg = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONS = {
  robot: svg(
    '<rect x="4" y="8" width="16" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M8 19v2M16 19v2"/><circle cx="12" cy="3" r="1"/>',
  ),
  trophy: svg(
    '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4"/>',
  ),
  heart: svg(
    '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  ),
};

const features = [
  {
    icon: ICONS.robot,
    title: "Roboty mobilne i autonomiczne",
    text: "Tworzymy i ciągle udoskonalamy roboty. Przy projektach studenci z całej uczelni rozwijają swoje umiejętności i zainteresowania.",
    to: "/blog/projects",
    linkText: "Zobacz projekty →",
  },
  {
    icon: ICONS.trophy,
    title: "Festiwal Robotyki Robocomp",
    text: "Co roku organizujemy Robocomp, festiwal, na którym rywalizują roboty z całej Polski.",
    href: "https://robocomp.info",
    linkText: "Strona Robocompa ↗",
  },
  {
    icon: ICONS.heart,
    title: "Konferencje i pomaganie",
    text: "Prezentujemy projekty na konferencjach i warsztatach, a także pomagamy w akcjach takich jak Szlachetna Paczka czy Przyłbica dla Medyka – AGH.",
    to: "/blog/articles",
    linkText: "Aktualności →",
  },
];
</script>

<style scoped>
/* Lista wierszy zamiast siatki kart: ikona z lewej, tekst z prawej. */
.about-features {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin: 1.5rem 0 2.5rem;
}
.af {
  display: grid;
  grid-template-columns: 2.75rem 1fr;
  column-gap: 1.1rem;
  align-items: start;
  padding: 1.25rem 1.4rem;
  border-radius: 14px;
  background: rgba(127, 127, 127, 0.07);
  color: inherit;
  text-align: left !important; /* strona ma justowanie, tu wygląda źle */
  text-decoration: none !important;
  transition: background 0.2s ease;
}
.af:hover {
  background: rgba(127, 127, 127, 0.13);
}
.af__icon {
  grid-row: span 3;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 12px;
  background: #111827;
  color: #fff;
}
.af__icon :deep(svg) {
  width: 1.4rem;
  height: 1.4rem;
}
.af h3 {
  margin: 0 0 0.3rem !important;
  font-size: 1.1rem;
  font-weight: 700;
}
.af p {
  margin: 0 0 0.5rem !important;
  font-size: 0.95rem;
  line-height: 1.6;
  opacity: 0.8;
  text-align: left !important;
  hyphens: auto;
}
.af__link {
  font-weight: 600;
  font-size: 0.9rem;
}
</style>
