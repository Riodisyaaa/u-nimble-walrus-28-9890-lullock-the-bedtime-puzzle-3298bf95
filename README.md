# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Riodisyaaa/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Riodisyaaa/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable bedtime puzzle for desktop Chrome — no install, no network, no score, no timer, no fail state, no fast action.

## How a session goes

One slow rotating puzzle: the **Moonlight Ring**. Seven fireflies ride a large softly glowing ring, and seven hollows wait on it. Drag the ring — or hold the Left and Right arrow keys — at a gentle pace to carry each firefly into its hollow. When one settles, it glows softly, the scene dims a little, and the ambient hum quiets a little. There is nothing to lose and nothing to rush: a firefly that misses its hollow simply comes around again on the next slow turn.

After the last firefly settles, the puzzle gives way to a short breathing cue — a slow circle swelling and shrinking with "breathe in… breathe out…", three slow breaths — and then a quiet "goodnight" screen. Click or press any key for another slow night.

Sound is generated in the browser with WebAudio (a low hum and one soft chime per settled firefly); press **M** to mute. The palette is soft low-contrast blues and warm golds that stay readable as the night darkens.

## Play it

Serve `game/` with any static HTTP server and open `game/index.html`:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in desktop Chrome. Keyboard and mouse both work; every file the game loads lives under `game/` or is a `data:` URI.

## Source

The source is split into files with one clear job each:

- `game/index.html` — the page shell
- `game/styles.css` — the page styling
- `game/config.js` — the puzzle's shape, pace, and palette
- `game/random.js` — the seeded random source for the starfield and layout
- `game/puzzle.js` — the Moonlight Ring: rotation and settling rules
- `game/dimmer.js` — how the night dims and quiets as fireflies settle
- `game/audio.js` — the generated hum and settle chimes (WebAudio)
- `game/breathing.js` — the closing breathing cue
- `game/render.js` — everything drawn on the canvas
- `game/input.js` — dragging and arrow keys, capped to a gentle turn
- `game/shots.js` — the screenshot scenes behind `?shot=start|dim|breathe`
- `game/main.js` — boot and the one fixed-step loop

`main.ts` at the repository root hands the entry in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts` (copied unchanged from this bounty's kit).

[View the bounty on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

## License

MIT — see [LICENSE](LICENSE).
