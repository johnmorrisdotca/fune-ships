import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import { type Figure, hasFar, CREDITS as MAKERS, SHIPS, type Ship, type ShipId, SOURCES, shipOf } from "../src/index.ts";
import { setAssetBase } from "../src/three.ts";
import { embedCode, importLines, readChoice, type View, writeChoice } from "./code.ts";
import { filterBar } from "./filters.ts";
import { type Look, Stage, VIEWS } from "./stage.ts";
import { BRIEFS_JA, type Language, lengthLabel, lengthOf, nameOf, SIZES, WORDS, type Word } from "./words.ts";

declare const __VERSION__: string;
declare const familyLanguage: (options: { id: string; words: typeof WORDS; onChange: (lang: Language) => void }) => { lang: Language };

const byId = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const element = <K extends keyof HTMLElementTagNameMap>(tag: K, properties: Partial<HTMLElementTagNameMap[K]> = {}): HTMLElementTagNameMap[K] => Object.assign(document.createElement(tag), properties);
const press = (group: string, value: string): void => {
  for (const button of document.querySelectorAll<HTMLButtonElement>(`#${group} button`)) button.setAttribute("aria-pressed", String(button.dataset.value === value));
};
const onPress = (group: string, run: (value: string) => void): void => {
  for (const button of document.querySelectorAll<HTMLButtonElement>(`#${group} button`)) button.addEventListener("click", () => run(button.dataset.value ?? ""));
};

// A ship has an address of its own, titanic/, and every page of the site can be opened under one.
let choice = readChoice(location.search, location.pathname);
let lang: Language = "en";
const word = (key: Word): string => WORDS[lang][key];
const metres = (value: number): string => `${value.toLocaleString(lang)} m`;

// The window on the sea. Without WebGL the facts, the line-up and the code still work.
setAssetBase(new URL("assets/", document.baseURI).href);
const canvas = byId<HTMLCanvasElement>("scene");
const controls = byId("turn") as HTMLElement & { set(next: Partial<Look>): void; state: Look };
let stage: Stage | undefined;
try {
  stage = new Stage(canvas);
} catch {
  canvas.hidden = true;
  byId("tools").hidden = true;
  byId("no3d").hidden = false;
}
controls.addEventListener("kazoku-viewchange", (event) => {
  const { yaw, tilt, zoom, panX, panY, reason } = (event as CustomEvent<Look & { reason: string }>).detail;
  // Front and Centre lead back to the whole ship
  const whole = reason === "front" || reason === "centre";
  if (whole && choice.view !== "whole") {
    choice.view = "whole";
    press("views", "whole");
    keepAddress();
  }
  stage?.turn({ yaw, tilt, zoom, panX, panY }, whole ? "whole" : undefined);
});
const turnTo = (view: View): void => {
  const { at: _, ...look } = VIEWS[view];
  stage?.turn(look, view);
  controls.set(look);
  press("views", view);
};

function keepAddress(): void {
  const address = new URL(`${choice.ship}/`, document.baseURI);
  address.search = location.search;
  address.searchParams.delete("ship");
  writeChoice(address.searchParams, choice);
  history.replaceState(history.state, "", address);
}

const link = (href: string, textContent: string): HTMLAnchorElement => element("a", { href, textContent });
const row = (label: string, ...value: (Node | string)[]): HTMLElement => {
  const line = element("div");
  const dd = element("dd");
  dd.append(...value);
  line.append(element("dt", { textContent: label }), dd);
  return line;
};
const sourceLink = (source: NonNullable<Figure["source"]>): HTMLAnchorElement => link(SOURCES[source].url, SOURCES[source].publisher);
const dateOf = ({ value, brief }: Ship["first"]): string => {
  const said = brief && (lang === "ja" ? BRIEFS_JA[brief] : brief);
  return value === null ? (said ?? word("unknown")) : `${value}${said ? (lang === "ja" ? `（${said}）` : ` (${said})`) : ""}`;
};
/** Whose work a ship's model is, where it is not this package's own. */
function credit(ship: Ship): HTMLElement[] {
  const maker = MAKERS.find((one) => one.ship === ship.id);
  if (!maker) return [];
  return [row(word("credit"), link(maker.url, maker.title), ", ", link(maker.authorUrl, maker.author), ", ", link(maker.licenceUrl, maker.licence), lang === "ja" ? "（改変あり）" : ", changed")];
}

function facts(): void {
  const ship = shipOf(choice.ship);
  byId("facts-name").textContent = nameOf(lang, ship);
  byId("summary").textContent = lengthOf(ship) ? `${lengthLabel(ship, lang)} · ${word(ship.kind)}` : word(ship.kind);
  byId("about").textContent = ship.about[lang === "ja" ? 1 : 0];
  byId("note").textContent = lang === "ja" ? ship.noteJa : ship.note;
  const sizes = Object.entries(ship.sizes).filter(([name]) => name in SIZES);
  byId("facts").replaceChildren(
    ...sizes.map(([name, { value, source }]) => row(word(SIZES[name]), ...(value === null || !source ? [word("unknown")] : [`${metres(value)} · `, sourceLink(source)]))),
    row(word("first"), dateOf(ship.first), ...(ship.first.source ? [" · ", sourceLink(ship.first.source)] : [])),
    ...credit(ship),
  );
}

function code(): void {
  const lines = importLines(choice);
  byId("import").textContent = lines;
  byId("copy").setAttribute("data-family-copy", lines);
}

// The chooser: its cards scroll inside their own block, and the page stays where it is.
const grid = byId("cards");
const cards = [...grid.querySelectorAll<HTMLButtonElement>("button")];
const cardById = new Map(cards.map((card) => [card.dataset.value, card]));
let matches: Ship[] = [];
const bringIntoView = (): void => {
  const card = cardById.get(choice.ship);
  if (!card || card.hidden || !grid.clientHeight) return;
  if (card.offsetTop < grid.scrollTop || card.offsetTop + card.offsetHeight > grid.scrollTop + grid.clientHeight) grid.scrollTop = card.offsetTop - 3;
};
new ResizeObserver(bringIntoView).observe(grid);

async function show(): Promise<void> {
  const { ship } = choice;
  if (!hasFar(ship)) choice.detail = "near";
  for (const card of cards) card.setAttribute("aria-pressed", String(card.dataset.value === ship));
  bringIntoView();
  canvas.setAttribute("aria-label", nameOf(lang, shipOf(ship)));
  byId("detail-label").hidden = byId("details-of").hidden = !hasFar(ship);
  press("details-of", choice.detail);
  press("lamps", choice.night ? "night" : "day");
  facts();
  code();
  if (!stage) return;
  const state = byId("state");
  state.textContent = word("waiting");
  state.hidden = false;
  try {
    if (!(await stage.show({ ...choice }))) return;
    canvas.dataset.shows = `${ship} ${choice.detail}`;
    state.hidden = true;
  } catch {
    state.textContent = word("failed");
  }
}

for (const card of cards)
  card.addEventListener("click", () => {
    choice.ship = card.dataset.value as ShipId;
    keepAddress();
    void show();
  });
onPress("views", (value) => {
  choice.view = value as View;
  turnTo(choice.view);
  keepAddress();
});
onPress("lamps", (value) => {
  choice.night = value === "night";
  keepAddress();
  void show();
});
onPress("details-of", (value) => {
  choice.detail = value === "far" ? "far" : "near";
  keepAddress();
  void show();
});

// The line-up: side views at one scale. The build wrote a row for each ship; here they are put in order and named.
const rows = new Map([...document.querySelectorAll<HTMLElement>("#to-scale li")].map((one) => [one.dataset.value, one]));
function lineup(): void {
  const shown = matches.flatMap(({ id }) => rows.get(id) ?? []);
  byId("to-scale").replaceChildren(...shown);
  // the longest fills the width, so a list of small ships is drawn larger
  const widths = shown.map((line) => Number(line.querySelector("img")?.style.getPropertyValue("--wide")));
  const longest = Math.max(...widths, ...matches.map(lengthOf), 1);
  const ruler = longest >= 100 ? 100 : longest >= 10 ? 10 : 1;
  const line = byId("lineup");
  line.style.setProperty("--ruler", String(ruler));
  line.querySelector(".ruler span")?.replaceChildren(metres(ruler));
  byId("lineup").style.setProperty("--longest", String(longest));
  for (const ship of matches) {
    const line = rows.get(ship.id);
    line?.querySelector("strong")?.replaceChildren(nameOf(lang, ship));
    line?.querySelector("span")?.replaceChildren(lengthLabel(ship, lang));
  }
}

const bar = filterBar((results) => {
  matches = results;
  const visible = results.flatMap(({ id }) => cardById.get(id) ?? []);
  for (const card of cards) card.hidden = !visible.includes(card);
  grid.append(...visible);
  grid.scrollTop = 0;
  byId("chooser").hidden = byId("lineup").hidden = !results.length;
  bringIntoView();
  lineup();
});
document.addEventListener("family-tab", (event) => {
  bar.place();
  if ((event as CustomEvent<{ tab: string }>).detail.tab === "browse") keepAddress();
});
addEventListener(
  "popstate",
  () => {
    choice = readChoice(location.search, location.pathname);
    bar.restore();
    turnTo(choice.view);
    void show();
  },
  true,
);

function sources(): void {
  byId("source-cards").replaceChildren(
    ...SHIPS.map((ship) => {
      const card = element("article", { className: "fam-panel" });
      const list = element("dl");
      const used = new Set([...Object.values(ship.sizes), ship.first, ...Object.values(ship.more)].flatMap(({ source }) => source ?? []));
      const from = [...used].flatMap((source, i) => [...(i ? [element("br")] : []), link(SOURCES[source].url, `${SOURCES[source].publisher}: ${SOURCES[source].title}`)]);
      list.append(row(word("madeFrom"), lang === "ja" ? ship.drawnFromJa : ship.drawnFrom), ...credit(ship), row(word("figures"), ...from));
      card.append(element("h2", { textContent: nameOf(lang, ship) }), list);
      return card;
    }),
  );
}

// The embed panel on the "use" tab.
const panel = byId("panel") as HTMLElement & {
  items: { id: string; label: string; group: string }[];
  value: string;
  credits: () => (string | { text: string; href: string })[] | string;
  generate: (context: { kind: string; size: number; preview: boolean }) => string;
  preview: (context: { kind: string; size: number }) => Node | undefined;
  update(): void;
};
const picked = (): ShipId => (panel.value || choice.ship) as ShipId;
panel.generate = ({ kind, size, preview }) => embedCode(kind, { ...choice, ship: picked(), detail: "near" }, size, __VERSION__, lang, preview ? "" : undefined);
panel.preview = ({ kind, size }) => (kind === "iframe" ? undefined : element("img", { src: `pictures/${picked()}.webp`, alt: nameOf(lang, shipOf(picked())), width: size, height: Math.round((size * 15) / 26) }));
panel.credits = () => {
  const maker = MAKERS.find((one) => one.ship === picked());
  return maker ? [{ text: maker.title, href: maker.url }, ", ", { text: maker.author, href: maker.authorUrl }, ", ", { text: maker.licence, href: maker.licenceUrl }] : "Fune Ships (MIT)";
};
panel.addEventListener("kazoku-embedchange", () => panel.update());

function words(next: Language): void {
  lang = next;
  for (const card of cards) card.querySelector(".card-name")?.replaceChildren(nameOf(lang, shipOf(card.dataset.value as ShipId)));
  bar.language(lang);
  panel.items = SHIPS.map((ship) => ({ id: ship.id, label: nameOf(lang, ship), group: word(ship.kind) }));
  sources();
  void show();
}

const language = familyLanguage({ id: "fune-ships", words: WORDS, onChange: words });
turnTo(choice.view);
words(language.lang);
panel.value = choice.ship;
