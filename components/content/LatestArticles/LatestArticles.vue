<template>
  <section
    v-if="articles?.length"
    class="latest"
    :class="{ 'latest--compact': compact }"
  >
    <div class="latest__head">
      <h2 class="latest__title">{{ title }}</h2>
      <NuxtLink v-if="!compact" :to="base" class="latest__more"
        >Wszystkie aktualności →</NuxtLink
      >
    </div>

    <div class="latest__grid">
      <NuxtLink v-for="a in articles" :key="a.path" :to="a.path" class="post">
        <div class="post__meta">
          <span v-if="a.tag && !compact" class="post__tag">{{ a.tag }}</span>
          <time v-if="a.date" :datetime="a.date">{{ formatDate(a.date) }}</time>
        </div>
        <h3>{{ a.title }}</h3>
        <p v-if="a.description && !compact">{{ a.description }}</p>
        <span v-if="!compact" class="post__read">Czytaj dalej →</span>
      </NuxtLink>
    </div>
    <NuxtLink v-if="compact" :to="base" class="latest__more"
      >Wszystkie aktualności →</NuxtLink
    >
  </section>

  <!-- Widoczne tylko w trybie dev: mówi wprost, czemu sekcja jest pusta -->
  <p v-else-if="isDev" class="latest__debug">
    [LatestArticles] Brak wpisów pod ścieżką {{ base }}/…
    <template v-if="error"> Błąd: {{ error.message }}</template>
  </p>
</template>

<script setup>
const props = defineProps({
  title: { type: String, default: "Aktualności" },
  limit: { type: Number, default: 3 },
  // wąska wersja do bocznej kolumny: lista jeden pod drugim, bez opisów
  compact: { type: Boolean, default: false },
});

const base = "/blog/articles";
const isDev = import.meta.dev;

// Data wpisu: najpierw pole "date", potem createdAt z head.meta, na końcu lastmod.
function getDate(d) {
  const fm = { ...(d.meta || {}), ...d };
  const created = fm.head?.meta?.find?.((m) => m.name === "createdAt")?.content;
  const raw = fm.date ?? created ?? fm.lastmod;
  const date = raw ? new Date(raw) : null;
  return date && !isNaN(date) ? date.toISOString() : null;
}

// Nuxt Content v2: queryContent zamiast queryCollection, ścieżka w polu _path.
const { data: articles, error } = await useAsyncData(
  `latest-articles-${props.limit}`,
  async () => {
    const docs = await queryContent(base)
      .where({ _partial: { $ne: true }, _draft: { $ne: true } })
      .find();

    return (
      docs
        // pomijamy articles/index.md (ma _path równe samemu folderowi)
        .filter(
          (d) => d._path.startsWith(base + "/") && !d._path.endsWith("/index"),
        )
        .map((d) => {
          const parts = d._path.slice(base.length + 1).split("/");
          return {
            path: d._path,
            title: d.title,
            description: d.description,
            date: getDate(d),
            tag: parts.length > 1 ? parts[0] : null,
          };
        })
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
        .slice(0, props.limit)
    );
  },
);

if (error.value && import.meta.dev) {
  console.error(
    "[LatestArticles] Błąd zapytania do Nuxt Content:",
    error.value,
  );
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
</script>

<style scoped>
.latest {
  margin: 4rem 0;
}
.latest__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.latest__title {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 700;
  margin: 0 0 1.5rem;
}
.latest__more {
  font-weight: 600;
  color: inherit;
  opacity: 0.75;
  text-decoration: none;
}
.latest__more:hover {
  opacity: 1;
}
/* --- wersja boczna: zwykła lista, bez kart --- */
.latest--compact {
  margin: 0;
}
.latest--compact .latest__head {
  display: block;
}
.latest--compact .latest__title {
  margin: 0 0 0.5rem;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.6;
}
.latest--compact .latest__grid {
  display: block;
}
.latest--compact .post {
  display: block;
  padding: 0.85rem 0;
  border: 0;
  border-radius: 0;
  border-top: 1px solid rgba(127, 127, 127, 0.18);
  background: none;
}
.latest--compact .post:hover {
  transform: none;
  border-color: rgba(127, 127, 127, 0.18);
}
.latest--compact .post h3::after {
  content: " →";
  color: #a16207; /* ciemniejsze złoto: czytelne na białym */
  opacity: 0;
  transition: opacity 0.2s ease;
}
.latest--compact .post:hover h3::after {
  opacity: 1;
}
.latest--compact .post:hover h3 {
  text-decoration: underline;
  text-decoration-color: #f5b301;
}
.latest--compact .post__meta {
  margin: 0 0 0.2rem;
  font-size: 0.75rem;
}
.latest--compact .post h3 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.4;
}
.latest--compact .latest__more {
  display: inline-block;
  margin-top: 0.9rem;
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(245, 179, 1, 0.55);
  color: #a16207; /* ciemniejsze złoto: czytelne na białym */
  font-size: 0.85rem;
  font-weight: 700;
  opacity: 1;
}
.latest--compact .latest__more:hover {
  background: #f5b301;
  color: #111827;
}

.latest__debug {
  margin: 2rem 0;
  padding: 1rem;
  border: 1px dashed #dc2626;
  border-radius: 8px;
  color: #dc2626;
  font-size: 0.85rem;
}

.latest__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}
.post {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  border-radius: 16px;
  border: 1px solid rgba(127, 127, 127, 0.2);
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease;
}
.post:hover {
  transform: translateY(-4px);
  border-color: rgba(127, 127, 127, 0.45);
}
.post__meta {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.8rem;
  opacity: 0.7;
  margin-bottom: 0.75rem;
}
.post__tag {
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  background: rgba(127, 127, 127, 0.15);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.7rem;
  font-weight: 600;
}
.post h3 {
  margin: 0 0 0.5rem;
  font-size: 1.15rem;
  font-weight: 700;
}
.post p {
  margin: 0 0 1rem;
  font-size: 0.9rem;
  opacity: 0.75;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.post__read {
  margin-top: auto;
  font-size: 0.85rem;
  font-weight: 600;
}

/* w ciemnym motywie jaśniejsze złoto */
:global(.dark) .latest--compact .latest__more,
:global(.dark) .latest--compact .post h3::after {
  color: #f5b301;
}
:global(.dark) .latest--compact .latest__more:hover {
  color: #111827;
}
</style>
