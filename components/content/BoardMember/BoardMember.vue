<template>
  <li class="member" :class="{ 'member--featured': featured }">
    <img
      v-if="photo"
      :src="photo"
      :alt="name"
      class="member__photo"
      loading="lazy"
    />
    <div v-else class="member__photo member__photo--empty" aria-hidden="true">
      {{ initials }}
    </div>
    <span class="member__role">{{ role }}</span>
    <span class="member__name">{{ name }}</span>
  </li>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  name: { type: String, required: true },
  role: { type: String, default: "" },
  photo: { type: String, default: "" },
  featured: { type: Boolean, default: false }, // prezes: większy, na osobnym rzędzie
});

const initials = computed(() =>
  props.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase(),
);
</script>

<style scoped>
.member {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.2rem;
  margin: 0;
}
.member__photo {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 0.8rem;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.15);
  transition: transform 0.2s ease;
}
.member:hover .member__photo {
  transform: scale(1.04);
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

/* Prezes */
.member--featured {
  grid-column: 1 / -1;
  order: -1; /* zawsze na górze, nawet jeśli w markdownie jest niżej */
}
.member--featured .member__photo {
  width: 200px;
  height: 200px;
  outline: 3px solid currentColor;
  outline-offset: 5px;
}
.member--featured .member__name {
  font-size: 1.5rem;
}
</style>
