<template>
  <div class="min-h-screen w-full flex flex-col" style="overflow-x: clip">
    <!-- overflow-x: clip zamiast overflow-y-auto: stary wrapper był kontenerem przewijania
         i psuł przyklejanie elementów (sticky) i nasłuchiwanie przewijania okna.
         Ten komentarz musi być W ŚRODKU diva: komentarz nad nim robi z layoutu "dwa korzenie". -->
    <site-header />

    <slot />

    <large-footer />
    <site-footer />

    <!-- okno z profilem członka (strona /blog/members) -->
    <member-modal />
  </div>
</template>

<style>
/* kotwice (np. ze spisu treści) nie chowają się pod przyklejonym nagłówkiem */
html {
  scroll-padding-top: 84px;
  scroll-behavior: smooth;
}
</style>
