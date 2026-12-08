// Wspólne dane i stan dla strony członków.
// Dane osób są w content/blog/_people.yml (pole people).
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

// Lista osób: content/blog/_people.yml, pole "people".
// (Gdyby go nie było, próbujemy jeszcze pola people w nagłówku members.md.)
export async function loadPeople() {
  const get = (path) =>
    queryContent()
      .where({ _path: path })
      .findOne()
      .catch((e) => {
        if (import.meta.dev)
          console.error(`[members] Błąd wczytywania ${path}:`, e);
        return null;
      });
  let doc = await get("/blog/_people");
  if (!Array.isArray(doc?.people)) doc = await get("/blog/members");
  if (import.meta.dev && !Array.isArray(doc?.people)) {
    console.warn(
      '[members] Nie znalazłem listy "people" w content/blog/_people.yml',
    );
  }
  return mergeDuplicates(Array.isArray(doc?.people) ? doc.people : []);
}

// Ta sama osoba wpisana dwa razy (np. w zarządzie i jeszcze raz z Excela)
// -> jeden wpis, w miejscu pierwszego. Pola z pierwszego wpisu mają pierwszeństwo,
// puste uzupełniamy z kolejnych, a projekty i koordynację łączymy.
const asList = (v) =>
  (Array.isArray(v) ? v : String(v || "").split(","))
    .map((x) => String(x).trim())
    .filter(Boolean);
const uniq = (arr) => {
  const seen = new Set();
  return arr.filter((x) => {
    const k = norm(x);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

export function mergeDuplicates(list) {
  const out = [];
  const byKey = new Map();
  for (const raw of list) {
    if (!raw?.name) continue;
    const k = keysOf(raw.name);
    const hit = byKey.get(k[0]) || byKey.get(k[1]);
    if (!hit) {
      const p = { ...raw };
      out.push(p);
      k.forEach((x) => byKey.set(x, p));
      continue;
    }
    for (const [key, val] of Object.entries(raw)) {
      if (key === "projects")
        hit.projects = uniq([...asList(hit.projects), ...asList(val)]);
      else if (key === "coordinator")
        hit.coordinator = uniq([
          ...asList(hit.coordinator),
          ...asList(val),
        ]).join(", ");
      else if (hit[key] === undefined || hit[key] === null || hit[key] === "")
        hit[key] = val;
    }
  }
  return out;
}

// Do której listy należy osoba:
//   zarzad     – ma wpisane "board" (funkcję w zarządzie)
//   czlonkowie – type: czlonek
//   honorowi   – type: honorowy
// Pole type czytamy wyrozumiale: "członek", "Czlonek", "członkini", "honorowa" itd. też działają.
const plain = (s) =>
  norm(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l");
export function typeOf(p) {
  const t = plain(p?.type);
  if (t.startsWith("czlon")) return "czlonek";
  if (t.startsWith("honor")) return "honorowy";
  return "";
}

export function inGroup(p, group) {
  if (group === "zarzad") return !!p.board;
  if (group === "czlonkowie") return typeOf(p) === "czlonek";
  if (group === "honorowi") return typeOf(p) === "honorowy";
  return false;
}

// Ten sam klucz i ta sama funkcja wszędzie: lista członków i liczniki
// korzystają z jednych danych, więc nie mogą pokazać różnych liczb.
export const PEOPLE_KEY = "kn-people";
export function usePeopleData() {
  return useAsyncData(PEOPLE_KEY, async () => {
    const list = await loadPeople();
    if (import.meta.dev) {
      const lost = list
        .filter((p) => !p.board && !typeOf(p))
        .map((p) => p.name);
      if (lost.length)
        console.warn(
          '[members] Te osoby nie mają poprawnego "type" (czlonek / honorowy), więc nie ma ich na listach ani w licznikach:',
          lost,
        );
    }
    return list;
  });
}

export function usePeople() {
  const { data } = usePeopleData();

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
