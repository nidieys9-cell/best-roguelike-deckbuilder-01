[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nidieys9-cell/best-roguelike-deckbuilder-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nidieys9-cell/best-roguelike-deckbuilder-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# PRISMWORKS — split light, forge the spectrum

A roguelike deckbuilder built around the **Spectrum Chain**: every card has a
hue (Ember / Solar / Tidal / Umbral). Playing a new hue extends your chain and
forges power; completing all four hues — or filling the Forge meter — fires a
**Prism Burst**. Repeating a hue breaks the chain for a little Block. Enemies
declare their intent before you act, so every turn is a sequencing puzzle:
answer the intent *and* feed the spectrum.

## Content (all generated in code, all playable)

- **216 cards · 432 forms** — 18 effect templates × 4 hues × 3 rarities, each with an upgraded form
- **72 relic lenses** — 12 effects × 6 materials, all wired into combat and the shop
- **60 foes** — 20 archetypes × 3 act variants, explicit intent patterns (attack / multi / block / buff / curse / summon / debuff)
- **9 bosses** — hue shields, charge beams, forge theft, chain absorption, phase shifts
- **48 events** — 12 shrine templates × 4 hues with real gold/HP/deck/relic consequences
- **54 rooms** — 3 acts × 18-room branching maps ending in a boss
- **3 heroes** with distinct decks and passives, shops, rest sites, card removal/upgrades,
  post-combat 1-of-3 rewards, deck viewer, help, seeded runs (`?seed=`), localStorage continue,
  WebAudio synth SFX, full keyboard + mouse play. Zero network requests, zero external assets.

## Run

```sh
node serve.ts          # then open http://localhost:8080
node tests/run-tests.mjs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Keys: 1–9 play card · E end turn · M map · D deck · Esc close. Click a foe to target it.
