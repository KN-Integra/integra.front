// Wspólne dane i stan dla strony członków.
// Dane osób są w content/blog/_people.yml (podkreślnik = plik nie staje się osobną stroną).
// Okno z profilem jest jedno na całą stronę (components/member-modal, wstawione w layout).

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
// "Karpiak Mateusz" i "Mateusz Karpiak" to ta sama osoba
const keysOf = (name) => {
  const n = norm(name);
  const parts = n.split(" ");
  return [n, parts.slice().reverse().join(" ")];
};

// Wczytuje listę osób z content/blog/_people.yml.
// Pliki z "_" na początku Nuxt Content v2 traktuje jako "partial" i różnie nadaje im _path,
// więc szukamy wśród partiali po nazwie pliku, a nie po ścieżce.
const isPeopleFile = (d) =>
  /(^|[/:])_?people\.ya?ml$/.test(d._file || d._id || "");

export async function loadPeople() {
  let doc = null;
  try {
    const partials = await queryContent().where({ _partial: true }).find();
    doc = partials.find(isPeopleFile) ?? null;
    if (!doc) {
      const all = await queryContent()
        .where({ _extension: { $in: ["yml", "yaml"] } })
        .find();
      doc = all.find(isPeopleFile) ?? null;
    }
  } catch (e) {
    if (import.meta.dev)
      console.error("[members] Błąd wczytywania _people.yml:", e);
  }
  if (!doc && import.meta.dev) {
    console.warn(
      "[members] Nie znaleziono pliku _people.yml. Powinien leżeć w content/content/blog/_people.yml",
    );
  }
  const list =
    doc?.people ??
    doc?.body?.people ??
    (Array.isArray(doc?.body) ? doc.body : []);
  return Array.isArray(list) ? list : [];
}

// Do której listy należy osoba:
//   zarzad     – ma wpisane "board" (funkcję w zarządzie)
//   czlonkowie – type: czlonek
//   honorowi   – type: honorowy
export function inGroup(p, group) {
  if (group === "zarzad") return !!p.board;
  if (group === "czlonkowie") return p.type === "czlonek";
  if (group === "honorowi") return p.type === "honorowy";
  return false;
}

export function usePeople() {
  const { data } = useAsyncData("kn-people", loadPeople);

  const byName = computed(() => {
    const map = new Map();
    for (const p of data.value || [])
      for (const k of keysOf(p.name)) map.set(k, p);
    return map;
  });

  const find = (name) => {
    for (const k of keysOf(name)) {
      const p = byName.value.get(k);
      if (p) return p;
    }
    return null;
  };

  return { people: data, find };
}

// stan okna: wybrana osoba albo null
export function useMemberModal() {
  const current = useState("kn-member-modal", () => null);
  const open = (person) => {
    current.value = person;
  };
  const close = () => {
    current.value = null;
  };
  return { current, open, close };
}
