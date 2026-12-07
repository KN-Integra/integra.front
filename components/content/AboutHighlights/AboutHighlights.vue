<!--
  Oś "Z czego jesteśmy dumni". Wpisy edytujesz w about.md, nie tutaj.
-->
<template>
  <div v-if="groups.length" class="hl not-prose">
    <section v-for="g in groups" :key="g.year" class="hl__year">
      <h3 class="hl__yearlabel">{{ g.year }}</h3>
      <ol class="hl__list">
        <li v-for="it in g.items" :key="it.title" class="hl__item">
          <span v-if="it.label" class="hl__when">{{ it.label }}</span>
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
    </section>
  </div>
</template>

<script setup>
import { computed, resolveComponent } from "vue";

const NuxtLink = resolveComponent("NuxtLink");

// Wpisy przychodzą z about.md (blok YAML pod ::about-highlights).
// Pola: when, icon, title, text oraz to (link wewnętrzny) albo href (link zewnętrzny).
//
// "when" decyduje o grupie roku:
//   "kwiecień 2026"  -> rok 2026, nad kartą napis "kwiecień"
//   "2026"           -> rok 2026, bez napisu
//   "2025–2026"      -> rok 2026 (ostatni), nad kartą "2025–2026"
//   "Wkrótce"        -> osobna grupa "Wkrótce" na samej górze
// Lata idą od najnowszego; w obrębie roku miesiące od najnowszego.
const props = defineProps({
  items: { type: Array, default: () => [] },
});

const MONTHS = [
  "stycz",
  "luty",
  "lut",
  "marz",
  "mar",
  "kwie",
  "maj",
  "czerw",
  "lip",
  "sierp",
  "wrze",
  "paźd",
  "pazd",
  "listop",
  "grud",
];
const MONTH_NO = [1, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 12];
const monthOf = (label) => {
  const l = String(label || "").toLowerCase();
  const i = MONTHS.findIndex((m) => l.startsWith(m));
  return i === -1 ? 0 : MONTH_NO[i];
};

const groups = computed(() => {
  const map = new Map();
  props.items.forEach((it, idx) => {
    const when = String(it.when ?? "").trim();
    const years = when.match(/\d{4}/g);
    let year, label;
    if (!years) {
      year = when || "Inne";
      label = "";
    } else if (years.length > 1) {
      year = years[years.length - 1];
      label = when;
    } else {
      year = years[0];
      label = when.replace(years[0], "").trim();
    }
    if (!map.has(year)) map.set(year, []);
    map.get(year).push({ ...it, label, _m: monthOf(label), _i: idx });
  });
  const rank = (y) => (/^\d{4}$/.test(y) ? Number(y) : Infinity); // "Wkrótce" itp. na górę
  return [...map.entries()]
    .sort((a, b) => rank(b[0]) - rank(a[0]))
    .map(([year, items]) => ({
      year,
      items: items.sort((a, b) => b._m - a._m || a._i - b._i),
    }));
});
</script>

<style scoped>
.hl {
  margin: 1.5rem 0 3rem !important;
  color: inherit;
}
.hl__year + .hl__year {
  margin-top: 2rem;
}
.hl__yearlabel {
  display: inline-block;
  margin: 0 0 0.9rem !important;
  padding: 0.15rem 0.85rem !important;
  border: 0 !important;
  border-radius: 999px;
  background: #f5b301;
  color: #111827 !important;
  font-size: 1.15rem !important;
  font-weight: 800;
  letter-spacing: 0.04em;
}
.hl__list {
  position: relative;
  margin: 0 !important;
  padding: 0 0 0 1.5rem !important;
  list-style: none !important;
}
/* pionowa linia osi czasu */
.hl__list::before {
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
