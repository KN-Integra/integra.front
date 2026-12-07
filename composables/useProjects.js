// Wspólna logika projektów dla ProjectsShowcase (strona główna) i ProjectList (strona projektów).
// Nuxt Content v2. Każdy folder w /blog/projects/<current|finished>/ to jeden projekt.
import { reactive } from "vue";

// Pliki z folderu treści są wystawione pod /media (nitro.publicAssets w nuxt.config.ts),
// np. content/content/blog/projects/current/zebulon/main.jpg -> /media/blog/projects/current/zebulon/main.jpg
const MEDIA = "/media";
const MAIN_EXT = ["jpg", "jpeg", "png", "webp"];
const IMAGE_FIELDS = ["image", "cover", "thumbnail", "img", "photo"];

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

// pierwszy obrazek w treści: zwykły <img> albo ::picture-component z image.src
const firstImg = (nodes) =>
  firstMatch(
    nodes,
    (n) => (n.tag === "img" && n.props?.src) || n.props?.image?.src,
  );
// pierwszy akapit z sensowną ilością tekstu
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

// Skład zespołu: lista pod nagłówkiem typu "Obecni członkowie" / "Zespół" / "Skład".
// Pozycja zaczynająca się od "Koordynator" to koordynator.
function teamOf(doc) {
  const fmMembers = Array.isArray(doc.members) ? doc.members.map(String) : [];
  let coordinator =
    typeof doc.coordinator === "string" ? doc.coordinator : null;
  let members = fmMembers;

  if (!members.length) {
    const top = doc.body?.children || [];
    const i = top.findIndex(
      (n) =>
        /^h[2-4]$/.test(n?.tag) && /(członk|zespół|skład)/i.test(textOf(n)),
    );
    if (i !== -1) {
      for (
        let j = i + 1;
        j < top.length && !/^h[1-4]$/.test(top[j]?.tag);
        j++
      ) {
        if (top[j]?.tag === "ul" || top[j]?.tag === "ol") {
          members = top[j].children
            .filter((li) => li?.tag === "li")
            .map((li) => textOf(li).trim());
          break;
        }
      }
    }
  }

  members = members
    .map((m) => {
      const c = /^koordynator\s*:?\s*/i.exec(m);
      if (c) {
        coordinator = coordinator || m.slice(c[0].length).trim();
        return null;
      }
      return m;
    })
    .filter(Boolean);

  return { coordinator, members };
}

const nice = (s) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");

export async function fetchProjects(folder) {
  const base = `/blog/projects/${folder}`;
  const docs = await queryContent(base)
    .where({ _partial: { $ne: true } })
    .find();

  const groups = new Map();
  for (const d of docs) {
    if (!d._path.startsWith(base + "/")) continue; // index.md samego folderu
    const name = d._path.slice(base.length + 1).split("/")[0];
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(d);
  }

  return [...groups.entries()]
    .map(([name, list]) => {
      const root = `${base}/${name}`;
      // główny plik: nazwany jak folder (zebulon/zebulon.md), potem index.md,
      // a jak nie ma żadnego (np. micromouse/mm.md) — plik leżący najpłycej
      const main =
        list.find((d) => d._path === `${root}/${name}`) ??
        list.find((d) => d._path === root) ??
        [...list].sort(
          (a, b) =>
            a._path.split("/").length - b._path.split("/").length ||
            a._path.length - b._path.length,
        )[0];
      const dir = main._file
        ? main._file.split("/").slice(0, -1).join("/")
        : root.slice(1);
      const fm = IMAGE_FIELDS.map((f) => main[f]).find(
        (v) => typeof v === "string",
      );
      return {
        name,
        path: main._path,
        title: main.title || nice(name),
        description:
          main.description || firstParagraph(main.body?.children) || "",
        // własna plakietka z nagłówka pliku projektu, np. status: "Grant Rektora"
        status: typeof main.status === "string" ? main.status : null,
        images: [
          ...MAIN_EXT.map((ext) => `${MEDIA}/${dir}/main.${ext}`),
          toMedia(fm, dir),
          toMedia(firstImg(main.body?.children), dir),
        ].filter(Boolean),
        ...teamOf(main),
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title, "pl"));
}

// Podmiana zdjęcia na następnego kandydata, gdy się nie wczyta (main.jpg -> main.png -> ... -> brak).
export function useImageFallback(listRef) {
  const tried = reactive({});
  const imgSrc = (p) => p.images[tried[p.path] ?? 0];
  const nextImg = (p) => {
    tried[p.path] = (tried[p.path] ?? 0) + 1;
  };
  // błąd mógł się zdarzyć przed hydracją, zanim Vue podpiął @error
  const checkBroken = (rootEl) => {
    rootEl?.querySelectorAll("img[data-path]").forEach((img) => {
      if (img.complete && img.naturalWidth === 0) {
        const p = listRef.value?.find((x) => x.path === img.dataset.path);
        if (p) nextImg(p);
      }
    });
  };
  return { imgSrc, nextImg, checkBroken };
}
