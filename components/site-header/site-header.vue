<!--
  Główny nagłówek strony. Na górze strony jest duży (pełne logo, duże menu),
  po przewinięciu płynnie zmniejsza się do cienkiego paska i zostaje u góry.
  Wstawiony raz w layouts/default.vue, więc jest na każdej stronie.
-->
<script setup lang="ts">
import ThemeSwitcher from "@/components/theme-switcher.vue";
import { APP_TITLE } from "@/settings/constants";

// logo poziome ma jasny napis "egra" (pod ciemne tło), więc w jasnym motywie
// pokazujemy wersję z ciemnym napisem
const LOGO_DARK_BG = "https://i.postimg.cc/0jVhbXr4/integra-icon.png";
const LOGO_LIGHT_BG = "https://i.postimg.cc/T2NmZ0t5/integra-logo.png";

interface MenuItem {
  _path: string;
  title: string;
  children?: { _path: string; title: string }[];
}

// Menu wpisane na sztywno: przewidywalne i niezależne od struktury treści.
// Żeby dodać pozycję, dopisz ją tutaj.
const sitemap = ref<MenuItem[]>([
  { _path: "/blog/about", title: "O nas" },
  {
    _path: "/blog/projects",
    title: "Projekty",
    children: [
      { _path: "/blog/projects", title: "Wszystkie projekty" },
      { _path: "/blog/projects/current", title: "Aktualne" },
      { _path: "/blog/projects/finished", title: "Zrealizowane" },
    ],
  },
  { _path: "/blog/articles", title: "Aktualności" },
  { _path: "/blog/members", title: "Członkowie" },
  { _path: "/blog/contact", title: "Kontakt" },
]);

const route = useRoute();

const compact = ref(false);
const menuOpen = ref(false);
const openDropdown = ref<string | null>(null);
const navRef = ref<HTMLElement | null>(null);

// sekcja z podstronami (poza aktualnościami, tam idziemy prosto do listy)
const hasChildren = (s: MenuItem) => !!s.children?.length;

const isActive = (path: string) =>
  route.path === path || (path !== "/" && route.path.startsWith(path + "/"));

function onScroll() {
  // histereza, żeby nagłówek nie migał na granicy
  const y = window.scrollY;
  if (!compact.value && y > 80) compact.value = true;
  else if (compact.value && y < 20) compact.value = false;
}
function onDocumentClick(e: MouseEvent) {
  if (navRef.value && !navRef.value.contains(e.target as Node))
    openDropdown.value = null;
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") {
    openDropdown.value = null;
    menuOpen.value = false;
  }
}
// na komputerze podmenu otwiera się po najechaniu, na telefonie po kliknięciu
const canHover = () =>
  window.matchMedia("(hover: hover) and (min-width: 1024px)").matches;
let closeTimer: ReturnType<typeof setTimeout> | undefined;
function hoverOpen(site: MenuItem) {
  if (!hasChildren(site) || !canHover()) return;
  clearTimeout(closeTimer);
  openDropdown.value = site._path;
}
function hoverClose(site: MenuItem) {
  if (!hasChildren(site) || !canHover()) return;
  // małe opóźnienie, żeby menu nie znikało przy przejeżdżaniu myszką do podmenu
  closeTimer = setTimeout(() => {
    if (openDropdown.value === site._path) openDropdown.value = null;
  }, 150);
}
function toggleDropdown(path: string) {
  openDropdown.value = openDropdown.value === path ? null : path;
}

onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onKeydown);
});
onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  document.removeEventListener("click", onDocumentClick);
  document.removeEventListener("keydown", onKeydown);
});

watch(
  () => route.path,
  () => {
    openDropdown.value = null;
    menuOpen.value = false;
  },
);
</script>

<template>
  <!-- rezerwuje miejsce pod przyklejony nagłówek, żeby treść nie wjechała pod spód -->
  <div class="sh-spacer" aria-hidden="true" />

  <header
    ref="navRef"
    class="sh bg-white/85 dark:bg-zinc-950/85 text-zinc-900 dark:text-zinc-100"
    :class="{ 'sh--compact': compact, 'sh--open': menuOpen }"
  >
    <div class="sh__inner">
      <nuxt-link
        to="/"
        class="sh__brand"
        :aria-label="`${APP_TITLE} – strona główna`"
      >
        <img
          :src="LOGO_LIGHT_BG"
          :alt="APP_TITLE"
          class="sh__icon sh__icon--light"
        />
        <img :src="LOGO_DARK_BG" alt="" class="sh__icon sh__icon--dark" />
      </nuxt-link>

      <nav class="sh__nav" aria-label="Menu główne">
        <ul class="sh__links">
          <li
            v-for="site in sitemap"
            :key="site._path"
            class="sh__item"
            @mouseenter="hoverOpen(site)"
            @mouseleave="hoverClose(site)"
          >
            <nuxt-link
              v-if="!hasChildren(site)"
              :to="site._path"
              class="sh__link"
              :class="{ 'is-active': isActive(site._path) }"
              :aria-current="route.path === site._path ? 'page' : undefined"
            >
              {{ site.title }}
            </nuxt-link>

            <template v-else>
              <button
                type="button"
                class="sh__link"
                :class="{ 'is-active': isActive(site._path) }"
                :aria-expanded="openDropdown === site._path"
                @click="toggleDropdown(site._path)"
              >
                {{ site.title }}
                <svg
                  class="sh__chev"
                  :class="{ 'is-open': openDropdown === site._path }"
                  viewBox="0 0 20 20"
                  width="12"
                  height="12"
                  aria-hidden="true"
                >
                  <path
                    d="M5 7l5 6 5-6"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
              <ul
                v-show="openDropdown === site._path"
                class="sh__drop bg-white dark:bg-zinc-900"
              >
                <li v-for="child in site.children" :key="child._path">
                  <nuxt-link
                    :to="child._path"
                    class="sh__droplink"
                    :aria-current="
                      route.path === child._path ? 'page' : undefined
                    "
                  >
                    {{ child.title }}
                  </nuxt-link>
                </li>
              </ul>
            </template>
          </li>
        </ul>
      </nav>

      <div class="sh__actions">
        <theme-switcher />
        <button
          type="button"
          class="sh__burger"
          :aria-expanded="menuOpen"
          aria-label="Otwórz menu"
          @click="menuOpen = !menuOpen"
        >
          <span /><span /><span />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.sh-spacer {
  height: var(--sh-h-big);
}

.sh {
  --sh-h-big: 120px;
  --sh-h-small: 64px;
  --sh-accent: #c9a227;
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 50;
  height: var(--sh-h-big);
  backdrop-filter: saturate(160%) blur(12px);
  -webkit-backdrop-filter: saturate(160%) blur(12px);
  border-bottom: 1px solid transparent;
  transition:
    height 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
}
.sh-spacer {
  --sh-h-big: 120px;
}
.sh--compact {
  height: var(--sh-h-small);
  border-bottom-color: color-mix(in srgb, currentColor 10%, transparent);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.08);
}

.sh__inner {
  display: flex;
  align-items: center;
  gap: 2rem;
  height: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

/* logo: ikona + nazwa tekstem; przy zmniejszeniu wszystko płynnie maleje */
.sh__brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
  color: inherit !important;
  text-decoration: none !important;
}
.sh__icon {
  display: block;
  height: 72px;
  width: auto;
  max-width: none;
  margin: 0 !important;
  background: none !important;
  box-shadow: none !important;
  filter: none !important;
  transition: height 0.3s ease;
}
.sh--compact .sh__icon {
  height: 40px;
}
.sh__icon--dark {
  display: none;
}
:global(.dark) .sh__icon--light {
  display: none;
}
:global(.dark) .sh__icon--dark {
  display: block;
}

/* menu */
.sh__nav {
  flex: 1;
  display: flex;
  justify-content: center;
}
.sh__links {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.sh__item {
  position: relative;
}
/* niewidoczny "mostek" między przyciskiem a podmenu, żeby hover się nie urywał */
.sh__item::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 0.6rem;
}
.sh__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.5rem 0.9rem;
  border-radius: 999px;
  font-size: 1.1rem;
  font-weight: 600;
  white-space: nowrap;
  color: inherit !important;
  background: none;
  border: 0;
  cursor: pointer;
  text-decoration: none !important;
  transition:
    font-size 0.3s ease,
    background 0.2s ease;
}
.sh--compact .sh__link {
  font-size: 0.95rem;
}
.sh__link:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.sh__link::after {
  content: "";
  position: absolute;
  left: 0.9rem;
  right: 0.9rem;
  bottom: 0.2rem;
  height: 2px;
  border-radius: 2px;
  background: var(--sh-accent);
  transform: scaleX(0);
  transition: transform 0.25s ease;
}
.sh__link.is-active::after {
  transform: scaleX(1);
}
.sh__chev {
  transition: transform 0.2s ease;
}
.sh__chev.is-open {
  transform: rotate(180deg);
}

.sh__drop {
  position: absolute;
  left: 50%;
  top: calc(100% + 0.5rem);
  z-index: 10;
  transform: translateX(-50%);
  min-width: 13rem;
  max-height: 70vh;
  overflow-y: auto;
  margin: 0;
  padding: 0.4rem;
  list-style: none;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}
.sh__droplink {
  display: block;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  font-size: 0.95rem;
  color: inherit;
  text-decoration: none;
}
.sh__droplink:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}

.sh__actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
}

/* hamburger tylko na małych ekranach */
.sh__burger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  padding: 0 9px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, currentColor 15%, transparent);
  background: none;
  color: inherit;
  cursor: pointer;
}
.sh__burger span {
  display: block;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
  transition:
    transform 0.25s ease,
    opacity 0.2s ease;
}
.sh--open .sh__burger span:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}
.sh--open .sh__burger span:nth-child(2) {
  opacity: 0;
}
.sh--open .sh__burger span:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

@media (max-width: 1023px) {
  .sh {
    --sh-h-big: 88px;
  }
  .sh-spacer {
    --sh-h-big: 88px;
  }
  .sh__icon {
    height: 48px;
  }
  .sh__burger {
    display: flex;
  }
  .sh__inner {
    justify-content: space-between;
  }
  .sh__nav {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    display: none;
    padding: 0.75rem 1rem 1.25rem;
    background: inherit;
    backdrop-filter: inherit;
    border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent);
  }
  .sh--open .sh__nav {
    display: block;
  }
  .sh__links {
    flex-direction: column;
    align-items: stretch;
  }
  .sh__link {
    width: 100%;
    justify-content: space-between;
    border-radius: 10px;
  }
  .sh__link::after {
    display: none;
  }
  .sh__link.is-active {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
  .sh__drop {
    position: static;
    transform: none;
    box-shadow: none;
    margin: 0.25rem 0 0.5rem 0.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sh,
  .sh__icon,
  .sh__link {
    transition: none;
  }
}
</style>
