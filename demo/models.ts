/// <reference types="vite/client" />
// The address of every model file on this page.
import { type Detail, fileOf, type ShipId } from "../src/index.ts";

const FILES = import.meta.glob<string>("../dist/assets/*.glb", { query: "?url", import: "default", eager: true });
export const modelUrl = (id: ShipId, detail: Detail): string => FILES[`../dist/assets/${fileOf(id, detail)}`];
