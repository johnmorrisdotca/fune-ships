// One ship for an iframe: embed.html?ship=titanic&view=bow&night=1&lang=ja. Drag to look round.
import "@johnmorrisdotca/kazoku-ui/page-frame/define";
import { shipOf } from "../src/index.ts";
import { choiceFrom } from "./choice.ts";
import { Stage } from "./stage.ts";
import { nameOf } from "./words.ts";

const box = document.getElementById("stage") as HTMLElement;
const language = new URLSearchParams(location.search).get("lang") === "ja" ? "ja" : "en";
document.documentElement.lang = language;
const choice = choiceFrom(location.search);
box.setAttribute("aria-label", nameOf(language, shipOf(choice.ship)));

if (await new Stage(box).show(choice)) box.dataset.shows = choice.ship;
