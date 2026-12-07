<!--
  Strona kontaktu z osobnymi kanałami dla różnych spraw.
  Wszystkie dane (maile, osoby, opisy) są w contact.md, w bloku YAML pod ::contact-hub.
  Puste pola (np. email: "") się nie pokazują, więc nic nie wyjdzie "na pół gotowe".
-->
<template>
  <div class="ch not-prose">
    <!-- 1. szybki wybór: kim jesteś -->
    <p class="ch__ask">W jakiej sprawie piszesz?</p>
    <nav class="ch__pick" aria-label="Wybierz sprawę">
      <a
        v-for="c in channels"
        :key="c.id"
        :href="`#${c.id}`"
        class="pick"
        :style="{ '--c': c.color || '#f5b301' }"
      >
        <span class="pick__icon" aria-hidden="true">{{ c.icon }}</span>
        <span class="pick__title">{{ c.audience }}</span>
        <span class="pick__sub">{{ c.title }}</span>
        <span class="pick__go" aria-hidden="true">↓</span>
      </a>
    </nav>

    <!-- 2. szczegóły każdego kanału -->
    <section
      v-for="c in channels"
      :id="c.id"
      :key="c.id"
      class="chan"
      :class="{ 'chan--hl': highlighted === c.id }"
      :style="{ '--c': c.color || '#f5b301' }"
    >
      <header class="chan__head">
        <span class="chan__icon" aria-hidden="true">{{ c.icon }}</span>
        <div>
          <p class="chan__audience">{{ c.audience }}</p>
          <h2 class="chan__title">{{ c.title }}</h2>
        </div>
      </header>

      <p v-if="c.text" class="chan__text">{{ c.text }}</p>
      <ul v-if="c.topics?.length" class="chan__topics">
        <li v-for="t in c.topics" :key="t">{{ t }}</li>
      </ul>

      <div class="chan__actions">
        <a v-if="c.email" :href="`mailto:${c.email}`" class="btn btn--main"
          >✉ {{ c.email }}</a
        >
        <button
          v-if="c.email"
          type="button"
          class="btn btn--ghost"
          @click="copy(c.email)"
        >
          {{ copied === c.email ? "Skopiowano ✓" : "Kopiuj adres" }}
        </button>
        <a
          v-for="l in c.links || []"
          :key="l.href"
          :href="l.href"
          class="btn btn--ghost"
          target="_blank"
          rel="noopener"
        >
          {{ l.label }} ↗
        </a>
      </div>

      <!-- osoby odpowiedzialne -->
      <ul v-if="c.people?.length" class="people">
        <li v-for="p in c.people" :key="p.name" class="person">
          <img
            v-if="p.photo"
            :src="p.photo"
            :alt="p.name"
            class="person__ava"
          />
          <span
            v-else
            class="person__ava person__ava--empty"
            aria-hidden="true"
            >{{ initials(p.name) }}</span
          >
          <span class="person__info">
            <strong class="person__name">{{ p.name }}</strong>
            <span v-if="p.role" class="person__role">{{ p.role }}</span>
            <span class="person__links">
              <a
                v-if="p.email"
                :href="`mailto:${p.email}`"
                class="person__link"
                :title="p.email"
                >✉ {{ p.email }}</a
              >
              <a
                v-if="p.phone"
                :href="`tel:${p.phone.replace(/\s/g, '')}`"
                class="person__link"
                >☎ {{ p.phone }}</a
              >
            </span>
          </span>
        </li>
      </ul>
    </section>

    <!-- 3. gdzie nas znaleźć + opiekun koła -->
    <section v-if="addr || supervisor?.name" class="where">
      <div v-if="addr" class="where__box">
        <p class="chan__audience">📍 Gdzie nas znaleźć</p>
        <p class="where__addr">{{ addr }}</p>
        <p v-if="place?.room" class="where__room">{{ place.room }}</p>
        <div v-if="mapEmbed" class="where__map">
          <iframe
            :src="mapEmbed"
            title="Mapa: siedziba koła"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            allowfullscreen
          ></iframe>
        </div>
        <div v-if="mapLink" class="chan__actions">
          <a
            :href="mapLink"
            class="btn btn--ghost"
            target="_blank"
            rel="noopener"
            >Pokaż na mapie ↗</a
          >
        </div>
      </div>

      <div v-if="supervisor?.name" class="where__box sup">
        <p class="chan__audience">🎓 Opiekun naukowy koła</p>
        <div class="sup__row">
          <img
            v-if="supervisor.photo"
            :src="supervisor.photo"
            :alt="supervisor.name"
            class="sup__ava"
          />
          <span v-else class="sup__ava sup__ava--empty" aria-hidden="true">{{
            initials(supervisor.name)
          }}</span>
          <span class="sup__info">
            <strong class="sup__name">{{
              [supervisor.title, supervisor.name].filter(Boolean).join(" ")
            }}</strong>
            <span v-if="supervisor.unit" class="sup__unit">{{
              supervisor.unit
            }}</span>
            <a
              v-if="supervisor.email"
              :href="`mailto:${supervisor.email}`"
              class="sup__mail"
              >✉ {{ supervisor.email }}</a
            >
            <a
              v-if="supervisor.page"
              :href="supervisor.page"
              class="sup__mail"
              target="_blank"
              rel="noopener"
              >Strona pracownika ↗</a
            >
          </span>
        </div>
      </div>
    </section>

    <section v-if="socials?.length" class="social">
      <p class="chan__audience">Śledź nas</p>
      <div class="chan__actions">
        <a
          v-for="s in socials"
          :key="s.href"
          :href="s.href"
          class="btn btn--ghost"
          target="_blank"
          rel="noopener"
          >{{ s.label }} ↗</a
        >
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from "vue";

const props = defineProps({
  channels: { type: Array, default: () => [] },
  // siedziba: { address, room, map }
  place: { type: Object, default: () => ({}) },
  address: { type: String, default: "" }, // starsze pole, działa dalej
  // opiekun koła: { title, name, unit, email, photo, page }
  supervisor: { type: Object, default: () => ({}) },
  socials: { type: Array, default: () => [] },
});

// ---- przewijanie do #wspolpraca / #dolacz ----
// Treść strony renderuje się asynchronicznie (i jest przejście strony), więc
// przeglądarka nie znajduje sekcji w momencie wejścia. Szukamy jej sami,
// próbując przez ~3 s, i przewijamy z poprawką na wysokość nagłówka.
const route = useRoute();
const highlighted = ref("");
let hlTimer = null;

function scrollToHash(hash) {
  const id = decodeURIComponent((hash || "").replace(/^#/, ""));
  if (!id || typeof window === "undefined") return;
  let tries = 0;
  const tick = () => {
    const el = document.getElementById(id);
    if (!el) {
      if (++tries < 30) setTimeout(tick, 100);
      return;
    }
    const header = document.querySelector("header");
    const offset = (header ? header.getBoundingClientRect().height : 64) + 16;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
    highlighted.value = id;
    clearTimeout(hlTimer);
    hlTimer = setTimeout(() => (highlighted.value = ""), 2200);
  };
  // chwila na zakończenie przejścia strony i scrolla routera
  setTimeout(tick, 350);
}

onMounted(() => nextTick(() => scrollToHash(route.hash)));
watch(
  () => route.hash,
  (h) => scrollToHash(h),
);

const addr = computed(() => props.place?.address || props.address);

// map: zwykły link do Google Maps -> przycisk; link "embed" (maps/embed?pb=...) -> wbudowana mapa
// Gdy ktoś wklei cały kod <iframe ...>, wyciągamy z niego sam adres src.
const mapUrl = computed(() => {
  const raw = (props.place?.map || "").trim();
  const m = raw.match(/src=["']([^"']+)["']/);
  return m ? m[1] : raw;
});
const mapEmbed = computed(() =>
  mapUrl.value.includes("/maps/embed") ? mapUrl.value : "",
);
const mapLink = computed(() => {
  if (!mapUrl.value) return "";
  if (!mapEmbed.value) return mapUrl.value;
  // dla mapy wbudowanej: przycisk do pełnych Map Google z adresem
  return addr.value
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr.value.replace(/\n/g, ", "))}`
    : "";
});

const copied = ref("");
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    copied.value = text;
    setTimeout(() => {
      if (copied.value === text) copied.value = "";
    }, 2000);
  } catch {
    /* brak uprawnień do schowka: zostaje link mailto */
  }
}
const initials = (n) =>
  n
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
</script>

<style scoped>
.ch {
  --line: color-mix(in srgb, currentColor 14%, transparent);
  margin: 1rem 0 3rem;
  color: inherit;
}

/* szybki wybór */
.ch__ask {
  margin: 0 0 0.9rem !important;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.6;
}
.ch__pick {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 0.9rem;
  margin-bottom: 3rem;
}
.pick {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1.2rem 1.2rem 1.1rem;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: linear-gradient(
    160deg,
    color-mix(in srgb, var(--c) 12%, transparent),
    transparent 70%
  );
  color: inherit !important;
  text-decoration: none !important;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}
.pick:hover {
  transform: translateY(-3px);
  border-color: var(--c);
  box-shadow: 0 10px 24px color-mix(in srgb, var(--c) 25%, transparent);
}
.pick__icon {
  font-size: 1.6rem;
  margin-bottom: 0.3rem;
}
.pick__title {
  font-weight: 800;
  font-size: 1.05rem;
}
.pick__sub {
  font-size: 0.85rem;
  opacity: 0.7;
}
.pick__go {
  position: absolute;
  top: 1rem;
  right: 1rem;
  opacity: 0.4;
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}
.pick:hover .pick__go {
  opacity: 1;
  transform: translateY(3px);
  color: var(--c);
}

/* kanał */
.chan {
  margin: 0 0 1.5rem;
  padding: 1.75rem 1.75rem 1.5rem;
  border-radius: 20px;
  border: 1px solid var(--line);
  box-shadow: inset 4px 0 0 var(--c);
  scroll-margin-top: 90px;
}
.chan--hl {
  animation: chanPulse 2.2s ease-out;
}
@keyframes chanPulse {
  0%,
  35% {
    border-color: var(--c);
    box-shadow:
      inset 4px 0 0 var(--c),
      0 0 0 4px color-mix(in srgb, var(--c) 45%, transparent);
  }
  100% {
    box-shadow:
      inset 4px 0 0 var(--c),
      0 0 0 0 transparent;
  }
}
.chan:target {
  border-color: var(--c);
  box-shadow:
    inset 4px 0 0 var(--c),
    0 0 0 3px color-mix(in srgb, var(--c) 25%, transparent);
}
.chan__head {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.9rem;
}
.chan__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 3rem;
  height: 3rem;
  border-radius: 14px;
  font-size: 1.5rem;
  background: color-mix(in srgb, var(--c) 18%, transparent);
}
.chan__audience {
  margin: 0 !important;
  font-size: 0.72rem !important;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.6;
  color: inherit !important;
}
.chan__title {
  margin: 0.1rem 0 0 !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 1.4rem !important;
  font-weight: 800;
  color: inherit !important;
}
.chan__text {
  margin: 0 0 0.8rem !important;
  max-width: 44rem;
  line-height: 1.65;
  opacity: 0.85;
  color: inherit !important;
  text-align: left !important;
}
.chan__topics {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin: 0 0 1.2rem !important;
  padding: 0 !important;
  list-style: none !important;
}
.chan__topics li {
  margin: 0 !important;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  font-size: 0.8rem;
}
.chan__topics li::before {
  content: none !important;
}

.chan__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.6rem 1.2rem;
  border-radius: 999px;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  text-decoration: none !important;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease;
}
.btn:hover {
  transform: translateY(-2px);
}
.btn--main {
  background: var(--c);
  color: #111827 !important;
  border: 1px solid var(--c);
}
.btn--ghost {
  background: none;
  color: inherit !important;
  border: 1px solid var(--line);
}
.btn--ghost:hover {
  border-color: var(--c);
}

/* osoby kontaktowe: karty ze zdjęciem, mailem i telefonem */
.people {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1rem;
  margin: 1.4rem 0 0 !important;
  padding: 1.4rem 0 0 !important;
  border-top: 1px dashed var(--line);
  list-style: none !important;
}
.person {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 0 !important;
  padding: 1rem;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--c) 6%, transparent);
}
.person::before {
  content: none !important;
}
.person__ava {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  margin: 0 !important;
  border: 3px solid var(--c);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}
.person__ava--empty {
  display: grid;
  place-items: center;
  background: var(--c);
  color: #111827;
  font-weight: 800;
  font-size: 1.4rem;
}
.person__info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
  line-height: 1.35;
}
.person__name {
  font-size: 1.05rem;
}
.person__role {
  font-size: 0.8rem;
  opacity: 0.65;
}
.person__links {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-top: 0.4rem;
}
.person__link {
  align-self: flex-start;
  max-width: 100%;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  font-size: 0.8rem;
  font-weight: 600;
  color: inherit !important;
  text-decoration: none !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}
.person__link:hover {
  background: var(--c);
  border-color: var(--c);
  color: #111827 !important;
}

/* gdzie nas znaleźć + opiekun */
.where {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
  margin-top: 2.5rem;
}
.where__box {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.5rem;
  border-radius: 18px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, currentColor 3%, transparent);
}
.where__addr {
  margin: 0 !important;
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.6;
  white-space: pre-line;
  color: inherit !important;
}
.where__map {
  margin-top: 0.5rem;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--line);
  aspect-ratio: 4 / 3;
}
.where__map iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}
.where__room {
  margin: 0 !important;
  font-size: 0.9rem;
  opacity: 0.7;
  color: inherit !important;
}
.where .chan__actions {
  margin-top: 0.4rem;
}
.where .btn--ghost:hover {
  border-color: #f5b301;
}

.sup__row {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.sup__ava {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  margin: 0 !important;
  border: 3px solid #f5b301;
}
.sup__ava--empty {
  display: grid;
  place-items: center;
  background: #f5b301;
  color: #111827;
  font-weight: 800;
  font-size: 1.5rem;
}
.sup__info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
  line-height: 1.4;
}
.sup__name {
  font-size: 1.1rem;
}
.sup__unit {
  font-size: 0.85rem;
  opacity: 0.7;
}
.sup__mail {
  font-size: 0.85rem;
  font-weight: 600;
  color: inherit !important;
  text-decoration: underline;
  text-decoration-color: #f5b301;
  text-underline-offset: 3px;
  overflow-wrap: anywhere;
}

.social {
  margin-top: 1.5rem;
}
.social .chan__actions {
  margin-top: 0.6rem;
}
</style>
