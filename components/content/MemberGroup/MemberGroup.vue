<!--
  Lista osób budowana z content/blog/_people.yml. W markdownie:
    :member-group{group="zarzad"}       -> zarząd ze zdjęciami
    :member-group{group="czlonkowie"}   -> członkowie
    :member-group{group="honorowi"}     -> członkowie honorowi
  Kliknięcie osoby otwiera okno z profilem.
  Pod nazwiskiem są projekty osoby (pole projects w _people.yml); klik w projekt
  prowadzi na jego stronę. Powiązanie po identyfikatorze, patrz useProjects.js.
-->
<template>
  <!-- zarząd: duże zdjęcia -->
  <ul v-if="group === 'zarzad'" :id="group" class="board">
    <BoardMember
      v-for="p in list"
      :key="p.name"
      :name="p.name"
      :role="p.board"
      :photo="p.photo || ''"
      :featured="!!p.featured"
    />
  </ul>

  <!-- członkowie i honorowi -->
  <div v-else :id="group">
    <!-- koordynatorzy: osobny rząd równych, złotych kafelków -->
    <ul v-if="coords.length" class="tiles tiles--coord">
      <li v-for="p in coords" :key="p.name">
        <!-- kafelek to div, bo w środku są linki do projektów (link nie może być w przycisku) -->
        <div class="tile tile--coord" @click="show(p)">
          <img
            v-if="p.photo"
            :src="p.photo"
            alt=""
            class="tile__thumb"
            loading="lazy"
          />
          <span
            v-else
            class="tile__thumb tile__thumb--empty"
            aria-hidden="true"
            >{{ initials(p.name) }}</span
          >
          <span class="tile__text">
            <button
              type="button"
              class="tile__open tile__name"
              @click.stop="show(p)"
            >
              {{ p.name }}
            </button>
            <span class="tile__coordlabel">★ Koordynator</span>
            <span class="tile__chips">
              <template v-for="c in coordProjects(p)" :key="c.key">
                <NuxtLink
                  v-if="c.to"
                  :to="c.to"
                  class="tile__badge tile__badge--link"
                  @click.stop
                  >{{ c.label }}</NuxtLink
                >
                <span v-else class="tile__badge">{{ c.label }}</span>
              </template>
            </span>
          </span>
        </div>
      </li>
    </ul>

    <!-- reszta (honorowi mają własny, srebrny styl z wieńcem laurowym) -->
    <ul
      class="tiles"
      :class="{
        'tiles--honor': group === 'honorowi',
        'tiles--member': group === 'czlonkowie',
      }"
    >
      <li v-for="p in rest" :key="p.name">
        <div
          class="tile"
          :class="{ 'tile--info': hasInfo(p) }"
          @click="show(p)"
        >
          <img
            v-if="p.photo"
            :src="p.photo"
            alt=""
            class="tile__thumb"
            loading="lazy"
          />
          <span class="tile__text">
            <span v-if="group === 'honorowi'" class="tile__honor"
              ><i class="tile__gem" aria-hidden="true" />Członek honorowy</span
            >
            <button
              type="button"
              class="tile__open tile__name"
              @click.stop="show(p)"
            >
              {{ p.name }}
            </button>
            <!-- projekty osoby: aktualna nazwa, klik prowadzi na stronę projektu -->
            <span v-if="projectsOf(p).length" class="tile__projects">
              <template v-for="pr in projectsOf(p)" :key="pr.key">
                <NuxtLink
                  v-if="pr.to"
                  :to="pr.to"
                  class="tile__proj tile__proj--link"
                  @click.stop
                  >{{ pr.label }}</NuxtLink
                >
                <span v-else class="tile__proj">{{ pr.label }}</span>
              </template>
            </span>
          </span>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from "vue";
import BoardMember from "~/components/content/BoardMember/BoardMember.vue";
import { usePeople, useMemberModal, inGroup } from "~/composables/useMembers";
import { useProjectIndex } from "~/composables/useProjects";

const props = defineProps({
  group: { type: String, required: true }, // zarzad | czlonkowie | honorowi
});

const LABEL = {
  zarzad: "Zarząd",
  czlonkowie: "Członek koła",
  honorowi: "Członek honorowy",
};

const { people } = usePeople();
const { open } = useMemberModal();
const { resolveProject } = useProjectIndex();

const list = computed(() =>
  (people.value || []).filter((p) => inGroup(p, props.group)),
);
const coordList = (p) =>
  String(p.coordinator || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
const asList = (v) =>
  (Array.isArray(v) ? v : String(v || "").split(","))
    .map((x) => String(x).trim())
    .filter(Boolean);
// ten sam projekt wpisany dwa razy (np. "Zebulon" i "zebulon") pokazujemy raz
const resolveAll = (refs) => {
  const seen = new Set();
  return refs
    .map(resolveProject)
    .filter((x) => !seen.has(x.key) && seen.add(x.key));
};
const coordProjects = (p) => resolveAll(coordList(p));
const projectsOf = (p) => resolveAll(asList(p.projects));
const coords = computed(() => list.value.filter((p) => p.coordinator));
const rest = computed(() => list.value.filter((p) => !p.coordinator));
const initials = (n) =>
  n
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
const hasInfo = (p) =>
  !!(
    p.photo ||
    p.bio ||
    p.role ||
    p.github ||
    p.linkedin ||
    p.projects?.length
  );
const show = (p) =>
  open({
    group: p.coordinator
      ? `${LABEL[props.group]} · Koordynator`
      : LABEL[props.group],
    ...p,
    role:
      p.role ||
      (p.coordinator
        ? `Koordynator: ${coordProjects(p)
            .map((c) => c.label)
            .join(", ")}`
        : ""),
  });
</script>

<style scoped>
.board {
  list-style: none;
  padding: 0;
  margin: 2rem 0 3rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 2.5rem 1rem;
}

.tiles {
  list-style: none !important;
  padding: 0 !important;
  margin: 0 0 3rem !important;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
}
.tiles > li {
  margin: 0 !important;
  padding: 0 !important;
}
.tiles > li > .tile {
  height: 100%;
}
[id] > .tiles:first-child {
  margin-top: 1.5rem !important;
}
.tiles > li::before {
  content: none !important;
}

.tile {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  padding: 0.8rem 2.2rem 0.8rem 1rem;
  border: 1px solid rgba(127, 127, 127, 0.25);
  border-radius: 10px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease;
}
/* połysk przelatujący przez kafelek */
.tile::after {
  content: "";
  position: absolute;
  top: 0;
  left: -60%;
  width: 40%;
  height: 100%;
  background: linear-gradient(
    100deg,
    transparent,
    rgba(245, 179, 1, 0.35),
    transparent
  );
  transform: skewX(-20deg);
  pointer-events: none;
}
.tile:hover,
.tile:focus-within {
  border-color: #f5b301;
  background-color: rgba(245, 179, 1, 0.06);
  box-shadow: 0 6px 20px rgba(245, 179, 1, 0.2);
  outline: none;
  transform: translateY(-3px);
  animation: tile-wiggle 0.45s ease;
}
.tile:hover::after {
  animation: tile-shine 0.8s ease;
}

/* złota kropka: ta osoba ma więcej informacji w okienku */
.tile--info::before {
  content: "";
  position: absolute;
  right: 0.9rem;
  top: 50%;
  width: 7px;
  height: 7px;
  margin-top: -3.5px;
  border-radius: 50%;
  background: #f5b301;
  box-shadow: 0 0 0 3px rgba(245, 179, 1, 0.25);
}
.tile__thumb {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  margin: 0 !important;
  flex-shrink: 0;
}
.tile__text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}
.tile__name {
  font-weight: 500;
}
/* imię i nazwisko to przycisk otwierający okno (dla klawiatury); wygląda jak zwykły tekst */
.tile__open {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.tile__open:focus-visible {
  outline: 2px solid #f5b301;
  outline-offset: 2px;
  border-radius: 4px;
}
.tile__name.tile__open {
  font-weight: 500;
}
.tile--coord .tile__name.tile__open {
  font-weight: 700;
}
.tiles--honor .tile__name.tile__open {
  font-weight: 600;
}

/* projekty osoby pod nazwiskiem */
.tile__projects {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-top: 0.15rem;
}
.tile__proj {
  position: relative;
  z-index: 1;
  padding: 0 0.45rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
  opacity: 0.8;
}
.tile__proj--link {
  color: inherit !important;
  text-decoration: none !important;
  opacity: 1;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease;
}
.tile__proj--link:hover,
.tile__proj--link:focus-visible {
  background: #f5b301;
  border-color: #f5b301;
  color: #111827 !important;
  outline: none;
}
.tiles--member .tile__proj--link:hover,
.tiles--member .tile__proj--link:focus-visible {
  background: #10b981;
  border-color: #10b981;
  color: #fff !important;
}
.tiles--honor .tile__proj {
  color: #e4e4e7 !important;
  border-color: rgba(255, 255, 255, 0.25);
}
.tiles--honor .tile__proj--link:hover,
.tiles--honor .tile__proj--link:focus-visible {
  background: #e11d48;
  border-color: #e11d48;
  color: #fff !important;
}

/* --- koordynatorzy: osobny rząd, wszystkie kafelki tej samej wielkości --- */
.tiles--coord {
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  margin-bottom: 0.75rem !important;
}
.tiles--coord > li {
  display: flex;
}
.tiles--coord .tile {
  height: 100%;
}
.tile--coord {
  padding: 1rem 1.2rem;
  border: 2px solid #f5b301;
  background: linear-gradient(
    120deg,
    rgba(245, 179, 1, 0.14),
    rgba(245, 179, 1, 0.03)
  );
}
.tile--coord .tile__name {
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.25;
}
.tile--coord {
  align-items: center;
  text-align: left;
}
.tile--coord .tile__thumb {
  width: 48px;
  height: 48px;
}
.tile__thumb--empty {
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #f5b301;
  color: #111827;
  font-weight: 800;
  font-size: 1rem;
}
.tile__coordlabel {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #a16207;
}
:global(.dark) .tile__coordlabel {
  color: #f5b301;
}
.tile__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-top: 0.1rem;
}
.tile__badge {
  position: relative;
  z-index: 1;
  padding: 0.1rem 0.55rem;
  border-radius: 999px;
  background: #f5b301;
  color: #111827;
  font-size: 0.7rem;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.tile__badge--link {
  text-decoration: none !important;
  color: #111827 !important;
  transition:
    background-color 0.15s ease,
    box-shadow 0.15s ease;
}
.tile__badge--link:hover,
.tile__badge--link:focus-visible {
  background: #fde68a;
  box-shadow: 0 0 0 2px #d48806;
  outline: none;
}

/* --- zwykli członkowie: szmaragdowy akcent (pasek z lewej, lekki odcień, zielony hover) --- */
.tiles--member .tile {
  border-color: color-mix(in srgb, #10b981 35%, transparent);
  background: linear-gradient(90deg, rgba(16, 185, 129, 0.1), transparent 60%);
  box-shadow: inset 3px 0 0 #10b981;
}
.tiles--member .tile::after {
  background: linear-gradient(
    100deg,
    transparent,
    rgba(16, 185, 129, 0.3),
    transparent
  );
}
.tiles--member .tile:hover,
.tiles--member .tile:focus-within {
  border-color: #10b981;
  background-color: rgba(16, 185, 129, 0.08);
  box-shadow:
    inset 4px 0 0 #10b981,
    0 6px 20px rgba(16, 185, 129, 0.2);
}
.tiles--member .tile--info::before {
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);
}

/* --- członkowie honorowi: ciemny, stonowany kafelek z rubinowym akcentem ---
   Własne kolory (grafit + biały tekst), więc tak samo w jasnym i ciemnym motywie.
   !important tylko na kolorach tekstu, bo globalny markdown.css je nadpisywał. */
.tiles--honor {
  grid-auto-rows: 1fr;
} /* równa wysokość wszystkich kafelków */
.tiles--honor .tile {
  padding: 0.9rem 1.1rem;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: linear-gradient(160deg, #27272a 0%, #18181b 100%);
  box-shadow:
    inset 3px 0 0 #e11d48,
    0 4px 14px rgba(0, 0, 0, 0.18);
  color: #fff !important;
}
.tiles--honor .tile--info::before {
  background: #fb7185;
  box-shadow: 0 0 0 3px rgba(251, 113, 133, 0.2);
}
.tiles--honor .tile::after {
  background: linear-gradient(
    100deg,
    transparent,
    rgba(251, 113, 133, 0.22),
    transparent
  );
}
.tiles--honor .tile:hover,
.tiles--honor .tile:focus-within {
  border-color: rgba(251, 113, 133, 0.5);
  background: linear-gradient(160deg, #2f2f33 0%, #1c1c20 100%);
  box-shadow:
    inset 4px 0 0 #e11d48,
    0 10px 26px rgba(225, 29, 72, 0.25);
}
.tile__honor {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #fda4af !important;
}
/* mały oszlifowany rubin */
.tile__gem {
  width: 9px;
  height: 9px;
  transform: rotate(45deg);
  border-radius: 2px;
  background: linear-gradient(135deg, #fecdd3 0%, #e11d48 45%, #881337 100%);
  box-shadow: 0 0 6px rgba(225, 29, 72, 0.7);
}
.tiles--honor .tile__name {
  color: #fff !important;
  font-weight: 600;
  line-height: 1.3;
}
.tiles--honor .tile__thumb {
  box-shadow: 0 0 0 2px #e11d48;
}

@keyframes tile-shine {
  from {
    left: -60%;
  }
  to {
    left: 130%;
  }
}
@keyframes tile-wiggle {
  0% {
    transform: translateY(-3px) rotate(0);
  }
  30% {
    transform: translateY(-3px) rotate(-1.2deg);
  }
  60% {
    transform: translateY(-3px) rotate(1deg);
  }
  100% {
    transform: translateY(-3px) rotate(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .tile:hover,
  .tile:hover::after {
    animation: none;
  }
}
</style>
