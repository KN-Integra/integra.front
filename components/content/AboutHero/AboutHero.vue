<!-- Otwarcie strony O nas. W markdownie: ::about-hero ... :: -->
<template>
  <section class="ah not-prose">
    <div class="ah__text">
      <p class="ah__eyebrow">Koło Naukowe AGH · od ponad 10 lat</p>
      <p class="ah__headline">
        Budujemy roboty, które <span>naprawdę jeżdżą, chodzą i walczą</span>.
      </p>
      <p class="ah__lead">
        Działamy przy Katedrze Automatyki i Robotyki na Wydziale EAIiIB AGH, ale
        zrzeszamy studentów z całej uczelni. Projektujemy mechanikę, lutujemy
        elektronikę, piszemy oprogramowanie i sprawdzamy to wszystko na
        zawodach.
      </p>
      <div class="ah__actions">
        <NuxtLink to="/blog/projects/current" class="ah__btn ah__btn--main"
          >Zobacz nasze roboty</NuxtLink
        >
        <NuxtLink to="/blog/contact#dolacz" class="ah__btn ah__btn--ghost"
          >Dołącz do nas →</NuxtLink
        >
      </div>
    </div>

    <div class="ah__logo-card" aria-hidden="true">
      <img src="https://i.postimg.cc/T2NmZ0t5/integra-logo.png" alt="" />
    </div>
  </section>
</template>

<style scoped>
.ah {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  align-items: center;
  gap: 2.5rem;
  margin: 1rem 0 3rem;
  color: inherit;
}
@media (max-width: 760px) {
  .ah {
    grid-template-columns: 1fr;
  }
  .ah__logo-card {
    max-width: 260px;
  }
}
.ah__eyebrow {
  margin: 0 0 0.75rem !important;
  font-size: 0.75rem !important;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #a16207 !important;
}
:global(.dark) .ah__eyebrow {
  color: #f5b301 !important;
}
.ah__headline {
  margin: 0 0 1rem !important;
  font-size: clamp(1.9rem, 4vw, 2.9rem) !important;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: inherit !important;
  text-align: left !important;
}
.ah__headline span {
  background: linear-gradient(transparent 62%, rgba(245, 179, 1, 0.45) 62%);
}
.ah__lead {
  margin: 0 0 1.75rem !important;
  max-width: 38rem;
  font-size: 1.05rem;
  line-height: 1.7;
  opacity: 0.8;
  color: inherit !important;
  text-align: left !important;
}
.ah__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.ah__btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  font-weight: 700;
  text-decoration: none !important;
  transition:
    transform 0.2s ease,
    background 0.2s ease;
}
.ah__btn:hover {
  transform: translateY(-2px);
}
.ah__btn--main {
  background: #f5b301;
  color: #111827 !important;
}
.ah__btn--ghost {
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  color: inherit !important;
}
.ah__btn--ghost:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}

/* logo na białej karcie, lekko przechylonej: widoczne w obu motywach */
.ah__logo-card {
  justify-self: center;
  width: 100%;
  max-width: 320px;
  padding: 2rem;
  border-radius: 24px;
  background: #fff;
  box-shadow:
    0 20px 50px rgba(0, 0, 0, 0.12),
    0 0 0 1px rgba(0, 0, 0, 0.04);
  transform: rotate(-3deg);
  transition: transform 0.4s ease;
}
.ah__logo-card:hover {
  transform: rotate(0deg) scale(1.02);
}
.ah__logo-card img {
  display: block;
  width: 100%;
  height: auto;
  margin: 0 !important;
}
</style>
