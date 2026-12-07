<!--
  Sekcja sponsorów nad stopką.
  Klasy Tailwind są w szablonie, a nie w .module.css: w module CSS klasa "dark"
  z dark:... dostawała hash i ciemny motyw w ogóle nie działał.
  Logo sponsora stoi na białej karcie, żeby było widoczne w obu motywach.
-->
<script setup lang="ts">
interface Sponsor {
  name: string;
  href: string;
  logo: string;
}

// żeby dodać sponsora, dopisz go tutaj
const sponsors: Sponsor[] = [
  {
    name: "Nordic Semiconductor",
    href: "https://www.nordicsemi.com/",
    logo: "https://www.nordicsemi.com/-/media/Images/Logos/LogoTransparentRGBHorizontal.svg",
  },
];
</script>

<template>
  <section
    class="mt-auto border-t border-zinc-300 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
    aria-labelledby="sponsors-title"
  >
    <div
      class="w-full max-w-7xl mx-auto px-6 md:px-8 py-12 flex flex-col md:flex-row md:items-center gap-8 md:gap-16"
    >
      <div class="md:w-1/3">
        <p
          class="m-0 mb-2 text-xs font-bold tracking-[0.15em] uppercase text-amber-700 dark:text-amber-400"
        >
          Wspierają nas
        </p>
        <h2
          id="sponsors-title"
          class="m-0 mb-3 text-2xl md:text-3xl font-extrabold text-inherit"
        >
          Sponsorzy
        </h2>
        <p
          class="m-0 mb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
        >
          Dzięki nim możemy budować roboty i organizować Robocomp.
        </p>
        <nuxt-link
          to="/blog/contact#wspolpraca"
          class="inline-block text-sm font-semibold no-underline text-amber-700 dark:text-amber-400 hover:underline"
        >
          Zostań naszym sponsorem →
        </nuxt-link>
      </div>

      <ul class="m-0 p-0 list-none flex flex-wrap gap-4 md:flex-1">
        <li v-for="s in sponsors" :key="s.name">
          <nuxt-link
            :to="s.href"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center justify-center h-24 w-64 px-6 rounded-2xl bg-white border border-zinc-200 dark:border-transparent shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            :aria-label="s.name"
          >
            <img
              :src="s.logo"
              :alt="s.name"
              class="max-h-12 w-auto m-0"
              loading="lazy"
            />
          </nuxt-link>
        </li>
      </ul>
    </div>
  </section>
</template>
