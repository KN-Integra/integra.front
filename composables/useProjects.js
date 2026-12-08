// Wspólna logika projektów dla ProjectsShowcase (strona główna) i ProjectList (strona projektów).
// Nuxt Content v2. Każdy folder w /blog/projects/<current|finished>/ to jeden projekt.
import { reactive, computed } from "vue";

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

const asArray = (v) =>
  (Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : [])
    .map((x) => String(x).trim())
    .filter(Boolean);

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
        // stały identyfikator projektu: pole id w nagłówku, a bez niego nazwa folderu
        id: String(main.id || name),
        // stare nazwy, stare foldery i skróty, pod którymi projekt dalej ma się znajdować
        aliases: asArray(main.aliases),
        folder,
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

// ---------------------------------------------------------------------------
// Powiązanie osób z projektami (lista członków, okno profilu).
//
// W _people.yml osoba ma np. projects: ["zebulon", "argos"]. Każdy wpis to
// identyfikator projektu albo jego nazwa. Projekt znajdziemy po:
//   - polu id w nagłówku pliku projektu (najpewniejsze, nie zmienia się nigdy),
//   - nazwie folderu (current/zebulon -> "zebulon"),
//   - aktualnym tytule (# Zebulon),
//   - aliases: [stare nazwy, stare foldery] w nagłówku pliku projektu.
// Porównanie ignoruje wielkość liter, polskie znaki, spacje, myślniki i podkreślniki,
// więc "CZŁAP CZŁAP", "Czlap-Czlap" i "czlap_czlap" to to samo.
// Na stronie zawsze pokazujemy AKTUALNY tytuł projektu i link do jego strony.
// Nieznany projekt: zwykły tekst bez linku (i ostrzeżenie w konsoli w trybie dev).
// ---------------------------------------------------------------------------

export const projectKey = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[łŁ]/g, "l")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// "current/stary-folder" albo "/blog/projects/finished/stary-folder" -> "stary-folder"
const lastSegment = (s) => String(s).split("/").filter(Boolean).pop() || "";

export const PROJECT_INDEX_KEY = "kn-project-index";

async function fetchProjectIndex() {
  const [current, finished] = await Promise.all([
    fetchProjects("current"),
    fetchProjects("finished"),
  ]);
  return [...current, ...finished].map((p) => ({
    id: p.id,
    title: p.title,
    path: p.path,
    folder: p.folder,
    names: [p.name, p.title, ...p.aliases.map(lastSegment), ...p.aliases],
  }));
}

// Ładuje listę projektów (raz na stronę, wspólna dla wszystkich komponentów).
export function useProjectIndex() {
  const { data } = useAsyncData(PROJECT_INDEX_KEY, fetchProjectIndex);
  return { resolveProject: makeProjectResolver(data) };
}

const warned = new Set();

// listRef: ref z listą z fetchProjectIndex (albo null, gdy jeszcze nie ma)
export function makeProjectResolver(listRef) {
  const byKey = computed(() => {
    const map = new Map();
    const list = listRef.value || [];
    // najpierw identyfikatory, potem foldery, tytuły i aliasy: id zawsze wygrywa
    for (const p of list) {
      const k = projectKey(p.id);
      if (import.meta.dev && map.has(k))
        console.warn(
          `[projekty] Dwa projekty mają ten sam id "${p.id}":`,
          map.get(k).path,
          p.path,
        );
      if (!map.has(k)) map.set(k, p);
    }
    for (const p of list)
      for (const n of p.names) {
        const k = projectKey(n);
        if (k && !map.has(k)) map.set(k, p);
      }
    return map;
  });

  // zwraca { label, to }; to = null, gdy projektu nie znaleziono
  return (ref) => {
    const raw = String(ref ?? "").trim();
    const p = byKey.value.get(projectKey(raw));
    if (p) return { key: p.id, label: p.title, to: p.path };
    if (import.meta.dev && raw && listRef.value && !warned.has(raw)) {
      warned.add(raw);
      console.warn(
        `[projekty] Nie znam projektu "${raw}" (z _people.yml). Pokazuję go jako zwykły tekst. Dodaj go do "aliases" w nagłówku pliku projektu albo popraw wpis.`,
      );
    }
    return { key: raw, label: raw, to: null };
  };
}
