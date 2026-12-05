<template>
  <ul class="board">
    <slot />
  </ul>
</template>

<style scoped>
.board {
  list-style: none;
  padding: 0;
  margin: 2rem 0 3rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 2.5rem 1rem;
}
</style>
