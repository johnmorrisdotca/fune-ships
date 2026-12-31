// What an address asks for: ?ship=titanic&view=bow&night=1&detail=far
import { hasFar, isShipId } from "../src/index.ts";
import { type Choice, isView } from "./stage.ts";

export function choiceFrom(search: string): Choice {
  const asked = new URLSearchParams(search);
  const [wanted, view] = [asked.get("ship") ?? "", asked.get("view")];
  const ship = isShipId(wanted) ? wanted : "star-of-the-seas";
  return { ship, detail: asked.get("detail") === "far" && hasFar(ship) ? "far" : "near", view: isView(view) ? view : "whole", night: asked.get("night") === "1" };
}
