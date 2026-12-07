<!--
  Dolny pasek stopki. Klasy Tailwind w szablonie zamiast .module.css
  (w module CSS ciemny motyw nie działał). Linki takie same jak w nagłówku.
-->
<script setup lang="ts">
const year = new Date().getFullYear();

const links = [
  { to: "/blog/about", title: "O nas" },
  { to: "/blog/projects", title: "Projekty" },
  { to: "/blog/articles", title: "Aktualności" },
  { to: "/blog/members", title: "Członkowie" },
  { to: "/blog/contact", title: "Kontakt" },
];
</script>

<template>
  <footer
    class="bg-zinc-200 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-t border-zinc-300 dark:border-zinc-800"
  >
    <div
      class="w-full max-w-7xl mx-auto px-6 md:px-8 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm"
    >
      <span>
        © {{ year }}
        <nuxt-link
          to="/"
          class="font-semibold text-zinc-900 dark:text-zinc-100 no-underline hover:underline"
        >
          Koło Naukowe Integra AGH
        </nuxt-link>
        ·
        <nuxt-link
          to="/StatutAkt.pdf"
          external
          target="_blank"
          class="no-underline hover:underline text-inherit"
        >
          Statut
        </nuxt-link>
        ·
        <a
          href="https://www.facebook.com/knintegra"
          target="_blank"
          rel="noopener noreferrer"
          class="no-underline hover:underline text-inherit"
        >
          Facebook
        </a>
      </span>

      <ul class="m-0 p-0 list-none flex flex-wrap gap-x-6 gap-y-2">
        <li v-for="l in links" :key="l.to">
          <nuxt-link
            :to="l.to"
            class="no-underline hover:underline text-inherit hover:text-zinc-900 dark:hover:text-white"
          >
            {{ l.title }}
          </nuxt-link>
        </li>
      </ul>
    </div>
  </footer>
</template>
