<template>
  <div class="index-page">
    <Head>
      <Title>Koło Naukowe Integra AGH</Title>
    </Head>

    <index-header />

    <main class="container mx-auto px-4">
      <!-- Liczniki -->
      <section class="home-section">
        <MemberStats items="members,current,finished" links />
      </section>

      <div class="home-layout">
        <!-- Lewa, główna kolumna -->
        <div class="home-main">
          <!-- Krótko o nas: szczegóły są na stronie O nas -->
          <section class="intro">
            <p class="intro__text">
              Od ponad 10 lat budujemy
              <strong>roboty mobilne i autonomiczne</strong>
              przy Katedrze Automatyki i Robotyki AGH. Zrzeszamy studentów z
              całej uczelni.
            </p>
            <NuxtLink to="/blog/about" class="home-more"
              >Więcej o nas →</NuxtLink
            >
          </section>

          <!-- Projekty -->
          <section class="home-section">
            <div class="home-head">
              <h2 class="home-title">Nad czym pracujemy</h2>
              <NuxtLink to="/blog/projects" class="home-more"
                >Wszystkie projekty →</NuxtLink
              >
            </div>
            <ProjectsShowcase folder="current" />
          </section>

          <!-- Robocomp: nasz festiwal, ale pod projektami, żeby nie przykrywał Integry -->
          <RobocompBanner />
        </div>

        <!-- Prawa kolumna: aktualności (na telefonie spadają pod spód) -->
        <aside class="home-aside">
          <LatestArticles :limit="3" compact />
        </aside>
      </div>

      <!-- Kontakt: osobno dla studentów i dla firm / organizacji -->
      <section class="contact" aria-label="Kontakt">
        <div class="contact__card contact__card--join">
          <p class="contact__eyebrow">Dla studentów</p>
          <h2>Chcesz budować z nami roboty?</h2>
          <p>
            Zrzeszamy studentów z całej AGH, nie trzeba mieć doświadczenia.
            Odezwij się, chętnie opowiemy o naszych projektach.
          </p>
          <NuxtLink
            to="/blog/contact#dolacz"
            class="contact__btn contact__btn--dark"
            >Dołącz do nas</NuxtLink
          >
        </div>

        <div class="contact__card contact__card--biz">
          <p class="contact__eyebrow">Dla firm i organizacji</p>
          <h2>Porozmawiajmy o współpracy</h2>
          <ul>
            <li>sponsoring Festiwalu Robotyki Robocomp i naszych projektów,</li>
            <li>wspólne projekty, prace badawcze i staże dla członków koła,</li>
            <li>pokazy robotów i warsztaty na wydarzeniach.</li>
          </ul>
          <NuxtLink
            to="/blog/contact#wspolpraca"
            class="contact__btn contact__btn--accent"
            >Skontaktuj się z PR/FR</NuxtLink
          >
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
// Jawny import: jeśli pliku nie ma w components/content/RobocompBanner/, build pokaże błąd zamiast cicho nic nie renderować.
import RobocompBanner from "~/components/content/RobocompBanner/RobocompBanner.vue";
</script>

<style scoped>
.home-section {
  margin: 4rem 0;
}
.home-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.home-title {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 700;
  margin: 0 0 1.5rem;
}
.home-more {
  display: inline-block;
  padding: 0.4rem 1rem;
  border-radius: 999px;
  border: 1px solid rgba(245, 179, 1, 0.55);
  color: #a16207; /* ciemniejsze złoto: czytelne na białym */
  font-weight: 700;
  font-size: 0.9rem;
  text-decoration: none;
  white-space: nowrap;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}
.home-more:hover {
  background: #f5b301;
  color: #111827;
}

.home-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 3rem;
  margin: 1rem 0 4rem;
}
@media (min-width: 1024px) {
  .home-layout {
    grid-template-columns: minmax(0, 1fr) 300px;
  }
  .home-aside {
    position: sticky;
    top: calc(64px + 1.5rem); /* pod zmniejszonym nagłówkiem (64 px) */
    align-self: start;
    padding-left: 2rem;
    border-left: 1px solid rgba(127, 127, 127, 0.2);
  }
}
.home-main > :first-child {
  margin-top: 0;
}
.home-main :deep(.rc) {
  margin-bottom: 0;
}

.intro {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem 2rem;
  flex-wrap: wrap;
}
.intro__text {
  margin: 0;
  max-width: 44rem;
  font-size: clamp(1.1rem, 2vw, 1.35rem);
  line-height: 1.6;
}

/* --- kontakt --- */
.contact {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.25rem;
  margin: 4rem 0 5rem;
}
.contact__card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 2.5rem 2.25rem;
  border-radius: 22px;
  text-align: left;
}
.contact__card h2 {
  margin: 0 0 0.75rem;
  font-size: clamp(1.5rem, 2.6vw, 2rem);
  font-weight: 800;
  line-height: 1.2;
  color: inherit;
}
.contact__card p,
.contact__card ul {
  margin: 0 0 1.75rem;
  line-height: 1.65;
  color: inherit;
}
.contact__card ul {
  padding-left: 1.2rem;
}
.contact__card li {
  margin: 0.3rem 0;
}
.contact__eyebrow {
  margin: 0 0 0.5rem !important;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.75;
}

/* studenci: złota karta, ciemny tekst — tak samo czytelna w jasnym i ciemnym motywie */
.contact__card--join {
  background: linear-gradient(135deg, #f5b301, #d48806);
  color: #111827;
}
/* firmy: obramowana karta w kolorach motywu */
.contact__card--biz {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, currentColor 4%, transparent);
}

.contact__btn {
  margin-top: auto;
  display: inline-block;
  padding: 0.8rem 1.8rem;
  border-radius: 999px;
  font-weight: 700;
  text-decoration: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.contact__btn:hover {
  transform: translateY(-2px);
}
.contact__btn--dark {
  background: #111827;
  color: #fff;
}
.contact__btn--accent {
  background: #f5b301;
  color: #111827;
}
.contact__btn--accent:hover {
  box-shadow: 0 8px 22px rgba(245, 179, 1, 0.35);
}

/* w ciemnym motywie jaśniejsze złoto */
:global(.dark) .home-more {
  color: #f5b301;
}
:global(.dark) .home-more:hover {
  color: #111827;
}
</style>
