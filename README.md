# Lantern Ledger

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ovokai/lantern-ledger-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ovokai/lantern-ledger-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A card duel against the Lantern Keeper, built for the
[make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000).
Static files only — open `game/index.html` in a desktop browser (or serve `game/`
with any static server) and play offline with mouse and keyboard.

## How to play

Both duelists start at **30 LIFE**. Each turn your lantern oil refills and grows
by one (up to 8); play cards from your hand by paying their oil cost, then end
your turn and watch the Keeper answer.

Four suits, told apart by colour and shape:

- **▲ Ember** (orange) — fire damage, from Spark to Emberfall.
- **● Tide** (blue) — shields and drawing extra cards.
- **◆ Thorn** (green) — strike while you guard; Rootbind drains the Keeper's oil.
- **★ Star** (gold) — lantern oil and mending light.

Two combos decide the duel:

- **Suit chain:** the second (and third…) card of the same suit in one turn
  gains **+2** to its damage, shield or heal — plan your hand around it.
- **Keeper intent:** the Keeper telegraphs its plan (heavy strike, mending,
  warding, lethal) before your turn, so you can shield a strike, burst a mend,
  or spend freely while it wards.

Shields absorb damage for one enemy turn, then fade. Reduce the Keeper to
0 life before it snuffs your lantern; your score rewards damage, chains and
life remaining.

Controls: click a card or press **1–7**, **Enter** ends the turn, **R**
restarts, **M** mutes the WebAudio sound effects. Hash states `#title`,
`#table`, `#win` and `#loss` render each screen directly (used for the
screenshots).

## Layout

- `game/index.html` + `game/src/` — the game (`cards.js` the pool, `engine.js`
  the rules and Keeper AI, `render.js` the table, `audio.js` the synth,
  `main.js` the wiring, `style.css` the lantern-lit table).
- `screenshots/` — real browser renders; the first by name is the cover.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json` via
  `vendor/makefun-game.ts`.
