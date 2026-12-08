<template>
  <section ref="root" class="stats" :class="{ visible }">
    <component
      :is="links ? NuxtLink : 'div'"
      v-for="k in keys"
      :key="k"
      :to="links ? DEFS[k].to : undefined"
      class="stat"
    >
      <span class="stat__num">{{ shown[k] ?? 0 }}</span>
      <span class="stat__label">{{ DEFS[k].label }}</span>
      <span v-if="links" class="stat__go"
        >Zobacz <span aria-hidden="true">→</span></span
      >
    </component>
  </section>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
  resolveComponent,
} from "vue";
import { usePeopleData, inGroup } from "~/composables/useMembers";

const props = defineProps({
  // które liczniki pokazać, po przecinku: members, honorary, board, current, finished, projects
  items: { type: String, default: "members,current,finished,honorary" },
  // czy kafelki mają być linkami do odpowiednich stron
  links: { type: Boolean, default: false },
});

const NuxtLink = resolveComponent("NuxtLink");

const MEMBERS_PAGE = "/blog/members";
const PROJECTS = "/blog/projects";

const DEFS = {
  members: { label: "Członkowie", to: MEMBERS_PAGE },
  honorary: { label: "Członkowie honorowi", to: MEMBERS_PAGE },
  board: { label: "Zarząd", to: MEMBERS_PAGE },
  current: { label: "Rozwijane projekty", to: `${PROJECTS}/current` },
  finished: { label: "Zrealizowane projekty", to: `${PROJECTS}/finished` },
  projects: { label: "Projekty", to: PROJECTS },
};

const keys = computed(() =>
  props.items
    .split(",")
    .map((k) => k.trim())
    .filter((k) => DEFS[k]),
);

// --- liczenie projektów (folder albo plik = jeden projekt) ---
// Nuxt Content v2: queryContent zamiast queryCollection, ścieżka w polu _path.
async function countProjects(folder) {
  const base = `${PROJECTS}/${folder}`;
  const docs = await queryContent(base).only(["_path"]).find();
  const names = docs
    .map((d) => d._path)
    .filter((p) => p.startsWith(base + "/")) // pomija index.md samego folderu
    .map((p) => p.slice(base.length + 1).split("/")[0]);
  return new Set(names.filter(Boolean)).size;
}

// Członkowie: dokładnie te same dane co lista na /blog/members (content/blog/_people.yml).
// Projekty: osobne zapytanie. Liczby wyliczają się na bieżąco z danych, nic nie jest wpisane na sztywno.
const [
  { data: people, error: peopleError },
  { data: projectCounts, error: projectsError },
] = await Promise.all([
  usePeopleData(),
  useAsyncData("kn-stats-projects", async () => {
    const [current, finished] = await Promise.all([
      countProjects("current"),
      countProjects("finished"),
    ]);
    return { current, finished };
  }),
]);
const error = computed(() => peopleError.value || projectsError.value);

const data = computed(() => {
  const list = people.value || [];
  const n = (g) => list.filter((p) => inGroup(p, g)).length;
  const current = projectCounts.value?.current ?? 0;
  const finished = projectCounts.value?.finished ?? 0;
  return {
    members: n("czlonkowie"),
    honorary: n("honorowi"),
    board: n("zarzad"),
    current,
    finished,
    projects: current + finished,
  };
});

if (error.value && import.meta.dev) {
  console.error("[MemberStats] Błąd zapytania do Nuxt Content:", error.value);
}

// --- animacja przy przewinięciu ---
const root = ref(null);
const visible = ref(false);
const shown = ref({});
let observer;

function countUp() {
  const totals = Object.fromEntries(
    keys.value.map((k) => [k, data.value?.[k] ?? 0]),
  );
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    shown.value = totals;
    return;
  }
  const duration = 1400;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    shown.value = Object.fromEntries(
      keys.value.map((k) => [k, Math.round(totals[k] * eased)]),
    );
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// gdyby dane doszły dopiero po pokazaniu sekcji, odpal licznik jeszcze raz
watch(data, () => {
  if (visible.value) countUp();
});

onMounted(() => {
  if (!("IntersectionObserver" in window)) {
    visible.value = true;
    countUp();
    return;
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        visible.value = true;
        countUp();
        observer.disconnect();
      }
    },
    { threshold: 0.2 },
  );
  observer.observe(root.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 1rem;
  margin: 2rem 0 3rem;
  opacity: 0;
  transform: translateY(24px);
  transition:
    opacity 0.6s ease,
    transform 0.6s ease;
}
.stats.visible {
  opacity: 1;
  transform: none;
}
.stat {
  display: block;
  text-align: center;
  padding: 1.75rem 1rem;
  border-radius: 14px;
  background: rgba(127, 127, 127, 0.08);
  color: inherit;
  text-decoration: none;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}
a.stat {
  border: 1px solid rgba(127, 127, 127, 0.18);
  cursor: pointer;
}
a.stat:hover {
  background: rgba(127, 127, 127, 0.16);
  border-color: #f5b301;
  transform: translateY(-3px);
}
.stat__go {
  display: inline-block;
  margin-top: 0.9rem;
  padding: 0.25rem 0.8rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #a16207; /* ciemniejsze złoto: czytelne na białym */
  border: 1px solid rgba(245, 179, 1, 0.5);
  transition:
    background 0.2s ease,
    color 0.2s ease;
}
a.stat:hover .stat__go {
  background: #f5b301;
  color: #111827;
}
.stat__num {
  display: block;
  font-size: clamp(2.5rem, 6vw, 3.5rem);
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.stat__label {
  display: block;
  margin-top: 0.6rem;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.7;
}

/* w ciemnym motywie jaśniejsze złoto */
:global(.dark) .stat__go {
  color: #f5b301;
}
:global(.dark) a.stat:hover .stat__go {
  color: #111827;
}
</style>
