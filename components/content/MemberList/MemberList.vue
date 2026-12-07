<!--
  Lista członków. W markdownie zostaje zwykła lista:
  ::member-list{id="czlonkowie"}
  - Adamek Miłosz
  ::
  Każde nazwisko jest klikalne i otwiera okno z profilem (dane z content/blog/_people.yml).
  Osoby, które mają tam wpis ze zdjęciem, dostają miniaturkę.
-->
<template>
  <div :id="id || undefined" ref="root" class="member-list"><slot /></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { usePeople, useMemberModal } from "~/composables/useMembers";

const props = defineProps({
  id: { type: String, default: "" },
});

const GROUPS = { czlonkowie: "Członek koła", honorowi: "Członek honorowy" };

const root = ref(null);
const { people, find } = usePeople();
const { open } = useMemberModal();

const nameOf = (li) => li.dataset.name || li.textContent.trim();

function decorate() {
  root.value?.querySelectorAll("li").forEach((li) => {
    if (!li.dataset.name) li.dataset.name = li.textContent.trim();
    li.setAttribute("role", "button");
    li.setAttribute("tabindex", "0");
    li.classList.add("ml-item");
    const p = find(nameOf(li));
    li.classList.toggle("ml-item--info", !!p);
    // miniaturka zdjęcia, jeśli ktoś je ma
    li.querySelector(".ml-thumb")?.remove();
    if (p?.photo) {
      const img = document.createElement("img");
      img.src = p.photo;
      img.alt = "";
      img.className = "ml-thumb";
      img.loading = "lazy";
      li.prepend(img);
    }
  });
}

function openFrom(li) {
  const name = nameOf(li);
  open({ group: GROUPS[props.id] || "", name, ...(find(name) || {}) });
}
function onClick(e) {
  const li = e.target.closest("li");
  if (li && root.value.contains(li)) openFrom(li);
}
function onKey(e) {
  if (e.key !== "Enter" && e.key !== " ") return;
  const li = e.target.closest("li");
  if (li) {
    e.preventDefault();
    openFrom(li);
  }
}

onMounted(() => {
  decorate();
  root.value.addEventListener("click", onClick);
  root.value.addEventListener("keydown", onKey);
});
onBeforeUnmount(() => {
  root.value?.removeEventListener("click", onClick);
  root.value?.removeEventListener("keydown", onKey);
});
watch(people, () => decorate());
</script>

<style scoped>
.member-list :deep(ul) {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
}
.member-list :deep(li) {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0;
  padding: 0.8rem 1rem;
  border: 1px solid rgba(127, 127, 127, 0.25);
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}
.member-list :deep(li::before) {
  content: none;
}

/* połysk przelatujący przez kafelek */
.member-list :deep(li::after) {
  content: "";
  position: absolute;
  top: 0;
  left: -60%;
  width: 40%;
  height: 100%;
  background: linear-gradient(
    100deg,
    transparent,
    rgba(245, 179, 1, 0.35),
    transparent
  );
  transform: skewX(-20deg);
  pointer-events: none;
}
.member-list :deep(li:hover),
.member-list :deep(li:focus-visible) {
  border-color: #f5b301;
  box-shadow: 0 6px 20px rgba(245, 179, 1, 0.2);
  outline: none;
  animation: ml-wiggle 0.45s ease;
  transform: translateY(-3px);
}
.member-list :deep(li:hover::after) {
  animation: ml-shine 0.8s ease;
}

.member-list :deep(li.ml-item) {
  padding-right: 2.2rem;
}
.member-list :deep(li.ml-item:hover) {
  background-color: rgba(245, 179, 1, 0.06);
}

.member-list :deep(.ml-thumb) {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  margin: 0 !important;
  flex-shrink: 0;
}
/* złota kropka: ta osoba ma więcej informacji */
.member-list :deep(li.ml-item--info) {
  background-image: radial-gradient(circle, #f5b301 3px, transparent 4px);
  background-repeat: no-repeat;
  background-position: right 0.9rem center;
}

@keyframes ml-shine {
  from {
    left: -60%;
  }
  to {
    left: 130%;
  }
}
@keyframes ml-wiggle {
  0% {
    transform: translateY(-3px) rotate(0);
  }
  30% {
    transform: translateY(-3px) rotate(-1.2deg);
  }
  60% {
    transform: translateY(-3px) rotate(1deg);
  }
  100% {
    transform: translateY(-3px) rotate(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .member-list :deep(li:hover) {
    animation: none;
  }
  .member-list :deep(li:hover::after) {
    animation: none;
  }
}
</style>
