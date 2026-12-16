# Grand Bazaar Atlas — stamp your passport by spotting every change: 12 markets, 96 differences, flicker-compare + zoom lens

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/faishalhamdani11/makefun-20261216-spot2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/faishalhamdani11/makefun-20261216-spot2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference world tour. Twelve painted markets — dawn bazaar,
harbour fish market, mountain tea stalls, desert caravan, rainy neon
alley, snow fair, jungle fruit market, clocktower square, canal flower
market, lighthouse dock, festival night market and a rooftop spice
market — each hiding 8 differences (96 in all) of 6 kinds: missing,
colour, moved, added, number and size.

## How to play

- Click either picture where the two markets differ. Found differences
  get numbered rings on both pictures; the header counts how many are left.
- Every find earns coins and builds your streak multiplier. Wrong clicks
  cost 5 seconds and 5 coins and break the streak.
- Spend coins on tools: **H** buys a hint ring (30 coins), **F** fires a
  flicker-compare burst that blinks the changed picture over the original
  (10 coins), **Z** toggles a x2 zoom lens that follows your pointer.
- Beat the timer to stamp your passport for that city with a grade
  (S/A/B/C), unlock the next market, and fill all 12 stamps on the
  **A** atlas map. Arrow keys and 1–9/0/-/=/ pick unlocked markets,
  **R** restarts, **N** goes to the next market.

## Run it

Open `game/index.html` in a desktop browser — static files, no network.
Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

## Source layout

- `game/scenes-atlas.js` — the twelve markets and their 96 differences
- `game/paint-market.js` — layered market painter (sky, landmark, stalls, goods, weather)
- `game/paint-people.js` — shoppers, stall keepers, cat, bird and dog
- `game/hunt-engine.js` — clicking, scoring, streaks, timer, grades
- `game/passport-progress.js` — passport stamps and the atlas map
- `game/flicker-zoom.js` — flicker-compare, zoom lens, hint ring
- `game/main.js` — screens, header counter, buttons, input, sound

MIT licensed.
