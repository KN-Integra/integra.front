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

      <!-- Czym się zajmujemy -->
      <section class="home-section">
        <h2 class="home-title">Czym się zajmujemy</h2>
        <div class="features">
          <div v-for="(f, i) in features" :key="f.title" class="feature">
            <span class="feature__num">{{ String(i + 1).padStart(2, '0') }}</span>
            <h3>{{ f.title }}</h3>
            <p>{{ f.text }}</p>
          </div>
        </div>
      </section>

      <!-- Projekty -->
      <section class="home-section">
        <div class="home-head">
          <h2 class="home-title">Nad czym pracujemy</h2>
          <NuxtLink to="/blog/projects" class="home-more">Wszystkie projekty →</NuxtLink>
        </div>
        <ProjectsShowcase folder="current" />
      </section>

      <!-- Aktualności -->
      <LatestArticles :limit="3" />

      <!-- Dołącz -->
      <section class="cta">
        <h2>Chcesz budować z nami roboty?</h2>
        <p>Zrzeszamy studentów z całej AGH. Odezwij się, chętnie opowiemy o naszych projektach.</p>
        <NuxtLink to="/blog/contact" class="cta__btn">Napisz do nas</NuxtLink>
      </section>
    </main>
  </div>
</template>

<script setup>
const features = [
  {
    title: 'Roboty mobilne i autonomiczne',
    text: 'Tworzymy i ciągle udoskonalamy roboty, a przy okazji rozwijamy własne umiejętności i zainteresowania.',
  },
  {
    title: 'Festiwal Robotyki Robocomp',
    text: 'Co roku organizujemy Robocomp, festiwal robotyki, w którym rywalizują konstrukcje z całej Polski.',
  },
  {
    title: 'Konferencje i pomaganie',
    text: 'Prezentujemy projekty na konferencjach i warsztatach, a także angażujemy się w akcje charytatywne, takie jak Szlachetna Paczka.',
  },
]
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
  font-weight: 600;
  color: inherit;
  opacity: 0.75;
  text-decoration: none;
}
.home-more:hover { opacity: 1; }

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
}
.feature {
  padding: 1.75rem;
  border-radius: 16px;
  background: rgba(127, 127, 127, 0.08);
}
.feature__num {
  display: block;
  font-size: 2rem;
  font-weight: 800;
  opacity: 0.25;
  margin-bottom: 0.75rem;
}
.feature h3 {
  margin: 0 0 0.5rem;
  font-size: 1.2rem;
  font-weight: 700;
}
.feature p {
  margin: 0;
  opacity: 0.8;
  line-height: 1.6;
}

.cta {
  margin: 4rem 0 5rem;
  padding: 3rem 2rem;
  border-radius: 20px;
  text-align: center;
  background: #111827;
  color: #fff;
}
.cta h2 {
  margin: 0 0 0.75rem;
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 700;
  color: #fff;
}
.cta p {
  margin: 0 auto 1.75rem;
  max-width: 40rem;
  opacity: 0.8;
}
.cta__btn {
  display: inline-block;
  padding: 0.8rem 1.8rem;
  border-radius: 999px;
  background: #fff;
  color: #111827;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.2s ease;
}
.cta__btn:hover { transform: translateY(-2px); }
</style>
