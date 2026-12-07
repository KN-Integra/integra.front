<script setup lang="ts">
import ThemeSwitcher from "@/components/theme-switcher.vue";
import { APP_TITLE } from "@/settings/constants";
import getNavigationContent from "~/helpers/getNavigationContent";

import style from "./index-navigation.module.css";

import type { ISimpleSitemap } from "~/types";

const navbarOpen = ref(false);
const openDropdown = ref<string | null>(null);
const navRef = ref<HTMLElement | null>(null);
const route = useRoute();

const classes = computed(() => style);

const { data: sitemap } = useAsyncData<ISimpleSitemap[]>(
  "sitemap",
  getNavigationContent,
);

/**
 * Otwiera wskazane menu albo zamyka je, jeśli już jest otwarte.
 * @param path ścieżka sekcji, do której należy menu
 */
function toggleDropdown(path: string) {
  openDropdown.value = openDropdown.value === path ? null : path;
}

/**
 * Zamyka menu po kliknięciu poza nawigacją.
 * @param e zdarzenie kliknięcia
 */
function onDocumentClick(e: MouseEvent) {
  if (navRef.value && !navRef.value.contains(e.target as Node)) {
    openDropdown.value = null;
  }
}

/**
 * Zamyka menu klawiszem Escape.
 * @param e zdarzenie klawiatury
 */
function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") openDropdown.value = null;
}

onMounted(() => {
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", onDocumentClick);
  document.removeEventListener("keydown", onKeydown);
});

// po przejściu na inną stronę zamknij wszystko
watch(
  () => route.path,
  () => {
    openDropdown.value = null;
    navbarOpen.value = false;
  },
);
</script>

<template>
  <nav ref="navRef" class="p-2 w-full lg:mt-8 relative">
    <div
      class="flex flex-row flex-wrap lg:flex-col items-center justify-between w-full mx-auto gap-4"
    >
      <nuxt-link to="/" class="flex items-center">
        <img
          src="https://i.postimg.cc/0jVhbXr4/integra-icon.png"
          class="h-8 mr-3 sm:h-10 lg:h-16"
          :alt="`${APP_TITLE} Logo`"
        />
      </nuxt-link>

      <div>
        <theme-switcher class="lg:hidden" />

        <button
          type="button"
          :class="classes['navbar-button']"
          aria-controls="navbar-dropdown"
          :aria-expanded="navbarOpen"
          @click="navbarOpen = !navbarOpen"
        >
          <span class="sr-only">Open main menu</span>
          <lazy-client-only>
            <fa-icon icon="fa-solid fa-bars" class="h-4 w-4" />
          </lazy-client-only>
        </button>
      </div>

      <div
        id="navbar-dropdown"
        class="w-full lg:flex lg:justify-center"
        :class="`${classes['navbar-dropdown']} ${navbarOpen ? 'block' : classes['hide']}`"
      >
        <ul :class="classes['links-ul']">
          <li v-for="site in sitemap" :key="site._path.slice(1)">
            <!-- TODO: Think about if we should show a list of article categories here -->
            <nuxt-link
              v-if="
                !site.children ||
                site.children.length === 0 ||
                site._path === '/articles'
              "
              :to="site._path"
              :class="classes['navbar-link']"
              :aria-current="site._path === $route.path ? 'page' : undefined"
            >
              {{ site.title }}
            </nuxt-link>

            <div v-else class="relative">
              <button
                type="button"
                class="!flex items-center justify-start"
                :class="classes['navbar-link']"
                :aria-expanded="openDropdown === site._path"
                @click="toggleDropdown(site._path)"
              >
                {{ site.title }}

                <lazy-client-only>
                  <fa-icon
                    icon="fa-solid fa-chevron-down"
                    class="ml-2 h-3 w-3 transition-transform"
                    :class="{ 'rotate-180': openDropdown === site._path }"
                  />
                </lazy-client-only>
              </button>

              <div
                v-show="openDropdown === site._path"
                class="absolute left-0 z-10 w-full mt-2 lg:mt-4 overflow-hidden bg-white rounded-lg shadow-lg lg:w-48 dark:bg-zinc-700 lg:dark:text-white lg:dark:border-zinc-700 lg:dark:shadow-none"
              >
                <ul
                  class="flex flex-col p-2 space-y-2 max-h-80 overflow-y-auto"
                >
                  <li>
                    <nuxt-link
                      :to="site._path"
                      class="block py-2 pl-3 pr-4 lg:text-sm text-zinc-700 rounded hover:bg-zinc-100 lg:hover:bg-transparent lg:border-0 lg:hover:text-blue-700 lg:p-0 dark:text-zinc-400 lg:dark:hover:text-white dark:hover:bg-zinc-600 dark:hover:text-white lg:dark:hover:bg-transparent"
                      :aria-current="
                        site._path === $route.path ? 'page' : undefined
                      "
                    >
                      {{ site.title }}
                    </nuxt-link>
                  </li>

                  <li v-for="child in site.children" :key="child.title">
                    <nuxt-link
                      :to="child._path"
                      class="block py-2 pl-3 pr-4 lg:text-sm text-zinc-700 rounded hover:bg-zinc-100 lg:hover:bg-transparent lg:border-0 lg:hover:text-blue-700 lg:p-0 dark:text-zinc-400 lg:dark:hover:text-white dark:hover:bg-zinc-600 dark:hover:text-white lg:dark:hover:bg-transparent"
                      :aria-current="
                        child._path === $route.path ? 'page' : undefined
                      "
                    >
                      {{ child.title }}
                    </nuxt-link>
                  </li>
                </ul>
              </div>
            </div>
          </li>
          <li class="!hidden lg:!block !px-0" :class="classes['navbar-link']">
            <theme-switcher />
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>
