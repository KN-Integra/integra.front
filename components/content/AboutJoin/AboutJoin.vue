<!-- "Jak do nas dołączyć" w trzech krokach. W markdownie: ::about-join ... :: -->
<template>
  <section id="dolacz" class="aj not-prose">
    <ol class="aj__steps">
      <li v-for="(s, i) in steps" :key="s.title" class="aj__step">
        <span class="aj__no">{{ i + 1 }}</span>
        <strong class="aj__title">{{ s.title }}</strong>
        <span class="aj__text">{{ s.text }}</span>
        <component
          :is="s.href ? 'a' : NuxtLink"
          v-bind="
            s.href
              ? { href: s.href, target: '_blank', rel: 'noopener' }
              : { to: s.to }
          "
          class="aj__link"
        >
          {{ s.link }}
        </component>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { resolveComponent } from "vue";

const NuxtLink = resolveComponent("NuxtLink");

const steps = [
  {
    title: "Odezwij się",
    text: "Napisz do nas albo zaczep nas na Facebooku. Studiujesz na dowolnym wydziale AGH? Wystarczy.",
    link: "Kontakt →",
    to: "/blog/contact",
  },
  {
    title: "Wybierz projekt",
    text: "Dołącz do jednego z naszych robotów albo przyjdź z własnym pomysłem.",
    link: "Aktualne projekty →",
    to: "/blog/projects/current",
  },
  {
    title: "Buduj i startuj",
    text: "Testuj swoje konstrukcje na zawodach, a co roku współtwórz Festiwal Robotyki Robocomp.",
    link: "Robocomp ↗",
    href: "https://www.robocomp.info",
  },
];
</script>

<style scoped>
.aj {
  margin: 1.5rem 0 3rem;
  color: inherit;
  scroll-margin-top: 90px;
}
.aj__steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
  counter-reset: none;
}
.aj__step {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0 !important;
  padding: 1.5rem 1.4rem !important;
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  text-align: left;
}
.aj__step::before {
  content: none !important;
}
.aj__no {
  display: grid;
  place-items: center;
  width: 2.4rem;
  height: 2.4rem;
  margin-bottom: 0.4rem;
  border-radius: 50%;
  background: #f5b301;
  color: #111827;
  font-weight: 800;
  font-size: 1.1rem;
}
.aj__title {
  font-size: 1.1rem;
}
.aj__text {
  font-size: 0.93rem;
  line-height: 1.6;
  opacity: 0.78;
  flex: 1;
}
.aj__link {
  align-self: flex-start;
  margin-top: 0.4rem;
  font-weight: 700;
  font-size: 0.9rem;
  color: #a16207 !important;
  text-decoration: none !important;
}
.aj__link:hover {
  text-decoration: underline !important;
}
:global(.dark) .aj__link {
  color: #f5b301 !important;
}
</style>
