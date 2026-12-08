<!--
  Strona kontaktu z osobnymi kanałami dla różnych spraw.
  Wszystkie dane (maile, osoby, opisy) są w contact.md, w bloku YAML pod ::contact-hub.
  Puste pola (np. email: "") się nie pokazują, więc nic nie wyjdzie "na pół gotowe".
-->
<template>
  <div class="ch not-prose">
    <!-- pierwszy ekran: "Napisz do nas" + sprawy z boku; przewijanie nie zatrzymuje się w połowie -->
    <div
      ref="firstEl"
      class="first"
      :style="firstMin ? { minHeight: firstMin + 'px' } : null"
    >
      <div class="first__grid">
        <!-- 0. główne adresy koła: pierwszy wybór, na samej górze -->
        <section v-if="main?.emails?.length" class="col hero">
          <h2 class="col__title">{{ main.title || "Napisz do nas" }}</h2>
          <p v-if="main.text" class="hero__text">{{ main.text }}</p>
          <ul class="hero__list">
            <li v-for="m in main.emails" :key="m.email" class="mail">
              <span class="mail__label"
                >{{ m.label
                }}<span v-if="m.note" class="mail__note">
                  · {{ m.note }}</span
                ></span
              >
              <span class="mail__row">
                <a :href="`mailto:${m.email}`" class="mail__addr">{{
                  m.email
                }}</a>
                <button type="button" class="mail__copy" @click="copy(m.email)">
                  {{ copied === m.email ? "Skopiowano ✓" : "Kopiuj adres" }}
                </button>
              </span>
            </li>
          </ul>
        </section>

        <!-- 1. szybki wybór: kim jesteś (na komputerze w kolumnie obok) -->
        <aside v-if="channels.length" class="col side">
          <!-- side__fit: na komputerze nie wpływa na wysokość wiersza, więc lewa kolumna nigdy się nie rusza -->
          <div class="side__fit">
            <h2 class="col__title">W jakiej sprawie?</h2>
            <p class="hero__text">Wybierz sprawę.</p>

            <!-- zakładki: zawsze widoczne, klik podmienia tylko treść panelu pod nimi -->
            <div class="seg" role="tablist" aria-label="Sprawa">
              <button
                v-for="c in channels"
                :id="`tab-${c.id}`"
                :key="c.id"
                type="button"
                role="tab"
                class="seg__btn"
                :class="{ 'seg__btn--on': active === c.id }"
                :style="{ '--c': c.color || '#f5b301' }"
                :aria-selected="active === c.id"
                :aria-controls="`panel-${c.id}`"
                @click="select(c.id)"
              >
                <span class="seg__icon" aria-hidden="true">{{ c.icon }}</span>
                <span class="seg__label">{{ c.audience }}</span>
              </button>
            </div>

            <div class="panel" :style="{ '--c': current?.color || '#f5b301' }">
              <Transition name="swap" mode="out-in">
                <div
                  v-if="current"
                  :id="`panel-${current.id}`"
                  :key="current.id"
                  class="panel__body"
                  role="tabpanel"
                  :aria-labelledby="`tab-${current.id}`"
                >
                  <h3 class="panel__title">{{ current.title }}</h3>
                  <p v-if="current.text" class="panel__text">
                    {{ current.text }}
                  </p>
                  <div
                    v-if="current.email || current.links?.length"
                    class="panel__mail"
                  >
                    <a
                      v-if="current.email"
                      :href="`mailto:${current.email}`"
                      class="panel__addr"
                      >{{ current.email }}</a
                    >
                    <button
                      v-if="current.email"
                      type="button"
                      class="mail__copy"
                      @click="copy(current.email)"
                    >
                      {{ copied === current.email ? "Skopiowano ✓" : "Kopiuj" }}
                    </button>
                    <a
                      v-for="l in current.links || []"
                      :key="l.href"
                      :href="l.href"
                      class="mail__copy panel__link"
                      target="_blank"
                      rel="noopener"
                      >{{ l.label }} ↗</a
                    >
                  </div>
                  <button
                    v-if="current.people?.length"
                    type="button"
                    class="panel__who"
                    @click="goToPeople(current.id)"
                  >
                    {{
                      current.people.length > 1
                        ? "Osoby kontaktowe"
                        : "Osoba kontaktowa"
                    }}: {{ current.people.map((p) => p.name).join(", ") }}
                    <span aria-hidden="true">↓</span>
                  </button>
                </div>
              </Transition>
            </div>
          </div>
        </aside>
      </div>

      <!-- dyskretna podpowiedź, że niżej jest więcej -->
      <button
        v-if="hasPeople || addr || supervisor?.name"
        type="button"
        class="more-hint"
        @click="jump(restTop())"
      >
        {{ hasPeople ? "Osoby kontaktowe i siedziba" : "Gdzie nas znaleźć" }}
        <span class="more-hint__arrow" aria-hidden="true">↓</span>
      </button>
    </div>

    <!-- 2. reszta strony: siedziba, opiekun, social -->
    <div ref="restEl" class="rest-start" aria-hidden="true"></div>

    <!-- osoby kontaktowe wszystkich spraw (pod pierwszym ekranem) -->
    <section v-if="hasPeople" class="who">
      <h2 class="col__title">Osoby kontaktowe</h2>
      <div class="who__grid">
        <div
          v-for="c in channels.filter((c) => c.people?.length)"
          :id="`osoby-${c.id}`"
          :key="c.id"
          class="who__group"
          :class="{ 'who__group--hl': highlighted === c.id }"
          :style="{ '--c': c.color || '#f5b301' }"
        >
          <p class="who__label">
            <span aria-hidden="true">{{ c.icon }}</span> {{ c.title }}
          </p>
          <ul class="people">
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
        </div>
      </div>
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
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
  nextTick,
} from "vue";

const props = defineProps({
  // główne adresy koła na górze: { title, text, emails: [{ label, note, email }], people: [...] }
  main: { type: Object, default: () => ({}) },
  // zarząd pod kanałami: { title, people: [{ name, role, photo, email, phone }] }
  team: { type: Object, default: () => ({}) },
  channels: { type: Array, default: () => [] },
  // siedziba: { address, room, map }
  place: { type: Object, default: () => ({}) },
  address: { type: String, default: "" }, // starsze pole, działa dalej
  // opiekun koła: { title, name, unit, email, photo, page }
  supervisor: { type: Object, default: () => ({}) },
  socials: { type: Array, default: () => [] },
});

// ---- sprawy: klik podmienia prawą kolumnę na szczegóły (bez przewijania) ----
// Link /blog/contact#dolacz otwiera od razu tę sprawę.
const route = useRoute();
const active = ref(props.channels[0]?.id || "");
const current = computed(() =>
  props.channels.find((c) => c.id === active.value),
);
function select(id) {
  active.value = id;
  if (typeof history !== "undefined")
    history.replaceState(history.state, "", `#${id}`);
}
const hasPeople = computed(() => props.channels.some((c) => c.people?.length));
const highlighted = ref("");
let hlTimer = null;
function goToPeople(id) {
  const el = document.getElementById(`osoby-${id}`);
  if (!el) return;
  const top =
    el.getBoundingClientRect().top + window.scrollY - HEADER_SMALL - 80;
  jump(top);
  highlighted.value = id;
  clearTimeout(hlTimer);
  hlTimer = setTimeout(() => (highlighted.value = ""), 2200);
}
function fromHash(h) {
  const id = decodeURIComponent((h || "").replace(/^#/, ""));
  if (props.channels.some((c) => c.id === id)) active.value = id;
}
onMounted(() => fromHash(route.hash));
watch(() => route.hash, fromHash);

// ---- pierwszy ekran "w całości" (tylko komputer) ----
// Między górą strony a początkiem sekcji ze sprawami nie da się zatrzymać:
// kółko myszy w dół przeskakuje do spraw, w górę wraca na samą górę,
// a po przewinięciu suwakiem/klawiaturą strona dociąga do bliższego końca.
// Na telefonie i niskich ekranach (gdzie pierwszy ekran się nie mieści) nic nie blokujemy.
const firstEl = ref(null);
const restEl = ref(null);
const HEADER_SMALL = 64; // --sh-h-small z site-header
let animUntil = 0;
let idleTimer = null;

function lockActive() {
  if (!firstEl.value || !restEl.value) return false;
  if (!window.matchMedia("(min-width: 1024px) and (min-height: 600px)").matches)
    return false;
  // blokujemy tylko, gdy pierwszy ekran naprawdę mieści się w oknie
  const bottom = firstEl.value.getBoundingClientRect().bottom + window.scrollY;
  return bottom <= window.innerHeight + 4;
}
function restTop() {
  return Math.max(
    0,
    restEl.value.getBoundingClientRect().top +
      window.scrollY -
      HEADER_SMALL -
      16,
  );
}
function jump(y) {
  animUntil = Date.now() + 700;
  window.scrollTo({ top: y, behavior: "smooth" });
}
function onWheel(e) {
  if (!lockActive() || e.ctrlKey) return;
  const y = window.scrollY;
  const T = restTop();
  if (Date.now() < animUntil) {
    if (y < T + 2) e.preventDefault();
    return;
  }
  if (e.deltaY > 0 && y < T - 2) {
    e.preventDefault();
    jump(T);
  } else if (e.deltaY < 0 && y > 2 && y <= T + 2) {
    e.preventDefault();
    jump(0);
  }
}
function onScrollIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (Date.now() < animUntil || !lockActive()) return;
    const y = window.scrollY;
    const T = restTop();
    if (y > 2 && y < T - 2) jump(y < T / 2 ? 0 : T);
  }, 140);
}
// pierwszy ekran wypełnia okno (od miejsca, gdzie się zaczyna, do dołu), tylko na komputerze
const firstMin = ref(0);
function measureFirst() {
  if (!firstEl.value) return;
  if (
    !window.matchMedia("(min-width: 1024px) and (min-height: 600px)").matches
  ) {
    firstMin.value = 0;
    return;
  }
  const absTop = firstEl.value.getBoundingClientRect().top + window.scrollY;
  firstMin.value = Math.max(0, Math.round(window.innerHeight - absTop));
}
onMounted(() => {
  nextTick(measureFirst);
  window.addEventListener("resize", measureFirst, { passive: true });
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("scroll", onScrollIdle, { passive: true });
});
onBeforeUnmount(() => {
  window.removeEventListener("resize", measureFirst);
  window.removeEventListener("wheel", onWheel);
  window.removeEventListener("scroll", onScrollIdle);
  clearTimeout(idleTimer);
});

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

/* pierwszy ekran: na komputerze dwie kolumny o równej wysokości, wyrównane do góry */
.first {
  display: flex;
  flex-direction: column;
  margin-bottom: 3rem;
}
.first__grid {
  display: grid;
  gap: 2rem;
  flex: 1;
  align-content: center;
}
.rest-start {
  height: 0;
}
.col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.col__title {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 1.35rem !important;
  font-weight: 800;
  line-height: 1.3;
  color: inherit !important;
}
.hero__text {
  margin: 0.35rem 0 1.1rem !important;
  line-height: 1.55;
  opacity: 0.7;
  color: inherit !important;
  text-align: left !important;
  hyphens: none;
}
.hero__list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex: 1;
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
}
.ch__pick {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 0.75rem;
}
@media (min-width: 1024px) {
  .first {
    margin-bottom: 0;
    padding-bottom: 0.5rem;
  }
  .first__grid {
    grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
    grid-template-rows: minmax(31rem, auto);
    align-items: stretch;
    gap: 2.5rem;
  }
  .first .ch__pick {
    display: flex;
    flex-direction: column;
    flex: 1;
  }
  .first .pick {
    flex: 1;
    flex-direction: row;
    align-items: center;
    gap: 0.9rem;
    padding: 0.8rem 2.4rem 0.8rem 1rem;
  }
  .first .pick__icon {
    margin: 0;
  }
  .first .pick__go {
    top: 50%;
    transform: translateY(-50%);
  }
  .first .pick:hover .pick__go {
    transform: translate(3px, -50%);
  }
}
.pick__txt {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}
.side__inner {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.pick {
  font: inherit;
  text-align: left;
  cursor: pointer;
  width: 100%;
}

/* prawa kolumna: zakładki + panel o stałym miejscu */
.side {
  position: relative;
}
.side__fit {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
@media (min-width: 1024px) {
  /* zawartość nie rozpycha wiersza: wysokość wyznacza lewa kolumna */
  .side__fit {
    position: absolute;
    inset: 0;
  }
}
.seg {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.3rem;
  border-radius: 14px;
  background: color-mix(in srgb, currentColor 5%, transparent);
}
.seg__btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 0.6rem;
  min-width: 0;
  padding: 0.4rem 0.7rem;
  border: 1px solid transparent;
  border-radius: 10px;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  opacity: 0.7;
  transition:
    background 0.2s ease,
    opacity 0.2s ease,
    border-color 0.2s ease;
}
.seg__btn:hover {
  opacity: 1;
}
.seg__btn--on {
  opacity: 1;
  background: color-mix(in srgb, var(--c) 16%, transparent);
  border-color: color-mix(in srgb, var(--c) 45%, transparent);
}
.seg__icon {
  font-size: 1.1rem;
  line-height: 1;
}
.seg__label {
  min-width: 0;
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.2;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.panel {
  flex: 1;
  min-height: 0;
  margin-top: 0.6rem;
  padding: 0.95rem 1.1rem;
  border-radius: 16px;
  border: 1px solid var(--line);
  box-shadow: inset 3px 0 0 var(--c);
  overflow: hidden;
  transition: box-shadow 0.2s ease;
}
.panel__title {
  margin: 0 0 0.4rem !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 1.1rem !important;
  font-weight: 800;
  color: inherit !important;
}
.panel__text {
  margin: 0 0 0.7rem !important;
  font-size: 0.88rem;
  line-height: 1.45;
  opacity: 0.8;
  color: inherit !important;
  text-align: left !important;
}
.panel__mail {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.7rem;
  margin-bottom: 0.8rem;
}
.panel__addr {
  font-size: 1.05rem;
  font-weight: 800;
  color: inherit !important;
  text-decoration: underline !important;
  text-decoration-color: var(--c) !important;
  text-decoration-thickness: 3px !important;
  text-underline-offset: 5px;
  overflow-wrap: anywhere;
}
.panel__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.8rem;
}
.panel__link {
  color: inherit !important;
  text-decoration: none !important;
}
.panel .people {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin: 0 !important;
  padding: 0.8rem 0 0 !important;
  border-top: 1px solid var(--line);
}
.panel .person {
  padding: 0;
  gap: 0.7rem;
  background: none;
  border: 0;
}
.panel .person__ava {
  width: 40px;
  height: 40px;
  font-size: 0.85rem;
  border-width: 2px;
  box-shadow: none;
}
.panel .person__name {
  font-size: 0.9rem;
}
.panel .person__role {
  font-weight: 400;
  opacity: 0.65;
  font-size: 0.82rem;
}
.panel__who {
  align-self: flex-start;
  margin-top: 0.2rem;
  padding: 0.7rem 0 0;
  width: 100%;
  border: 0;
  border-top: 1px solid var(--line);
  background: none;
  color: inherit;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  opacity: 0.75;
}
.panel__who:hover {
  opacity: 1;
  color: var(--c);
}
.panel__body {
  display: flex;
  flex-direction: column;
}

/* osoby kontaktowe pod pierwszym ekranem */
.who {
  margin: 0 0 2.5rem;
}
.who__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}
.who__group {
  padding: 1rem;
  border-radius: 18px;
  border: 1px solid var(--line);
  transition:
    box-shadow 0.3s ease,
    border-color 0.3s ease;
}
.who__group--hl {
  border-color: var(--c);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--c) 30%, transparent);
}
.who__label {
  margin: 0 0 0.8rem !important;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.65;
  color: inherit !important;
}
.who .people {
  margin: 0 !important;
  padding: 0 !important;
  border-top: 0;
  grid-template-columns: 1fr;
}
.person__plain {
  font-size: 0.82rem;
  color: inherit !important;
  text-decoration: none !important;
  opacity: 0.8;
  overflow-wrap: anywhere;
}
.person__plain:hover {
  opacity: 1;
  text-decoration: underline !important;
}

.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 0.16s ease,
    transform 0.16s ease;
}
.swap-enter-from,
.swap-leave-to {
  opacity: 0;
}

/* główne maile: główny element strony */
.mail {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.5rem;
  flex: 1;
  margin: 0 !important;
  padding: 1.4rem 1.8rem;
  border-radius: 0 20px 20px 0;
  border-left: 6px solid #f5b301;
  background: color-mix(in srgb, #f5b301 13%, transparent);
  container-type: inline-size;
}
.mail::before {
  content: none !important;
}
.mail__label {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.65;
}
.mail__note {
  font-weight: 500;
  letter-spacing: 0.02em;
  text-transform: none;
  font-size: 0.82rem;
}
.mail__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem 1rem;
}
.mail__addr {
  font-size: clamp(1.05rem, 6cqi, 2.4rem);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: inherit !important;
  text-decoration: none !important;
  transition: color 0.2s ease;
}
.mail__addr:hover {
  color: #d99a00 !important;
}
:global(.dark) .mail__addr:hover {
  color: #f5b301 !important;
}
.mail__copy {
  flex-shrink: 0;
  padding: 0.4rem 0.95rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: none;
  color: inherit;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}
.mail__copy:hover {
  background: #f5b301;
  border-color: #f5b301;
  color: #111827;
}

/* podpowiedź na dole pierwszego ekranu */
.more-hint {
  display: none;
  align-self: center;
  margin-top: 1.5rem;
  padding: 0.3rem 0.8rem;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  opacity: 0.45;
  cursor: pointer;
  transition: opacity 0.2s ease;
}
.more-hint:hover {
  opacity: 0.9;
}
.more-hint__arrow {
  display: inline-block;
  margin-left: 0.25rem;
  animation: hintBob 2.4s ease-in-out infinite;
}
@keyframes hintBob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(3px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .more-hint__arrow {
    animation: none;
  }
}
@media (min-width: 1024px) and (min-height: 600px) {
  .more-hint {
    display: inline-block;
  }
}

/* blok z mailem: duży adres na środku + przycisk kopiowania (czytelny w obu motywach) */
.mailbox {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  margin: 0 !important;
  padding: 1rem;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, currentColor 4%, transparent);
  text-align: center;
}
.mailbox::before {
  content: none !important;
}
.mailbox__label {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.65;
}
.mailbox__addr {
  font-size: 1.3rem;
  font-weight: 800;
  line-height: 1.3;
  color: inherit !important;
  text-decoration: underline !important;
  text-decoration-color: var(--c, #f5b301) !important;
  text-decoration-thickness: 3px !important;
  text-underline-offset: 5px;
  overflow-wrap: anywhere;
}
.mailbox__addr:hover {
  color: var(--c, #f5b301) !important;
}
.mailbox__note {
  font-size: 0.85rem;
  opacity: 0.7;
}
.mailbox__copy {
  margin-top: 0.35rem;
  padding: 0.45rem 1.1rem;
  border-radius: 999px;
  border: 1px solid var(--c, #f5b301);
  background: none;
  color: inherit;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}
.mailbox__copy:hover {
  background: var(--c, #f5b301);
  color: #111827;
}
.mailbox--chan {
  margin: 0.4rem 0 1rem !important;
}
.chan__actions--center {
  justify-content: center;
}

/* zarząd koła */
.team {
  --c: #f5b301;
  margin-top: 2.5rem;
}
.team__title {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 1.3rem !important;
  font-weight: 800;
  color: inherit !important;
}
.team .people {
  margin-top: 0.9rem !important;
  padding-top: 0 !important;
  border-top: 0;
}

/* szybki wybór */
.pick {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1.2rem 1.2rem 1.1rem;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: none;
  color: inherit !important;
  text-decoration: none !important;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}
.pick:hover {
  border-color: var(--c);
  background: color-mix(in srgb, var(--c) 8%, transparent);
}
.pick__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 12px;
  font-size: 1.4rem;
  margin-bottom: 0.3rem;
  background: color-mix(in srgb, var(--c) 16%, transparent);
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
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 0.7rem;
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
  width: 52px;
  height: 52px;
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
  font-size: 1.05rem;
}
.person__info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
  line-height: 1.35;
}
.person__name {
  font-size: 0.95rem;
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
