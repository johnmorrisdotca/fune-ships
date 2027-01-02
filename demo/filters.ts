// The search, the kinds with their counts, the lengths and the order. Every choice is kept in the page's address.
import { SHIPS, type Ship } from "../src/index.ts";
import { KINDS, type Language, lengthOf, nameOf, WORDS, type Word } from "./words.ts";

const fields = ["kind", "length"] as const;
type Field = (typeof fields)[number];
interface Choice {
  value: string;
  label: Word;
  fits: (ship: Ship) => boolean;
}
const every = (): boolean => true;
const choices: Record<Field, Choice[]> = {
  kind: [{ value: "", label: "all", fits: every }, ...KINDS.map((kind) => ({ value: kind, label: kind, fits: (ship: Ship) => ship.kind === kind }))],
  length: [
    { value: "", label: "any", fits: every },
    { value: "under100", label: "under100", fits: (ship) => lengthOf(ship) > 0 && lengthOf(ship) < 100 },
    { value: "100-200", label: "to200", fits: (ship) => lengthOf(ship) >= 100 && lengthOf(ship) <= 200 },
    { value: "over200", label: "over200", fits: (ship) => lengthOf(ship) > 200 },
  ],
};
const sorts = ["length", "name"] as const;
/** The ship on each kind's button. */
const drawings: Record<string, string> = { "": "titanic", cruise: "star-of-the-seas", liner: "titanic", ferry: "gabriella", boat: "gondola", landing: "ocisly", recovery: "bob" };

const byId = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const plain = (text: string): string => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
const wordsOf = (ship: Ship): string => plain([ship.id, ship.name, ship.nameJa ?? "", WORDS.en[ship.kind], WORDS.ja[ship.kind], ...ship.about].join(" "));

/** The ships that hold every word of a search. */
export function searchShips(ships: readonly Ship[], search: string): Ship[] {
  const words = plain(search).split(/\s+/).filter(Boolean);
  return ships.filter((ship) => {
    const text = wordsOf(ship);
    return words.every((word) => text.includes(word));
  });
}

export function filterBar(show: (matches: Ship[]) => void) {
  const find = byId<HTMLInputElement>("find");
  const filters = byId("filters");
  const panel = byId("filter-panel");
  const active = byId("active-filters");
  const reverse = byId("reverse");
  const bar = byId("filter-bar");
  const selected: Record<Field, string> = { kind: "", length: "" };
  let sort: (typeof sorts)[number] = "length";
  let descending = true;
  let lang: Language = "en";
  const word = (key: Word): string => WORDS[lang][key];
  const chosen = (field: Field): Choice => choices[field].find(({ value }) => value === selected[field]) ?? choices[field][0];

  function change(): void {
    const address = new URL(location.href);
    const order = `${descending ? "-" : ""}${sort}`;
    const values = { q: find.value, ...selected, sort: order === "-length" ? "" : order };
    for (const [key, value] of Object.entries(values)) {
      if (value) address.searchParams.set(key, value);
      else address.searchParams.delete(key);
    }
    history.replaceState(history.state, "", address);
    render();
  }

  const buttons = fields.flatMap((field) =>
    choices[field].map((item) => {
      const control = Object.assign(document.createElement("button"), { type: "button", className: "fam-button" });
      control.dataset.value = item.value || "all";
      const [name, count] = [document.createElement("span"), document.createElement("span")];
      name.dataset.labelJa = WORDS.ja[item.label];
      count.className = "choice-count";
      if (field === "kind") control.append(Object.assign(document.createElement("img"), { src: `pictures/${drawings[item.value]}.webp`, alt: "", width: 52, height: 30 }));
      control.append(name, count);
      control.addEventListener("click", () => {
        selected[field] = item.value;
        change();
      });
      byId(field).append(control);
      return { field, item, control, name, count };
    }),
  );
  const sortButtons = sorts.map((key) => {
    const control = byId("sort").querySelector(`[data-value="${key}"]`) as HTMLButtonElement;
    control.addEventListener("click", () => {
      sort = key;
      descending = key === "length";
      change();
    });
    return control;
  });
  reverse.addEventListener("click", () => {
    descending = !descending;
    change();
  });
  filters.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    filters.setAttribute("aria-expanded", String(!panel.hidden));
  });
  find.addEventListener("input", change);
  byId("clear-filters").addEventListener("click", () => {
    find.value = "";
    for (const field of fields) selected[field] = "";
    change();
    find.focus();
  });

  function chip(text: string, clear: () => void): void {
    const remove = Object.assign(document.createElement("button"), { type: "button", className: "fam-button", textContent: `${text} ×` });
    remove.setAttribute("aria-label", word("removeFilter").replace("{filter}", () => text));
    remove.addEventListener("click", () => {
      clear();
      change();
      (active.querySelector("button") ?? find).focus();
    });
    active.append(remove);
  }

  function render(): void {
    active.replaceChildren();
    if (find.value.trim())
      chip(find.value.trim(), () => {
        find.value = "";
      });
    for (const field of fields)
      if (selected[field])
        chip(word(chosen(field).label), () => {
          selected[field] = "";
        });
    const n = active.childElementCount;
    active.hidden = !n;
    filters.textContent = n ? `${word("filters")} (${n})` : word("filters");
    const found = searchShips(SHIPS, find.value);
    const matches = (kind: Choice, length: Choice): Ship[] => found.filter((ship) => kind.fits(ship) && length.fits(ship));
    for (const { field, item, control, name, count } of buttons) {
      const total = field === "kind" ? matches(item, chosen("length")).length : matches(chosen("kind"), item).length;
      name.textContent = word(item.label);
      count.textContent = String(total);
      control.disabled = !total;
      control.setAttribute("aria-pressed", String(selected[field] === item.value));
    }
    for (const control of sortButtons) control.setAttribute("aria-pressed", String(control.dataset.value === sort));
    reverse.textContent = descending ? `↓ ${word("descending")}` : `↑ ${word("ascending")}`;
    const results = matches(chosen("kind"), chosen("length")).sort((a, b) => (sort === "name" ? nameOf(lang, a).localeCompare(nameOf(lang, b), lang) : lengthOf(a) - lengthOf(b)));
    if (descending) results.reverse();
    byId("result-count").textContent = word("count").replace("{shown}", String(results.length)).replace("{total}", String(SHIPS.length));
    byId("none").hidden = results.length > 0;
    show(results);
  }

  function restore(): void {
    const query = new URLSearchParams(location.search);
    find.value = query.get("q") ?? "";
    for (const field of fields) selected[field] = choices[field].some(({ value }) => value === query.get(field)) ? (query.get(field) ?? "") : "";
    const order = query.get("sort") ?? "-length";
    sort = sorts.find((key) => order.endsWith(key)) ?? "length";
    descending = order.startsWith("-");
  }
  /** The bar stands in whichever of the two tabs is open. */
  function place(): void {
    const tab = byId(byId("line-up").hidden ? "browse" : "line-up");
    if (bar.parentElement !== tab) tab.prepend(bar);
  }
  restore();
  place();
  return {
    place,
    restore() {
      restore();
      render();
    },
    language(next: Language) {
      lang = next;
      render();
    },
  };
}
