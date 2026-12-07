// Wczytywanie aktualności prosto z Nuxt Content v2 (content/blog/articles).
// Każdy .md = jeden wpis; podfolder (np. smashbot/) = kategoria.

const BASE = "/blog/articles";
const MEDIA = "/media"; // pliki z folderu treści są wystawione pod /media (nuxt.config.ts)

const isNode = (n) => n && typeof n === "object";
const textOf = (n) =>
  typeof n === "string"
    ? n
    : isNode(n)
      ? (n.value ?? "") + (n.children || []).map(textOf).join("")
      : "";
function firstMatch(nodes, pick) {
  for (const n of nodes || []) {
    if (!isNode(n)) continue;
    const v = pick(n);
    if (v) return v;
    const inner = firstMatch(n.children, pick);
    if (inner) return inner;
  }
  return null;
}
const firstImg = (nodes) =>
  firstMatch(
    nodes,
    (n) =>
      (n.tag === "img" && n.props?.src) ||
      n.props?.image?.src ||
      (n.tag === "hero-photo" && n.props?.src),
  );
const firstParagraph = (nodes) =>
  firstMatch(
    nodes,
    (n) => n.tag === "p" && textOf(n).trim().length > 40 && textOf(n).trim(),
  );

function toMedia(src, dir) {
  if (!src) return null;
  if (/^(https?:)?\/\//.test(src) || src.startsWith("/")) return src;
  return `${MEDIA}/${dir}/${src.replace(/^\.\//, "")}`;
}

// data: pole "date", potem createdAt z head.meta, na końcu lastmod
function dateOf(d) {
  const created = d.head?.meta?.find?.((m) => m.name === "createdAt")?.content;
  const raw = d.date ?? created ?? d.lastmod;
  const date = raw ? new Date(raw) : null;
  return date && !isNaN(date) ? date.toISOString() : null;
}

const nice = (s) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");

export async function fetchArticles() {
  const docs = await queryContent(BASE)
    .where({ _partial: { $ne: true }, _draft: { $ne: true } })
    .find();

  return docs
    .filter(
      (d) => d._path.startsWith(BASE + "/") && !d._path.endsWith("/index"),
    )
    .map((d) => {
      const parts = d._path.slice(BASE.length + 1).split("/");
      const dir = d._file ? d._file.split("/").slice(0, -1).join("/") : "";
      const words = textOf({ children: d.body?.children || [] })
        .split(/\s+/)
        .filter(Boolean).length;
      return {
        path: d._path,
        title: d.title || nice(parts[parts.length - 1]),
        description: d.description || firstParagraph(d.body?.children) || "",
        date: dateOf(d),
        tag: parts.length > 1 ? parts[0] : null,
        image: toMedia(d.image || d.cover || firstImg(d.body?.children), dir),
        minutes: Math.max(1, Math.round(words / 200)),
      };
    })
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export function formatDate(iso) {
  return iso
    ? new Date(iso).toLocaleDateString("pl-PL", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
}
