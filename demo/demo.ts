import "@johnmorrisdotca/kazoku-ui/page-frame/define";
import "@johnmorrisdotca/kazoku-ui/language-picker/define";
import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
import type { EmbedPanelElement } from "@johnmorrisdotca/kazoku-ui/embed-panel/element";
import { CREDITS, type Figure, hasFar, SOURCES, type ShipKind, shipOf, shipsOf } from "../src/index.ts";
import { choiceFrom } from "./choice.ts";
import { address, snippet } from "./snippets.ts";
import { Stage, VIEWS, type View } from "./stage.ts";
import { both, FIGURES, KINDS, type Language, nameOf, say, VIEW_NAMES } from "./words.ts";

const find = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const language = (): Language => (document.documentElement.lang.startsWith("ja") ? "ja" : "en");
const box = find("stage");
const stage = new Stage(box);
const panel = find<EmbedPanelElement>("use");
const choice = choiceFrom(location.search);

/** A row of buttons of which one is pressed. */
function row<Name extends string>(id: string, names: readonly Name[], now: Name, label: (name: Name) => string, choose: (name: Name) => void) {
  const held = find(id).querySelector(":focus") !== null;
  find(id).replaceChildren(
    ...names.map((name) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "fam-button";
      button.dataset.name = name;
      button.textContent = label(name);
      button.setAttribute("aria-pressed", String(name === now));
      button.addEventListener("click", () => {
        choose(name);
        void show();
      });
      return button;
    }),
  );
  if (held) find(id).querySelector<HTMLElement>(`[data-name="${now}"]`)?.focus();
}

function facts() {
  const now = language();
  const ship = shipOf(choice.ship);
  const line = (label: string, { value, source, brief }: Figure<number> | Figure<string>, unit = "") => {
    const tr = document.createElement("tr");
    const [th, td, from] = [document.createElement("th"), document.createElement("td"), document.createElement("td")];
    th.scope = "row";
    th.textContent = label;
    td.textContent = value === null ? say(now, "none") : `${typeof value === "number" ? value.toLocaleString(now) : value}${unit}${brief && now === "en" ? ` (${brief})` : ""}`;
    if (source) {
      const link = document.createElement("a");
      link.href = SOURCES[source].url;
      link.textContent = `${SOURCES[source].publisher}: ${SOURCES[source].title}`;
      from.append(`${say(now, "source")} `, link);
    }
    tr.append(th, td, from);
    return tr;
  };
  find("facts")
    .querySelector("tbody")
    ?.replaceChildren(
      ...Object.entries(ship.sizes).filter(([name]) => name in FIGURES).map(([name, figure]) => line(both(now, FIGURES[name]), figure, " m")),
      line(say(now, "first"), ship.first),
    );
  find("name").textContent = nameOf(now, ship);
  find("about").textContent = both(now, ship.about);
  find("note").textContent = ship.note;
  find("note").hidden = now === "ja";
  const credit = CREDITS.find((one) => one.ship === ship.id);
  find("credit").hidden = !credit;
  if (credit) {
    const [work, licence] = [document.createElement("a"), document.createElement("a")];
    Object.assign(work, { href: credit.url, textContent: credit.title });
    Object.assign(licence, { href: credit.licenceUrl, textContent: credit.licence });
    find("credit").replaceChildren(work, `, ${credit.author}, `, licence, now === "ja" ? "（改変あり）" : `. ${credit.changes}`);
  }
}

function write() {
  const now = language();
  const { kind } = shipOf(choice.ship);
  row("kinds", Object.keys(KINDS) as ShipKind[], kind, (name) => both(now, KINDS[name]), (name) => {
    if (name !== kind) choice.ship = shipsOf(name)[0].id;
  });
  row("ships", shipsOf(kind).map(({ id }) => id), choice.ship, (id) => nameOf(now, shipOf(id)), (id) => {
    choice.ship = id;
  });
  row("views", Object.keys(VIEWS) as View[], choice.view, (name) => both(now, VIEW_NAMES[name]), (name) => {
    choice.view = name;
  });
  for (const word of ["title", "use", "facts"] as const) find(`${word}-word`).textContent = say(now, word);
  find("kinds").setAttribute("aria-label", say(now, "title"));
  find("ships").setAttribute("aria-label", both(now, KINDS[kind]));
  find("views").setAttribute("aria-label", say(now, "view"));
  find("night").textContent = say(now, choice.night ? "day" : "night");
  find("far").textContent = say(now, "far");
  find("far").hidden = !hasFar(choice.ship);
  find("far").setAttribute("aria-pressed", String(choice.detail === "far"));
  box.setAttribute("aria-label", nameOf(now, shipOf(choice.ship)));
  facts();
  panel.update();
}

async function show() {
  if (!hasFar(choice.ship)) choice.detail = "near";
  const url = new URL(location.href);
  const now = new URLSearchParams(address(choice));
  for (const name of ["ship", "detail", "view", "night"]) {
    const value = now.get(name);
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  history.replaceState(null, "", url);
  write();
  find("state").textContent = say(language(), "waiting");
  const mine = address(choice);
  try {
    if (!(await stage.show({ ...choice }))) return;
    box.dataset.shows = mine;
    find("state").textContent = say(language(), "turn");
  } catch {
    find("state").textContent = say(language(), "failed");
  }
}

panel.generate = ({ kind, size }) => snippet(kind, choice, size, language());
panel.preview = () => {
  const picture = document.createElement("img");
  picture.src = stage.picture();
  picture.alt = nameOf(language(), shipOf(choice.ship));
  picture.style.maxWidth = "100%";
  return picture;
};
find("night").addEventListener("click", () => {
  choice.night = !choice.night;
  void show();
});
find("far").addEventListener("click", () => {
  choice.detail = choice.detail === "far" ? "near" : "far";
  void show();
});
new MutationObserver(write).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
void show();
