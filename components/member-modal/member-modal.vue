<!--
  Okno z profilem członka. Jedno na całą stronę: wstawione w layouts/default.vue.
  Otwierają je BoardMember i MemberList przez useMemberModal().
-->
<script setup>
// Celowo bez importów z composables/: okno działa nawet przy starszej wersji useMembers.js.
// Ten sam stan co useMemberModal() w useMembers.js (klucz 'kn-member-modal').
const p = useState("kn-member-modal", () => null);
const close = () => {
  p.value = null;
};

// Projekty osoby. Listę projektów wczytuje lista członków (MemberGroup, klucz 'kn-project-index'),
// tu tylko ją czytamy. Gdy jej nie ma, projekty pokażą się jako zwykły tekst bez linku.
// Dopasowanie jak w useProjects.js: id, folder, tytuł, aliases; bez wielkości liter i polskich znaków.
const projectKey = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[łŁ]/g, "l")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const { data: projectIndex } = useNuxtData("kn-project-index");
const projectByKey = computed(() => {
  const map = new Map();
  const list = projectIndex.value || [];
  for (const x of list)
    if (!map.has(projectKey(x.id))) map.set(projectKey(x.id), x);
  for (const x of list)
    for (const n of x.names || []) {
      const k = projectKey(n);
      if (k && !map.has(k)) map.set(k, x);
    }
  return map;
});
const projects = computed(() => {
  const raw = p.value?.projects;
  const list = (Array.isArray(raw) ? raw : String(raw || "").split(","))
    .map((x) => String(x).trim())
    .filter(Boolean);
  const seen = new Set();
  return list
    .map((r) => {
      const x = projectByKey.value.get(projectKey(r));
      return x
        ? { key: x.id, label: x.title, to: x.path }
        : { key: r, label: r, to: null };
    })
    .filter((x) => !seen.has(x.key) && seen.add(x.key));
});

const initials = computed(() =>
  (p.value?.name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase(),
);

const links = computed(() => {
  const x = p.value || {};
  return [
    x.github && { href: x.github, label: "GitHub", icon: "github" },
    x.linkedin && { href: x.linkedin, label: "LinkedIn", icon: "linkedin" },
    x.email && { href: `mailto:${x.email}`, label: "E-mail", icon: "mail" },
    x.www && { href: x.www, label: "Strona", icon: "www" },
  ].filter(Boolean);
});

const ICONS = {
  github:
    "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z",
  linkedin:
    "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.95 1.32-1.95 2.69V21h-4z",
  mail: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.2V17h16V7.2l-8 5.3-8-5.3zM5.3 7l6.7 4.4L18.7 7H5.3z",
  www: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15.7 15.7 0 0 0-1.4-4A8 8 0 0 1 18.9 8zM12 4.1c.8 1.1 1.5 2.4 1.9 3.9h-3.8c.4-1.5 1.1-2.8 1.9-3.9zM4.3 14a8 8 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4H4.3zm.8 2h3a15.7 15.7 0 0 0 1.4 4A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.4-4 15.7 15.7 0 0 0-1.4 4zM12 19.9c-.8-1.1-1.5-2.4-1.9-3.9h3.8c-.4 1.5-1.1 2.8-1.9 3.9zM14.3 14H9.7a14.6 14.6 0 0 1 0-4h4.6a14.6 14.6 0 0 1 0 4zm.2 6a15.7 15.7 0 0 0 1.4-4h3a8 8 0 0 1-4.4 4zm1.8-6a16.5 16.5 0 0 0 0-4h3.4a8 8 0 0 1 0 4h-3.4z",
};

function onKey(e) {
  if (e.key === "Escape") close();
}
watch(p, (v) => {
  if (!import.meta.client) return;
  document.documentElement.style.overflow = v ? "hidden" : "";
  if (v) window.addEventListener("keydown", onKey);
  else window.removeEventListener("keydown", onKey);
});
const route = useRoute();
watch(() => route.path, close);
</script>

<template>
  <Teleport to="body">
    <Transition name="mm">
      <div
        v-if="p"
        class="mm"
        role="dialog"
        aria-modal="true"
        :aria-label="p.name"
        @click.self="close"
      >
        <div
          class="mm__card bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
        >
          <button
            type="button"
            class="mm__close"
            aria-label="Zamknij"
            @click="close"
          >
            ✕
          </button>

          <!-- iskry przy otwarciu -->
          <span
            v-for="i in 10"
            :key="i"
            class="mm__spark"
            :style="{ '--i': i }"
            aria-hidden="true"
          />

          <div class="mm__photo-wrap">
            <img
              v-if="p.photo"
              :src="p.photo"
              :alt="p.name"
              class="mm__photo"
            />
            <div v-else class="mm__photo mm__photo--empty" aria-hidden="true">
              {{ initials }}
            </div>
          </div>

          <p v-if="p.group" class="mm__group">{{ p.group }}</p>
          <h2 class="mm__name">{{ p.name }}</h2>
          <p v-if="p.role" class="mm__role">{{ p.role }}</p>
          <p v-if="p.bio" class="mm__bio">{{ p.bio }}</p>

          <template v-if="projects.length">
            <p class="mm__label">Projekty</p>
            <ul class="mm__projects">
              <li v-for="pr in projects" :key="pr.key">
                <NuxtLink
                  v-if="pr.to"
                  :to="pr.to"
                  class="mm__proj mm__proj--link"
                  @click="close"
                  >{{ pr.label }} <span aria-hidden="true">→</span></NuxtLink
                >
                <span v-else class="mm__proj">{{ pr.label }}</span>
              </li>
            </ul>
          </template>

          <div v-if="links.length" class="mm__links">
            <a
              v-for="l in links"
              :key="l.label"
              :href="l.href"
              target="_blank"
              rel="noopener"
              class="mm__link"
              :aria-label="l.label"
              :title="l.label"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path :d="ICONS[l.icon]" />
              </svg>
            </a>
          </div>

          <NuxtLink v-if="p.page" :to="p.page" class="mm__page" @click="close"
            >Pełny profil →</NuxtLink
          >
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mm {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(5, 8, 15, 0.6);
  backdrop-filter: blur(6px);
}
.mm__card {
  position: relative;
  width: min(420px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  padding: 2.5rem 2rem 2rem;
  border-radius: 24px;
  text-align: center;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
}
.mm__close {
  position: absolute;
  top: 0.9rem;
  right: 0.9rem;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  border: 0;
  background: color-mix(in srgb, currentColor 8%, transparent);
  color: inherit;
  cursor: pointer;
}
.mm__close:hover {
  background: color-mix(in srgb, currentColor 16%, transparent);
}

.mm__photo-wrap {
  display: inline-block;
  padding: 5px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, #f5b301, #fde68a, #d48806, #f5b301);
  animation: mm-rot 6s linear infinite;
}
.mm__photo {
  display: block;
  width: 170px;
  height: 170px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid var(--mm-bg, #fff);
  animation: mm-rot 6s linear infinite reverse; /* zdjęcie stoi, kręci się tylko ramka */
}
:global(.dark) .mm__photo {
  --mm-bg: #18181b;
}
.mm__photo--empty {
  display: grid;
  place-items: center;
  font-size: 3.2rem;
  font-weight: 800;
  background: color-mix(in srgb, currentColor 10%, var(--mm-bg, #fff));
}
@keyframes mm-rot {
  to {
    transform: rotate(360deg);
  }
}

.mm__group {
  margin: 1.2rem 0 0.2rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #a16207;
}
:global(.dark) .mm__group {
  color: #f5b301;
}
.mm__name {
  margin: 0.6rem 0 0.2rem;
  font-size: 1.6rem;
  font-weight: 800;
  color: inherit;
}
.mm__group + .mm__name {
  margin-top: 0.1rem;
}
.mm__role {
  margin: 0 0 1rem;
  opacity: 0.7;
}
.mm__bio {
  margin: 0 0 1rem;
  line-height: 1.6;
  opacity: 0.85;
}
.mm__projects {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.4rem;
  margin: 0 0 1.2rem;
  padding: 0;
  list-style: none;
}
.mm__label {
  margin: 0 0 0.4rem;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.6;
}
.mm__projects li {
  margin: 0;
  padding: 0;
}
.mm__projects li::before {
  content: none !important;
}
.mm__proj {
  display: inline-block;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  font-size: 0.8rem;
  font-weight: 600;
}
.mm__proj--link {
  color: inherit !important;
  text-decoration: none !important;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease,
    transform 0.15s ease;
}
.mm__proj--link:hover,
.mm__proj--link:focus-visible {
  background: #f5b301;
  border-color: #f5b301;
  color: #111827 !important;
  transform: translateY(-1px);
  outline: none;
}
.mm__links {
  display: flex;
  justify-content: center;
  gap: 0.6rem;
  margin-bottom: 1.2rem;
}
.mm__link {
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 50%;
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  color: inherit;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}
.mm__link:hover {
  background: #f5b301;
  color: #111827;
  transform: translateY(-2px);
}
.mm__page {
  display: inline-block;
  padding: 0.7rem 1.5rem;
  border-radius: 999px;
  background: #f5b301;
  color: #111827;
  font-weight: 700;
  text-decoration: none;
}

/* iskry rozbiegające się przy otwarciu */
.mm__spark {
  position: absolute;
  top: 120px;
  left: 50%;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f5b301;
  opacity: 0;
  pointer-events: none;
  animation: mm-spark 0.9s ease-out forwards;
  animation-delay: 0.1s;
}
@keyframes mm-spark {
  0% {
    opacity: 1;
    transform: translate(-50%, 0) rotate(calc(var(--i) * 36deg)) translateY(0)
      scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, 0) rotate(calc(var(--i) * 36deg))
      translateY(-140px) scale(0.3);
  }
}

.mm-enter-active,
.mm-leave-active {
  transition: opacity 0.25s ease;
}
.mm-enter-active .mm__card {
  animation: mm-pop 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.mm-enter-from,
.mm-leave-to {
  opacity: 0;
}
@keyframes mm-pop {
  from {
    transform: scale(0.85);
  }
  to {
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mm__photo-wrap,
  .mm__photo,
  .mm__spark {
    animation: none;
  }
  .mm__spark {
    display: none;
  }
  .mm-enter-active .mm__card {
    animation: none;
  }
}
</style>
