<!--
  Lista projektów generowana automatycznie z folderów.
  W markdownie:  ::project-list{folder="current"}
                 ::
  Nowy projekt = nowy folder z plikiem .md (najlepiej nazwanym jak folder) i zdjęciem main.jpg.
-->
<template>
  <div v-if="projects?.length" ref="root" class="cat">
    <NuxtLink
      v-for="(p, i) in projects"
      :key="p.path"
      :to="p.path"
      class="item"
    >
      <!-- zdjęcie tylko jeśli istnieje; bez zdjęcia karta jest samym tekstem, bez zastępczych liter -->
      <div v-if="imgSrc(p)" class="item__media">
        <img
          :src="imgSrc(p)"
          :alt="p.title"
          :data-path="p.path"
          loading="lazy"
          @error="nextImg(p)"
        />
      </div>

      <div class="item__body">
        <div class="item__top">
          <span class="item__no">{{ String(i + 1).padStart(2, "0") }}</span>
          <span
            class="item__status"
            :class="`item__status--${p.status ? 'custom' : folder}`"
            >{{ p.status || STATUS[folder] || folder }}</span
          >
        </div>

        <h3 class="item__title">{{ p.title }}</h3>
        <p v-if="p.description" class="item__desc">{{ p.description }}</p>

        <div class="item__foot">
          <span class="item__team">
            <template v-if="p.coordinator">{{ p.coordinator }}</template>
            <template v-if="p.coordinator && extra(p)"> · </template>
            <template v-if="extra(p)"
              >+{{ extra(p) }} {{ osoby(extra(p)) }}</template
            >
          </span>
          <span class="item__arrow" aria-hidden="true">→</span>
        </div>
      </div>
    </NuxtLink>
  </div>
  <p v-else-if="isDev" class="plist__debug">
    [ProjectList] Brak projektów w /blog/projects/{{ folder }}/
    <template v-if="error"> Błąd: {{ error.message }}</template>
  </p>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { fetchProjects, useImageFallback } from "~/composables/useProjects";

const props = defineProps({
  folder: { type: String, default: "current" },
});

const isDev = import.meta.dev;

// ten sam klucz co w ProjectsShowcase, więc dane pobierają się raz
const { data: projects, error } = await useAsyncData(
  `projects-${props.folder}`,
  () => fetchProjects(props.folder),
);

const root = ref(null);
const { imgSrc, nextImg, checkBroken } = useImageFallback(projects);
onMounted(() => checkBroken(root.value));

const STATUS = { current: "W trakcie", finished: "Zrealizowany" };
// liczba osób oprócz koordynatora
const extra = (p) => p.members.length;
const osoby = (n) =>
  n === 1
    ? "osoba"
    : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)
      ? "osoby"
      : "osób";
</script>

<style scoped>
/* "Katalog": karty z numerem i statusem, bez własnego tła.
   Kolory dziedziczone z motywu (color: inherit + przezroczystość), więc działa w jasnym i ciemnym.
   !important tylko po to, żeby przebić globalne style markdowna (markdown.css). */
.cat {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.25rem;
  margin: 2rem 0 3rem;
}
.item {
  --line: color-mix(in srgb, currentColor 16%, transparent);
  --accent: #d4a017;
  position: relative;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
  color: inherit !important;
  text-decoration: none !important;
  text-align: left;
  transition:
    border-color 0.2s ease,
    transform 0.2s ease;
}
.item::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--accent);
  transform: scaleY(0);
  transform-origin: top;
  transition: transform 0.3s ease;
  z-index: 1;
}
.item:hover {
  border-color: color-mix(in srgb, currentColor 35%, transparent);
  transform: translateY(-2px);
}
.item:hover::before {
  transform: scaleY(1);
}
.item:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.item__media {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-bottom: 1px solid var(--line);
}
.item__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  margin: 0 !important;
  transition: transform 0.5s ease;
}
.item:hover .item__media img {
  transform: scale(1.04);
}

.item__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 1.25rem 1.4rem 1.2rem;
}
.item__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.9rem;
}
.item__no {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8rem;
  letter-spacing: 0.05em;
  opacity: 0.5;
}
.item__status {
  padding: 0.15rem 0.6rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.8;
}
.item__status--current::before {
  content: "";
  display: inline-block;
  width: 6px;
  height: 6px;
  margin-right: 0.4rem;
  border-radius: 50%;
  background: #22c55e;
  vertical-align: middle;
}
.item__status--custom {
  border-color: #f5b301;
  color: #a16207;
  opacity: 1;
}
:global(.dark) .item__status--custom {
  color: #f5b301;
}
.item__title {
  margin: 0 0 0.5rem !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 1.35rem !important;
  font-weight: 700;
  line-height: 1.25;
  color: inherit !important;
}
.item__desc {
  margin: 0 0 1.2rem !important;
  font-size: 0.92rem;
  line-height: 1.6;
  color: inherit !important;
  opacity: 0.75;
  text-align: left !important;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.item__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: auto;
  padding-top: 0.9rem;
  border-top: 1px solid var(--line);
  font-size: 0.85rem;
}
.item__team {
  opacity: 0.7;
}
.item__arrow {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  border: 1px solid var(--line);
  border-radius: 50%;
  transition:
    transform 0.2s ease,
    background 0.2s ease,
    color 0.2s ease;
}
.item:hover .item__arrow {
  transform: translateX(3px);
  background: var(--accent);
  border-color: var(--accent);
  color: #111827;
}

.plist__debug {
  padding: 1rem;
  border: 1px dashed #dc2626;
  border-radius: 8px;
  color: #dc2626;
  font-size: 0.85rem;
}
</style>
