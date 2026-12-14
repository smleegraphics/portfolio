# Site redesign concepts

Standalone HTML prototypes for a portfolio redesign. They are not part of the Astro build.

## Run

From the repo root:

```bash
python3 -m http.server 8790 --bind 127.0.0.1
```

Then open http://127.0.0.1:8790/concepts/.

## Files

- `room-content.html`: the current direction. A painted diorama room where each spot is a category of work. Two switchers at the top left compare ways to show content (`on the object` is the chosen one) and ways to open a project (`scroll + room around` is the chosen one). The URL hash keeps the choice, e.g. `#zoom/around`.
- `room-nav.html`: the first room-as-navigation version, with a side panel.
- `a-wanderer.html`, `b-room.html`, `d-diorama.html` (side by side in `index.html`): earlier concepts. A figurine walks the page, a Gaussian-splat scan of a real room, a painted diorama.
- `layouts.html`: layout mockups.
- `../site-concepts*.html`: the first rounds of ideas.

## Dependencies

These links point into the [Wee Wonderer](../../wee-wonderer) repo, so they work only if that repo sits next to this one:

- `vendor/three` → `wee-wonderer/node_modules/three` (three.js 0.186; run `npm install` there)
- `assets/chibi.glb` → the Wee Wonderer chibi (CC BY 4.0, PolyOne Studio; credit it if it ships)
- `assets/room.spz` → a room scan (64 MB), used by `b-room.html` only

`vendor/wee-scan.js` is an esbuild bundle of Wee Wonderer's scan parsing, floater cleanup and levelling (`parse-scan`, `clean-scan-core`, `orient-scan`), with three left external.

Links to real site pages go to the live site, and the résumé comes from `../public/`, since these files are served without Astro.
