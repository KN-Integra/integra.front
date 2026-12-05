<template>
  <div class="showcase">
    <NuxtLink v-for="p in projects" :key="p.path" :to="p.path" class="card">
      <div class="card__media">
        <img
          v-if="p.image && !failed[p.path]"
          :src="p.image"
          :alt="p.title"
          loading="lazy"
          @error="failed[p.path] = true"
        />
        <span v-else class="card__fallback">{{ p.title?.charAt(0) }}</span>
      </div>
      <div class="card__body">
        <h3>{{ p.title }}</h3>
        <p v-if="p.description">{{ p.description }}</p>
      </div>
    </NuxtLink>
  </div>
</template>

<script setup>
import { reactive } from 'vue'

const props = defineProps({
  folder: { type: String, default: 'current' }, // current albo finished
})

const base = `/blog/projects/${props.folder}`
const failed = reactive({})

// --- odczyt drzewa treści ---
const tagOf = n => (Array.isArray(n) ? n[0] : n?.tag)
const propsOf = n => (Array.isArray(n) ? n[1] : n?.props) || {}
const childrenOf = n => (Array.isArray(n) ? n.slice(2) : n?.children) || []
function prop(p, key) {
  if (p[key] !== undefined) return p[key]
  const raw = p[':' + key]
  if (typeof raw === 'string') { try { return JSON.parse(raw) } catch {} }
  return raw
}
function findImage(nodes) {
  for (const n of nodes) {
    if (typeof n !== 'object' || !n) continue
    const p = propsOf(n)
    const image = prop(p, 'image')
    if (image?.src) return image.src
    const images = prop(p, 'images')
    if (Array.isArray(images) && images[0]?.src) return images[0].src
    if (tagOf(n) === 'img' && p.src) return p.src
    const found = findImage(childrenOf(n))
    if (found) return found
  }
  return null
}

// --- zamiana "./img/x.png" na adres względem pliku .md ---
// Jeśli Wasz skrypt serwuje obrazki pod innym adresem, popraw tylko tę funkcję.
function resolveAsset(src, doc) {
  if (!src) return null
  if (/^(https?:)?\/\//.test(src) || src.startsWith('/')) return src
  const stem = doc.stem ?? doc.path.slice(1)
  const dir = '/' + stem.split('/').slice(0, -1).join('/') + '/'
  return new URL(src, 'http://x' + dir).pathname
}

const { data: projects } = await useAsyncData(`projects-${props.folder}`, async () => {
  const docs = await queryCollection('content')
    .where('path', 'LIKE', `${base}/%`)
    .all()

  // jeden projekt = jeden folder; główna strona = najkrótsza ścieżka w folderze
  const byProject = new Map()
  for (const d of docs) {
    const name = d.path.slice(base.length + 1).split('/')[0]
    const prev = byProject.get(name)
    if (!prev || d.path.length < prev.path.length) byProject.set(name, d)
  }

  return [...byProject.values()]
    .map(d => ({
      path: d.path,
      title: d.title,
      description: d.description,
      image: resolveAsset(findImage(d.body?.value ?? d.body?.children ?? []), d),
    }))
    .sort((a, b) => (a.title || '').localeCompare(b.title || '', 'pl'))
})
</script>

<style scoped>
.showcase {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(260px, 300px);
  gap: 1.25rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding-bottom: 1rem;
}
.card {
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  overflow: hidden;
  background: rgba(127, 127, 127, 0.08);
  color: inherit;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.12);
}
.card__media {
  aspect-ratio: 16 / 10;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(127, 127, 127, 0.12);
}
.card__media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 1rem;
  margin: 0;
}
.card__fallback {
  font-size: 3rem;
  font-weight: 800;
  opacity: 0.3;
}
.card__body {
  padding: 1rem 1.25rem 1.25rem;
}
.card__body h3 {
  margin: 0 0 0.4rem;
  font-size: 1.15rem;
  font-weight: 700;
}
.card__body p {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.75;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
