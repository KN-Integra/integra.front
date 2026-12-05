<template>
  <section class="hero">
    <img :src="src" :alt="alt" class="hero__img" />
    <div class="hero__overlay">
      <div class="hero__content"><slot /></div>
      <span class="hero__scroll" aria-hidden="true">↓</span>
    </div>
  </section>
</template>

<script setup>
defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: 'Wspólne zdjęcie członków KN Integra' },
})
</script>

<style scoped>
.hero {
  position: relative;
  width: min(1400px, calc(100vw - 2rem));
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 2rem;
  border-radius: 16px;
  overflow: hidden;
}
.hero__img {
  display: block;
  width: 100%;
  height: auto;
  margin: 0;
  animation: hero-zoom 10s ease-out forwards;
}
.hero__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 2rem clamp(1rem, 5vw, 4rem);
  background: linear-gradient(to top, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0) 60%);
  color: #fff;
}
.hero__content :deep(h1) {
  color: #fff;
  margin: 0;
  font-size: clamp(2.2rem, 6vw, 4rem);
}
.hero__scroll {
  align-self: center;
  font-size: 1.6rem;
  opacity: 0.8;
  animation: hero-bounce 2s infinite;
}
@keyframes hero-zoom { from { transform: scale(1.08); } to { transform: scale(1); } }
@keyframes hero-bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(8px); } }
@media (prefers-reduced-motion: reduce) {
  .hero__img, .hero__scroll { animation: none; }
}
</style>
