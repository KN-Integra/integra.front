<!-- Hero strony głównej. Nawigacja jest teraz w site-header (layouts/default.vue), więc tu jej nie ma. -->
<script setup lang="ts">
// @ts-expect-error
import style from "./index-header.module.css";

const classes = style;
</script>

<template>
  <header :class="classes['index-header']">
    <div
      class="container mx-auto w-full px-4 flex flex-col items-center text-center gap-6"
    >
      <span
        class="text-xs md:text-sm font-semibold tracking-[0.35rem] uppercase opacity-80"
      >
        Koło Naukowe AGH
      </span>

      <h1
        class="m-0 text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-none"
      >
        Integra
      </h1>

      <p class="m-0 max-w-2xl text-lg md:text-2xl leading-relaxed opacity-90">
        Gromadzimy ludzi z pasją, którzy budując roboty rozwijają swoje
        zainteresowania. Integra to jest to!
      </p>

      <div class="flex flex-wrap justify-center gap-3 mt-2">
        <nuxt-link
          to="/blog/projects"
          class="py-3 px-7 rounded-full font-semibold bg-orange-500 text-black hover:bg-orange-400 transition"
        >
          Zobacz nasze projekty
        </nuxt-link>
        <nuxt-link
          to="https://www.facebook.com/knintegra"
          target="_blank"
          rel="noopener noreferrer"
          class="py-3 px-7 rounded-full font-semibold border border-current hover:bg-white/10 transition"
        >
          Polub nas na Facebooku ↗
        </nuxt-link>
      </div>
    </div>

    <!-- strzałka zachęcająca do przewinięcia -->
    <a href="#start" :class="classes['scroll-hint']" aria-label="Przewiń w dół">
      <svg
        viewBox="0 0 24 24"
        width="28"
        height="28"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </a>
  </header>
  <div id="start" />
</template>
