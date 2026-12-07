<script setup lang="ts">
const colorMode = useColorMode();

// faktycznie wyświetlany motyw (przy "system" to motyw systemu)
const isDark = computed(() => colorMode.value === "dark");

/**
 * Przełącza na przeciwny motyw niż aktualnie widoczny.
 */
function toggleTheme(): void {
  colorMode.preference = isDark.value ? "light" : "dark";
}
</script>

<template>
  <button
    type="button"
    class="inline-flex relative gap-x-3 px-1 py-1 border-solid border-2 rounded-3xl border-black dark:border-white"
    title="Zmień motyw"
    aria-label="Zmień motyw"
    :aria-pressed="isDark"
    @click="toggleTheme"
  >
    <lazy-client-only>
      <fa-icon icon="fa-solid fa-moon" class="h-4 w-4" />
      <fa-icon icon="fa-regular fa-sun" class="h-4 w-4" />

      <div
        class="absolute rounded-xl h-5 w-5 top-0.5 left-0.5 dark:left-[calc(100%_-_22px)] duration-300 ease-in-out bg-black dark:bg-white"
      ></div>
    </lazy-client-only>
  </button>
</template>
