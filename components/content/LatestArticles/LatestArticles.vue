<template>
  <section v-if="articles?.length" class="latest">
    <div class="latest__head">
      <h2 class="latest__title">{{ title }}</h2>
      <NuxtLink to="/blog/articles" class="latest__more">Wszystkie aktualności →</NuxtLink>
    </div>

    <div class="latest__grid">
      <NuxtLink v-for="a in articles" :key="a.path" :to="a.path" class="post">
        <div class="post__meta">
          <span v-if="a.tag" class="post__tag">{{ a.tag }}</span>
          <time v-if="a.date" :datetime="a.date">{{ formatDate(a.date) }}</time>
        </div>
        <h3>{{ a.title }}</h3>
        <p v-if="a.description">{{ a.description }}</p>
        <span class="post__read">Czytaj dalej →</span>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup>
const props = defineProps({
  title: { type: String, default: 'Aktualności' },
  limit: { type: Number, default: 3 },
})

const base = '/blog/articles'

// Data wpisu: najpierw pole "date", potem createdAt z head.meta, na końcu lastmod
function getDate(d) {
  const fm = { ...(d.meta || {}), ...d }
  const created = fm.head?.meta?.find?.(m => m.name === 'createdAt')?.content
  const raw = fm.date ?? created ?? fm.lastmod
  const date = raw ? new Date(raw) : null
  return date && !isNaN(date) ? date.toISOString() : null
}

const { data: articles } = await useAsyncData(`latest-articles-${props.limit}`, async () => {
  const docs = await queryCollection('content')
    .where('path', 'LIKE', `${base}/%`)
    .all()

  return docs
    .map(d => {
      const parts = d.path.slice(base.length + 1).split('/')
      return {
        path: d.path,
        title: d.title,
        description: d.description,
        date: getDate(d),
        tag: parts.length > 1 ? parts[0] : null,
      }
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, props.limit)
})

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
</script>

<style scoped>
.latest {
  margin: 4rem 0;
}
.latest__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.latest__title {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 700;
  margin: 0 0 1.5rem;
}
.latest__more {
  font-weight: 600;
  color: inherit;
  opacity: 0.75;
  text-decoration: none;
}
.latest__more:hover { opacity: 1; }

.latest__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}
.post {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  border-radius: 16px;
  border: 1px solid rgba(127, 127, 127, 0.2);
  color: inherit;
  text-decoration: none;
  transition: transform 0.2s ease, border-color 0.2s ease;
}
.post:hover {
  transform: translateY(-4px);
  border-color: rgba(127, 127, 127, 0.45);
}
.post__meta {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.8rem;
  opacity: 0.7;
  margin-bottom: 0.75rem;
}
.post__tag {
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  background: rgba(127, 127, 127, 0.15);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.7rem;
  font-weight: 600;
}
.post h3 {
  margin: 0 0 0.5rem;
  font-size: 1.15rem;
  font-weight: 700;
}
.post p {
  margin: 0 0 1rem;
  font-size: 0.9rem;
  opacity: 0.75;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.post__read {
  margin-top: auto;
  font-size: 0.85rem;
  font-weight: 600;
}
</style>
