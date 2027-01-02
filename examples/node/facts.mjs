// The ships and their lengths, longest first, with the source of each: node facts.mjs
import { SHIPS, SOURCES } from "@johnmorrisdotca/fune-ships";

const rows = SHIPS.map(({ name, sizes }) => ({ name, ...sizes["Hull length"] })).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
for (const { name, value, source } of rows) console.log(source ? `${value} m  ${name}  (${SOURCES[source].publisher})` : `—  ${name}`);
