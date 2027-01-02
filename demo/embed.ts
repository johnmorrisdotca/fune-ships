// One ship for an iframe: embed.html?ship=titanic&view=bow&night=1&lang=ja. Drag to turn it.
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import { shipOf } from "../src/index.ts";
import { setAssetBase } from "../src/three.ts";
import { readChoice } from "./code.ts";
import { type Look, Stage, VIEWS } from "./stage.ts";
import { lengthLabel, nameOf } from "./words.ts";

const choice = readChoice(location.search);
const lang = (new URLSearchParams(location.search).get("lang") ?? navigator.language).toLowerCase().startsWith("ja") ? "ja" : "en";
document.documentElement.lang = lang;
const ship = shipOf(choice.ship);
const canvas = document.getElementById("scene") as HTMLCanvasElement;
canvas.setAttribute("aria-label", nameOf(lang, ship));
(document.getElementById("name") as HTMLElement).textContent = `${nameOf(lang, ship)} ${lengthLabel(ship, lang)}`;

setAssetBase(new URL("assets/", document.baseURI).href);
const stage = new Stage(canvas);
const controls = document.getElementById("turn") as HTMLElement & { set(next: Look): void };
const { at: _, ...look } = VIEWS[choice.view];
stage.turn(look, choice.view);
controls.set(look);
controls.addEventListener("kazoku-viewchange", (event) => {
  const { yaw, tilt, zoom, panX, panY } = (event as CustomEvent<Look>).detail;
  stage.turn({ yaw, tilt, zoom, panX, panY });
});
if (await stage.show(choice)) canvas.dataset.shows = ship.id;
