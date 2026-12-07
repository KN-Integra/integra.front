<!--
  Strona aktualności. W markdownie (articles/index.md):
    ::articles-feed
    ::
  Wpisy czyta prosto z content/blog/articles (bez osobnego API).
  Zdjęcie wpisu: pole image w nagłówku pliku albo pierwszy obrazek w treści.
-->
<template>
  <div class="feed not-prose">
    <p v-if="error" class="feed__error">
      Nie udało się wczytać aktualności. Odśwież stronę.
    </p>

    <template v-else-if="all.length">
      <!-- filtry -->
      <div
        v-if="tags.length"
        class="feed__filters"
        role="tablist"
        aria-label="Kategorie"
      >
        <button
          v-for="t in ['', ...tags]"
          :key="t || 'all'"
          type="button"
          role="tab"
          class="chip"
          :class="{ 'is-on': tag === t }"
          :aria-selected="tag === t"
          @click="setTag(t)"
        >
          {{ t ? nice(t) : "Wszystkie" }}
          <span class="chip__n">{{ t ? count(t) : all.length }}</span>
        </button>
      </div>

      <!-- najnowszy wpis, duży -->
      <NuxtLink v-if="featured" :to="featured.path" class="hero">
        <div class="hero__media">
          <img
            v-if="featured.image"
            :src="featured.image"
            :alt="featured.title"
          />
          <span v-else class="hero__pattern" aria-hidden="true" />
        </div>
        <div class="hero__body">
          <div class="meta">
            <span class="meta__new">Najnowsze</span>
            <span v-if="featured.tag" class="meta__tag">{{
              nice(featured.tag)
            }}</span>
            <time v-if="featured.date" :datetime="featured.date">{{
              formatDate(featured.date)
            }}</time>
          </div>
          <h2 class="hero__title">{{ featured.title }}</h2>
          <p v-if="featured.description" class="hero__desc">
            {{ featured.description }}
          </p>
          <span class="hero__cta"
            >Czytaj · {{ featured.minutes }} min
            <span aria-hidden="true">→</span></span
          >
        </div>
      </NuxtLink>

      <!-- reszta -->
      <TransitionGroup tag="div" name="card" class="grid">
        <NuxtLink v-for="a in visible" :key="a.path" :to="a.path" class="card">
          <div class="card__media">
            <img v-if="a.image" :src="a.image" :alt="a.title" loading="lazy" />
            <span v-else class="card__pattern" aria-hidden="true">
              <span>{{ a.date ? new Date(a.date).getDate() : "•" }}</span>
              <small>{{ a.date ? monthShort(a.date) : "" }}</small>
            </span>
          </div>
          <div class="card__body">
            <div class="meta">
              <span v-if="a.tag" class="meta__tag">{{ nice(a.tag) }}</span>
              <time v-if="a.date" :datetime="a.date">{{
                formatDate(a.date)
              }}</time>
            </div>
            <h3 class="card__title">{{ a.title }}</h3>
            <p v-if="a.description" class="card__desc">{{ a.description }}</p>
            <span class="card__cta">Czytaj · {{ a.minutes }} min →</span>
          </div>
        </NuxtLink>
      </TransitionGroup>

      <div v-if="rest.length > shown" class="feed__more">
        <button type="button" class="more" @click="shown += PAGE">
          Pokaż starsze <span aria-hidden="true">↓</span>
        </button>
        <span class="feed__count"
          >{{ Math.min(shown, rest.length) + 1 }} z {{ filtered.length }}</span
        >
      </div>
    </template>

    <p v-else class="feed__empty">Na razie nie ma tu żadnych wpisów.</p>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { fetchArticles, formatDate } from "~/composables/useArticles";

const PAGE = 6;

const { data, error } = await useAsyncData("articles-feed", fetchArticles);

const all = computed(() => data.value || []);
const tags = computed(() => [
  ...new Set(all.value.map((a) => a.tag).filter(Boolean)),
]);
const tag = ref("");
const shown = ref(PAGE);

const filtered = computed(() =>
  tag.value ? all.value.filter((a) => a.tag === tag.value) : all.value,
);
const featured = computed(() => filtered.value[0]);
const rest = computed(() => filtered.value.slice(1));
const visible = computed(() => rest.value.slice(0, shown.value));

const count = (t) => all.value.filter((a) => a.tag === t).length;
const setTag = (t) => {
  tag.value = t;
  shown.value = PAGE;
};
const nice = (s) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");
const monthShort = (iso) =>
  new Date(iso)
    .toLocaleDateString("pl-PL", { month: "short" })
    .replace(".", "");
</script>

<style scoped>
.feed {
  --gold: #f5b301;
  --gold-text: #a16207;
  --line: color-mix(in srgb, currentColor 14%, transparent);
  margin: 1.5rem 0 3rem;
  color: inherit;
}
:global(.dark) .feed {
  --gold-text: #f5b301;
}

/* filtry */
.feed__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: none;
  color: inherit;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}
.chip:hover {
  border-color: var(--gold);
}
.chip.is-on {
  background: var(--gold);
  border-color: var(--gold);
  color: #111827;
}
.chip__n {
  font-size: 0.72rem;
  opacity: 0.6;
}

/* meta */
.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  opacity: 0.85;
}
.meta time {
  opacity: 0.75;
}
.meta__tag {
  padding: 0.1rem 0.55rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.meta__new {
  padding: 0.1rem 0.55rem;
  border-radius: 999px;
  background: var(--gold);
  color: #111827;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

/* wyróżniony wpis */
.hero {
  display: grid;
  grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
  margin-bottom: 1.5rem;
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid var(--line);
  color: inherit !important;
  text-decoration: none !important;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    border-color 0.25s ease;
}
.hero:hover {
  transform: translateY(-3px);
  border-color: var(--gold);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
}
@media (max-width: 760px) {
  .hero {
    grid-template-columns: 1fr;
  }
}
.hero__media {
  position: relative;
  min-height: 260px;
  overflow: hidden;
}
.hero__media img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  margin: 0 !important;
  transition: transform 0.6s ease;
}
.hero:hover .hero__media img {
  transform: scale(1.04);
}
.hero__pattern,
.card__pattern {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      60% 80% at 20% 20%,
      rgba(245, 179, 1, 0.35),
      transparent 60%
    ),
    repeating-linear-gradient(
      45deg,
      rgba(255, 255, 255, 0.05) 0 2px,
      transparent 2px 14px
    ),
    #111827;
}
.hero__body {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2rem 2.2rem;
}
.hero__title {
  margin: 0.8rem 0 0.6rem !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: clamp(1.4rem, 2.6vw, 2rem) !important;
  font-weight: 800;
  line-height: 1.2;
  color: inherit !important;
}
.hero__desc {
  margin: 0 0 1.2rem !important;
  line-height: 1.65;
  opacity: 0.8;
  color: inherit !important;
  text-align: left !important;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.hero__cta {
  align-self: flex-start;
  padding: 0.55rem 1.2rem;
  border-radius: 999px;
  background: var(--gold);
  color: #111827;
  font-weight: 700;
  font-size: 0.9rem;
  transition: transform 0.2s ease;
}
.hero:hover .hero__cta {
  transform: translateX(4px);
}

/* siatka */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}
.card {
  display: flex;
  flex-direction: column;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid var(--line);
  color: inherit !important;
  text-decoration: none !important;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}
.card:hover {
  transform: translateY(-4px);
  border-color: var(--gold);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
}
.card__media {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
}
.card__media img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  margin: 0 !important;
  transition: transform 0.5s ease;
}
.card:hover .card__media img {
  transform: scale(1.05);
}
.card__pattern {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  line-height: 1;
}
.card__pattern span {
  font-size: 3rem;
  font-weight: 800;
}
.card__pattern small {
  margin-top: 0.3rem;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--gold);
}
.card__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 1.1rem 1.25rem 1.25rem;
}
.card__title {
  margin: 0.6rem 0 0.4rem !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 1.1rem !important;
  font-weight: 700;
  line-height: 1.35;
  color: inherit !important;
}
.card__desc {
  margin: 0 0 1rem !important;
  font-size: 0.9rem;
  line-height: 1.55;
  opacity: 0.75;
  color: inherit !important;
  text-align: left !important;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card__cta {
  margin-top: auto;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--gold-text);
}

/* więcej */
.feed__more {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  margin-top: 2rem;
}
.more {
  padding: 0.7rem 1.6rem;
  border-radius: 999px;
  border: 1px solid var(--gold);
  background: none;
  color: var(--gold-text);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}
.more:hover {
  background: var(--gold);
  color: #111827;
}
.feed__count {
  font-size: 0.8rem;
  opacity: 0.6;
}
.feed__empty,
.feed__error {
  padding: 2rem;
  text-align: center;
  opacity: 0.75;
}

/* animacja przy filtrowaniu i doładowaniu */
.card-enter-active {
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
}
.card-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.card-leave-active {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  .card-enter-active {
    transition: none;
  }
}
</style>
