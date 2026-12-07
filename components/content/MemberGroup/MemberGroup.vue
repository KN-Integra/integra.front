<!--
  Lista osób budowana z content/blog/_people.yml. W markdownie:
    :member-group{group="zarzad"}       -> zarząd ze zdjęciami
    :member-group{group="czlonkowie"}   -> członkowie
    :member-group{group="honorowi"}     -> członkowie honorowi
  Kliknięcie osoby otwiera okno z profilem.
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
        <button type="button" class="tile tile--coord" @click="show(p)">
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
            <span class="tile__name">{{ p.name }}</span>
            <span class="tile__coordlabel">★ Koordynator</span>
            <span class="tile__chips">
              <span v-for="c in coordList(p)" :key="c" class="tile__badge">{{
                c
              }}</span>
            </span>
          </span>
        </button>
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
        <button
          type="button"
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
            <span class="tile__name">{{ p.name }}</span>
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from "vue";
import BoardMember from "~/components/content/BoardMember/BoardMember.vue";
import { usePeople, useMemberModal, inGroup } from "~/composables/useMembers";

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

const list = computed(() =>
  (people.value || []).filter((p) => inGroup(p, props.group)),
);
const coordList = (p) =>
  String(p.coordinator || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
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
      (p.coordinator ? `Koordynator: ${coordList(p).join(", ")}` : ""),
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
.tile:focus-visible {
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
.tiles--member .tile:focus-visible {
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
.tiles--honor .tile:focus-visible {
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
