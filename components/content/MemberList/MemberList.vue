<template>
  <div class="member-list"><slot /></div>
</template>

<style scoped>
.member-list :deep(ul) {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
}
.member-list :deep(li) {
  margin: 0;
  padding: 0.8rem 1rem;
  border: 1px solid rgba(127, 127, 127, 0.25);
  border-radius: 10px;
  transition: transform 0.15s ease, border-color 0.15s ease;
}
.member-list :deep(li:hover) {
  transform: translateY(-2px);
  border-color: rgba(127, 127, 127, 0.5);
}
</style>
