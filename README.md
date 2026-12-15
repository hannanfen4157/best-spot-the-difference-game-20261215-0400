# Twin Lanterns — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hannanfen4157/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hannanfen4157/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game of six paired pictures, entered in the
[make.fun](https://make.fun) bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Two near-identical pictures hang side by side — a harbour at first light, an
alpine cabin, a market morning, an observatory hill, an oasis at noon and a
rainy bookshop. Click every difference in either picture before the lanterns
gutter out. Found differences get a gold ring and tick on both twins, and the
counter at the top always says how many remain.

- 6 hand-painted vector scenes, 5–9 differences each, rising difficulty
- Timer with time bonuses, combos that pay more per consecutive find
- 3 hint flares per picture, wrong clicks cost five seconds
- Mirrored lens ring on both panels; full keyboard play (arrows + Enter)
- Synthesised WebAudio chimes, no audio or image files, no network requests

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. Keys: **H** hint, **P** pause,
**R** restart level, **M** mute, arrow keys move the lens, **Enter** marks.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun
library in `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page; `game/src/main.js` — game state, input, HUD
- `game/src/scenes.js` — the six paired pictures and their differences
- `game/src/draw.js` — backdrops and one painter per object kind
- `game/src/audio.js` — synthesised sound effects
- `screenshots/` — four renders of the game itself
- `main.ts`, `serve.ts`, `shots.json`, `vendor/` — hand-in and dev serving

MIT licensed.
