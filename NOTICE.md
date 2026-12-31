# Notice

The code of this package, and every model that it makes, is under the MIT licence (see [LICENSE](LICENSE)). One model is somebody else's work.

## Gabriella

`models/gabriella.glb`, and so `dist/assets/gabriella.glb`, is adapted from ["Viking Line M/S Gabriella (1992)(2016)"](https://sketchfab.com/3d-models/viking-line-ms-gabriella-19922016-1fae46bf9a0b49fbac0c42e9a0b223b6) by [FHA_studios](https://sketchfab.com/FHA_ships), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (a copy is in [LICENSES/CC-BY-4.0.txt](LICENSES/CC-BY-4.0.txt)).

Changes: reduced from 77,339 triangles; the line's name, the ship's name, the emblem and the wave lines removed; set to the sourced length with the keel at height 0; near-white paint a little darker.

A page that shows this ship must give this credit. `CREDITS` in the package holds the same words. The pictures `docs/images/gabriella-desk-light.webp`, `docs/images/gabriella-desk-dark.webp`, `demo/pictures/gabriella.webp` and `demo/pictures/gabriella.side.webp` show the model and have the same credit.

## The other ships

They are drawn by this package's own code: no model, texture or photograph from elsewhere is in them. What they were measured from is in each ship's `drawnFrom`, and the pages and books that the figures are from are in `src/data/sources.ts`. The landing ships, the recovery ships and the simple cruise ships were first made for [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (MIT, the same author).

Ship names belong to their owners and are used only to say which ship is shown. No logo, emblem, flag or hull artwork is drawn, and nobody who owns or built these ships has anything to do with this package.

## What it uses

three.js (MIT) is a peer dependency that the caller installs. None of its code is copied into the package.
