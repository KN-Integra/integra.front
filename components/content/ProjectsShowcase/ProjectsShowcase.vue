<template>
  <div v-if="shown.length" ref="root" class="showcase">
    <NuxtLink v-for="p in shown" :key="p.path" :to="p.path" class="proj">
      <div class="proj__media">
        <img
          v-if="imgSrc(p)"
          :src="imgSrc(p)"
          :alt="p.title"
          :data-path="p.path"
          loading="lazy"
          @error="nextImg(p)"
        />
        <span v-else class="proj__initial" aria-hidden="true">{{
          p.title.charAt(0)
        }}</span>
        <span v-if="p.status" class="proj__status">{{ p.status }}</span>
        <span class="proj__hover" aria-hidden="true"
          >Kliknij, żeby zobaczyć</span
        >
      </div>
      <div class="proj__body">
        <h3>{{ p.title }}</h3>
        <p v-if="p.description">{{ p.description }}</p>
        <span class="proj__more">Zobacz projekt →</span>
      </div>
    </NuxtLink>
  </div>
  <p v-else-if="isDev" class="showcase__debug">
    [ProjectsShowcase] Brak projektów pod {{ base }}/…
    <template v-if="error"> Błąd: {{ error.message }}</template>
  </p>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { fetchProjects, useImageFallback } from "~/composables/useProjects";

// Karty projektów na stronę główną. Logika wyciągania danych jest w composables/useProjects.js.
const props = defineProps({
  folder: { type: String, default: "current" },
  limit: { type: Number, default: 6 },
});

const base = `/blog/projects/${props.folder}`;
const isDev = import.meta.dev;

const { data: projects, error } = await useAsyncData(
  `projects-${props.folder}`,
  () => fetchProjects(props.folder),
);
const shown = computed(() => (projects.value || []).slice(0, props.limit));

const root = ref(null);
const { imgSrc, nextImg, checkBroken } = useImageFallback(projects);
onMounted(() => checkBroken(root.value));
</script>

<style scoped>
.showcase {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.25rem;
}
.proj {
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(127, 127, 127, 0.2);
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.proj:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}
.proj__media {
  aspect-ratio: 16 / 10;
  background: linear-gradient(135deg, #111827, #374151);
  display: grid;
  place-items: center;
  overflow: hidden;
}
.proj__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.proj:hover .proj__media img {
  transform: scale(1.05);
}
.proj__initial {
  font-size: 3.5rem;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.85);
  text-transform: uppercase;
}
.proj__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 1.25rem 1.4rem 1.4rem;
}
.proj__body h3 {
  margin: 0 0 0.4rem;
  font-size: 1.15rem;
  font-weight: 700;
}
.proj__body p {
  margin: 0 0 1rem;
  font-size: 0.9rem;
  opacity: 0.75;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.proj__media {
  position: relative;
}
.proj__status {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 1;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  background: #f5b301;
  color: #111827;
  font-size: 0.72rem;
  font-weight: 700;
}
.proj__hover {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(17, 24, 39, 0.55);
  color: #fff;
  font-weight: 700;
  letter-spacing: 0.04em;
  opacity: 0;
  transition: opacity 0.25s ease;
}
.proj:hover .proj__hover,
.proj:focus-visible .proj__hover {
  opacity: 1;
}
.proj:hover {
  border-color: #f5b301;
}
.proj__more {
  align-self: flex-start;
  margin-top: auto;
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(245, 179, 1, 0.55);
  color: #a16207; /* ciemniejsze złoto: czytelne na białym */
  font-size: 0.85rem;
  font-weight: 700;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}
.proj:hover .proj__more {
  background: #f5b301;
  color: #111827;
}
.showcase__debug {
  padding: 1rem;
  border: 1px dashed #dc2626;
  border-radius: 8px;
  color: #dc2626;
  font-size: 0.85rem;
}

/* w ciemnym motywie jaśniejsze złoto */
:global(.dark) .proj__more {
  color: #f5b301;
}
:global(.dark) .proj:hover .proj__more {
  color: #111827;
}
</style>
