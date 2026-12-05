<template>
  <section ref="root" class="stats" :class="{ visible }">
    <component
      :is="links ? NuxtLink : 'div'"
      v-for="k in keys"
      :key="k"
      :to="links ? DEFS[k].to : undefined"
      class="stat"
    >
      <span class="stat__num">{{ shown[k] ?? 0 }}</span>
      <span class="stat__label">{{ DEFS[k].label }}</span>
    </component>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, resolveComponent } from 'vue'

const props = defineProps({
  // które liczniki pokazać, po przecinku: members, honorary, board, current, finished, projects
  items: { type: String, default: 'members,current,finished,honorary' },
  // czy kafelki mają być linkami do odpowiednich stron
  links: { type: Boolean, default: false },
})

const NuxtLink = resolveComponent('NuxtLink')

const MEMBERS_PAGE = '/blog/members'
const PROJECTS = '/blog/projects'

const DEFS = {
  members:  { label: 'Członkowie',            to: MEMBERS_PAGE },
  honorary: { label: 'Członkowie honorowi',   to: MEMBERS_PAGE },
  board:    { label: 'Zarząd',                to: MEMBERS_PAGE },
  current:  { label: 'Rozwijane projekty',    to: `${PROJECTS}/current` },
  finished: { label: 'Zrealizowane projekty', to: `${PROJECTS}/finished` },
  projects: { label: 'Projekty',              to: PROJECTS },
}

const keys = computed(() =>
  props.items.split(',').map(k => k.trim()).filter(k => DEFS[k])
)

// --- czytanie list z treści members.md ---
const tagOf = n => (Array.isArray(n) ? n[0] : n?.tag)
const propsOf = n => (Array.isArray(n) ? n[1] : n?.props) || {}
const childrenOf = n => (Array.isArray(n) ? n.slice(2) : n?.children) || []

function find(nodes, pred) {
  for (const n of nodes) {
    if (typeof n !== 'object' || !n) continue
    if (pred(n)) return n
    const found = find(childrenOf(n), pred)
    if (found) return found
  }
  return null
}
function count(nodes, pred) {
  let c = 0
  for (const n of nodes) {
    if (typeof n !== 'object' || !n) continue
    if (pred(n)) c++
    c += count(childrenOf(n), pred)
  }
  return c
}
function countInList(nodes, id) {
  const list = find(nodes, n => propsOf(n).id === id)
  if (!list) return 0
  const isItem = n => ['li', 'boardmember'].includes(String(tagOf(n)).toLowerCase().replace(/-/g, ''))
  return count(childrenOf(list), isItem)
}

// --- liczenie projektów (folder albo plik = jeden projekt) ---
async function countProjects(folder) {
  const base = `${PROJECTS}/${folder}`
  const docs = await queryCollection('content')
    .where('path', 'LIKE', `${base}/%`)
    .select('path')
    .all()
  const names = docs.map(d => d.path.slice(base.length + 1).split('/')[0])
  return new Set(names.filter(Boolean)).size
}

const { data } = await useAsyncData('kn-stats', async () => {
  const [page, current, finished] = await Promise.all([
    queryCollection('content').path(MEMBERS_PAGE).first(),
    countProjects('current'),
    countProjects('finished'),
  ])
  const nodes = page?.body?.value ?? page?.body?.children ?? []
  return {
    members: countInList(nodes, 'czlonkowie'),
    honorary: countInList(nodes, 'honorowi'),
    board: countInList(nodes, 'zarzad'),
    current,
    finished,
    projects: current + finished,
  }
})

// --- animacja przy przewinięciu ---
const root = ref(null)
const visible = ref(false)
const shown = ref({})
let observer

function countUp() {
  const totals = Object.fromEntries(keys.value.map(k => [k, data.value?.[k] ?? 0]))
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shown.value = totals
    return
  }
  const duration = 1400
  const start = performance.now()
  const step = now => {
    const t = Math.min((now - start) / duration, 1)
    const eased = 1 - Math.pow(1 - t, 3)
    shown.value = Object.fromEntries(keys.value.map(k => [k, Math.round(totals[k] * eased)]))
    if (t < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      visible.value = true
      countUp()
      observer.disconnect()
    }
  }, { threshold: 0.4 })
  observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 1rem;
  margin: 2rem 0 3rem;
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}
.stats.visible { opacity: 1; transform: none; }
.stat {
  display: block;
  text-align: center;
  padding: 1.75rem 1rem;
  border-radius: 14px;
  background: rgba(127, 127, 127, 0.08);
  color: inherit;
  text-decoration: none;
  transition: background 0.2s ease, transform 0.2s ease;
}
a.stat:hover {
  background: rgba(127, 127, 127, 0.16);
  transform: translateY(-3px);
}
.stat__num {
  display: block;
  font-size: clamp(2.5rem, 6vw, 3.5rem);
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.stat__label {
  display: block;
  margin-top: 0.6rem;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.7;
}
</style>
