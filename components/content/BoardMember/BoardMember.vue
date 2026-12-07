<!--
  Członek zarządu. W markdownie:
  :::board-member{name="Karpiak Mateusz" role="Prezes" photo="/img/zarzad/karpiak.jpg" featured}
  :::
  Kliknięcie otwiera okno z profilem. Dodatkowe dane (opis, linki, projekty) bierze z content/blog/_people.yml,
  ale można je też podać tu: github="..." linkedin="..." email="..." bio="..." page="...".
-->
<template>
  <li class="member" :class="{ 'member--featured': featured }">
    <button
      type="button"
      class="member__btn"
      :aria-label="`Pokaż profil: ${name}`"
      @click="show"
    >
      <span class="member__photo-wrap">
        <img
          v-if="photo"
          :src="photo"
          :alt="name"
          class="member__photo"
          loading="lazy"
        />
        <span
          v-else
          class="member__photo member__photo--empty"
          aria-hidden="true"
          >{{ initials }}</span
        >
        <span class="member__sparks" aria-hidden="true"
          ><i /><i /><i /><i
        /></span>
      </span>
      <span class="member__role">{{ role }}</span>
      <span class="member__name">{{ name }}</span>
      <span class="member__hint">Kliknij ✨</span>
    </button>
  </li>
</template>

<script setup>
import { computed } from "vue";
import { usePeople, useMemberModal } from "~/composables/useMembers";

const props = defineProps({
  name: { type: String, required: true },
  role: { type: String, default: "" },
  photo: { type: String, default: "" },
  featured: { type: Boolean, default: false }, // prezes: większy, na osobnym rzędzie
  github: { type: String, default: "" },
  linkedin: { type: String, default: "" },
  email: { type: String, default: "" },
  bio: { type: String, default: "" },
  page: { type: String, default: "" },
});

const { find } = usePeople();
const { open } = useMemberModal();

const initials = computed(() =>
  props.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase(),
);

function show() {
  const extra = find(props.name) || {};
  const own = Object.fromEntries(
    Object.entries(props).filter(([, v]) => v !== "" && v !== false),
  );
  open({ group: "Zarząd", ...extra, ...own });
}
</script>

<style scoped>
.member {
  margin: 0;
  list-style: none;
}
.member::before {
  content: none !important;
}
.member__btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  gap: 0.2rem;
  padding: 0.5rem;
  border: 0;
  border-radius: 16px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: center;
  cursor: pointer;
}
.member__btn:focus-visible {
  outline: 2px solid #f5b301;
  outline-offset: 4px;
}

.member__photo-wrap {
  position: relative;
  display: inline-block;
  margin-bottom: 0.8rem;
  padding: 4px;
  border-radius: 50%;
  background: transparent;
  transition: background 0.3s ease;
}
.member__photo {
  display: block;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  object-fit: cover;
  margin: 0 !important;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.15);
  transition:
    transform 0.3s ease,
    filter 0.3s ease;
}
.member__photo--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.4rem;
  font-weight: 700;
  background: rgba(127, 127, 127, 0.15);
}
.member__role {
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.7;
}
.member__name {
  font-size: 1.1rem;
  font-weight: 700;
}
.member__hint {
  margin-top: 0.3rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: #a16207;
  opacity: 0;
  transform: translateY(-4px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
:global(.dark) .member__hint {
  color: #f5b301;
}

/* --- efekt po najechaniu: złoty, kręcący się pierścień, podskok, iskry --- */
.member__btn:hover .member__photo-wrap,
.member__btn:focus-visible .member__photo-wrap {
  background: conic-gradient(
    from var(--a, 0deg),
    #f5b301,
    #fde68a,
    #d48806,
    #f5b301
  );
  animation: bm-spin 2s linear infinite;
}
.member__btn:hover .member__photo,
.member__btn:focus-visible .member__photo {
  animation:
    bm-wiggle 0.5s ease,
    bm-spin-rev 2s linear infinite;
  filter: saturate(1.15) brightness(1.05);
}
.member__btn:hover .member__hint {
  opacity: 1;
  transform: none;
}

@keyframes bm-spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes bm-spin-rev {
  to {
    transform: rotate(-360deg);
  }
}
@keyframes bm-wiggle {
  0% {
    transform: rotate(0) scale(1);
  }
  25% {
    transform: rotate(-6deg) scale(1.06);
  }
  50% {
    transform: rotate(5deg) scale(1.06);
  }
  75% {
    transform: rotate(-3deg) scale(1.05);
  }
  100% {
    transform: rotate(0) scale(1.05);
  }
}

.member__sparks {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.member__sparks i {
  position: absolute;
  width: 10px;
  height: 10px;
  opacity: 0;
  background: #f5b301;
  clip-path: polygon(
    50% 0,
    62% 38%,
    100% 50%,
    62% 62%,
    50% 100%,
    38% 62%,
    0 50%,
    38% 38%
  );
}
.member__sparks i:nth-child(1) {
  top: 2%;
  left: 10%;
}
.member__sparks i:nth-child(2) {
  top: 8%;
  right: 4%;
  width: 14px;
  height: 14px;
}
.member__sparks i:nth-child(3) {
  bottom: 6%;
  left: 2%;
  width: 8px;
  height: 8px;
}
.member__sparks i:nth-child(4) {
  bottom: 0;
  right: 14%;
}
.member__btn:hover .member__sparks i {
  animation: bm-twinkle 1.2s ease-in-out infinite;
}
.member__btn:hover .member__sparks i:nth-child(2) {
  animation-delay: 0.3s;
}
.member__btn:hover .member__sparks i:nth-child(3) {
  animation-delay: 0.6s;
}
.member__btn:hover .member__sparks i:nth-child(4) {
  animation-delay: 0.9s;
}
@keyframes bm-twinkle {
  0%,
  100% {
    opacity: 0;
    transform: scale(0.3) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.2) rotate(90deg);
  }
}

/* Prezes */
.member--featured {
  grid-column: 1 / -1;
  order: -1;
}
.member--featured .member__photo {
  width: 200px;
  height: 200px;
}
.member--featured .member__name {
  font-size: 1.5rem;
}

@media (prefers-reduced-motion: reduce) {
  .member__btn:hover .member__photo-wrap,
  .member__btn:hover .member__photo,
  .member__btn:hover .member__sparks i {
    animation: none;
  }
}
</style>
