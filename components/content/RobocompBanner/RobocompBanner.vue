<template>
  <section class="rc" aria-labelledby="rc-title">
    <!-- "arena" z logo Robocompa -->
    <a
      :href="href"
      target="_blank"
      rel="noopener"
      class="rc__stage"
      :class="{ 'rc__stage--light': logoOnLight }"
      aria-label="Strona Festiwalu Robotyki Robocomp"
    >
      <span class="rc__ring" aria-hidden="true" />
      <img
        :src="logo"
        alt="Robocomp – Festiwal Robotyki"
        class="rc__logo"
        loading="lazy"
      />
    </a>

    <div class="rc__body">
      <p class="rc__eyebrow">Organizujemy</p>
      <h2 id="rc-title" class="rc__title">Festiwal Robotyki Robocomp</h2>
      <p class="rc__text">
        Co roku zamieniamy halę AGH w arenę robotów. Konstrukcje z całej Polski
        walczą na ringu sumo, ścigają się po linii i w labiryncie, a widzowie
        oglądają to z bliska. Robocomp tworzą członkowie Koła Naukowego Integra.
      </p>
      <ul class="rc__tags">
        <li v-for="t in tags" :key="t">{{ t }}</li>
      </ul>
      <a :href="href" class="rc__btn" target="_blank" rel="noopener">
        Przejdź na stronę Robocompa <span aria-hidden="true">↗</span>
      </a>
    </div>
  </section>
</template>

<script setup>
defineProps({
  href: { type: String, default: "https://www.robocomp.info" },
  // logo z oficjalnej strony; najlepiej skopiować je do public/ i podać tu lokalną ścieżkę
  logo: {
    type: String,
    default: "https://www.robocomp.dev/logo/robocomp_logotyp.png",
  },
  // ustaw na true, jeśli logo jest ciemne i ginie na ciemnym tle
  logoOnLight: { type: Boolean, default: false },
  // kategorie z robocomp.info
  tags: {
    type: Array,
    default: () => [
      "Sumo",
      "Line Follower",
      "Micromouse",
      "Smash Bots",
      "Robosprint",
      "Freestyle",
    ],
  },
});
</script>

<style scoped>
.rc {
  --rc-accent: #f59e0b;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  align-items: stretch;
  margin: 4rem 0;
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  color: inherit;
}
@media (max-width: 760px) {
  .rc {
    grid-template-columns: 1fr;
  }
}

/* lewa część: ciemna "arena" ze światłem punktowym i logo */
.rc__stage {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 260px;
  padding: 2rem;
  overflow: hidden;
  background:
    radial-gradient(
      60% 60% at 50% 45%,
      rgba(245, 158, 11, 0.28),
      transparent 70%
    ),
    repeating-linear-gradient(
      0deg,
      rgba(255, 255, 255, 0.04) 0 1px,
      transparent 1px 28px
    ),
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.04) 0 1px,
      transparent 1px 28px
    ),
    #0b0f19;
}
.rc__stage--light {
  background:
    radial-gradient(
      60% 60% at 50% 45%,
      rgba(245, 158, 11, 0.22),
      transparent 70%
    ),
    repeating-linear-gradient(
      0deg,
      rgba(0, 0, 0, 0.05) 0 1px,
      transparent 1px 28px
    ),
    repeating-linear-gradient(
      90deg,
      rgba(0, 0, 0, 0.05) 0 1px,
      transparent 1px 28px
    ),
    #f8fafc;
}
/* obracający się pierścień jak ring sumo */
.rc__ring {
  position: absolute;
  width: min(78%, 300px);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px dashed rgba(245, 158, 11, 0.45);
  animation: rc-spin 30s linear infinite;
}
@keyframes rc-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .rc__ring {
    animation: none;
  }
}

.rc__logo {
  position: relative;
  width: min(82%, 340px);
  height: auto;
  margin: 0 !important;
  filter: drop-shadow(0 8px 24px rgba(0, 0, 0, 0.35));
  transition: transform 0.4s ease;
}
.rc__stage:hover .rc__logo {
  transform: scale(1.04);
}

/* prawa część: tekst w kolorach motywu */
.rc__body {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2.25rem 2.5rem;
}
.rc__eyebrow {
  margin: 0 0 0.4rem !important;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--rc-accent) !important;
}
.rc__title {
  margin: 0 0 0.75rem !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: clamp(1.5rem, 2.6vw, 2rem) !important;
  font-weight: 800;
  line-height: 1.2;
  color: inherit !important;
}
.rc__text {
  margin: 0 0 1.1rem !important;
  max-width: 38rem;
  line-height: 1.65;
  color: inherit !important;
  opacity: 0.8;
  text-align: left !important;
}
.rc__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin: 0 0 1.5rem !important;
  padding: 0 !important;
  list-style: none !important;
}
.rc__tags li {
  margin: 0 !important;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  font-size: 0.75rem;
  font-weight: 600;
}
.rc__tags li::before {
  content: none !important;
}
.rc__btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  background: var(--rc-accent);
  color: #111827 !important;
  font-weight: 700;
  text-decoration: none !important;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.rc__btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(245, 158, 11, 0.35);
}
</style>
