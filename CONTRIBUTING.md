# Contributing

Thank you for helping. Bug reports, ideas and pull requests are welcome in the [issues](https://github.com/johnmorrisdotca/fune-ships/issues).

## The rules

- **Every figure names its source.** What no source gives is blank, never estimated. A height that is only judged, for a scene, goes into `src/data/water.ts`.
- **A model says what it is made from.** `drawnFrom` tells what was measured and what was judged by eye.
- **Somebody else's model needs a clear licence** that allows changes and sale: CC0, CC BY or MIT. It goes into `models/`, with its maker in `src/data/credits.ts` and `NOTICE.md`. When it is not clear who first made it, it stays out.
- **No names, logos, flags or hull artworks** on any ship.
- **Metres, keel at y = 0, bow towards +x, starboard towards +z,** and the middle of the hull at x = 0.
- **The same code gives the same ship.** No clock and no `Math.random`.
- **No two surfaces in one place,** where they would flicker; a test holds it for the liners.
- **People read English and Japanese.** Each ship's line and every word of the demo have both; the Japanese of the notes is in `src/data/japanese.ts`.
- **Uchusen Rockets draws from `./pieces`.** The names and looks in `src/model/materials.ts` are the same there. A change to a landing ship's shape changes it in both.
- **Ports.** This package uses 9700 to 9724: the demo on 9700, the tests on 9701. Stop a server by its process id, never by name.
- **Needs Node 22.18 or later** to work on it. The TypeScript uses only syntax that can be erased, `import type` for types and `.ts` on relative imports.

## Where things are

| | |
|---|---|
| `src/ships.ts`, `src/data/` | the catalogue, the facts, their sources and the credits |
| `src/three.ts` | `loadShip` |
| `src/pieces.ts`, `src/model/` | the ships built from simple pieces, and how pieces become triangles |
| `src/liners.ts`, `src/liners/` | the eleven detailed liners |
| `scripts/detail/` | the detailed Titanic |
| `scripts/models.ts`, `scripts/make-assets.ts` | every ship as a `.glb`, written into `dist/assets` by the build |
| `models/` | models that are not our own |
| `demo/`, `scripts/site.ts` | the page, and the build of the whole site with the guides |
| `docs/guides/` | the guides, in English and in `ja/` in Japanese |

## Commands

```sh
pnpm site && pnpm preview   # the demo and the guides on http://127.0.0.1:9700/
pnpm check                  # lint, file lengths, types, every example, the packed package, tests with coverage, the guides and the README
pnpm test:demo              # the demo in a real browser: use, accessibility, and that it never freezes a machine
pnpm test:usage             # only the examples, against the packed package
pnpm pictures               # retake the README's pictures and the thumbnails
pnpm pictures:ships bob     # draw the demo's small pictures of a new or changed ship; all of them without a name
pnpm models:pack            # pack what is in models/
```

`CHROMIUM=/path/to/chromium pnpm test:demo` uses a browser that is already installed. Coverage floors are in `vitest.config.ts` and only rise.

## Commits and pull requests

[Conventional Commits](https://www.conventionalcommits.org/), subjects up to 50 characters. One change per pull request, with a line in `CHANGELOG.md` under **Unreleased**.
