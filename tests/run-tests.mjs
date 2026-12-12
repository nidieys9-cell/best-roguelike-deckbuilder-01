// PRISMWORKS tests: content counts, combat fuzz, full-run bot simulation,
// map reachability. Run: node tests/run-tests.mjs
import assert from 'node:assert';
import { makeRng } from '../game/src/rng.js';
import { CARDS, CARD_FORMS, resolveCard } from '../game/src/data-cards.js';
import { RELICS } from '../game/src/data-relics.js';
import { FOES, BOSSES } from '../game/src/data-foes.js';
import { EVENTS } from '../game/src/data-events.js';
import { HEROES } from '../game/src/heroes.js';
import { generateMap, hasPathToBoss, ROOMS_PER_ACT } from '../game/src/mapgen.js';
import { newRun } from '../game/src/state.js';
import { startCombat, playCard, endTurn } from '../game/src/combat.js';
import { makeReward, takeRewardCard, applyEvent } from '../game/src/rewards.js';
import { makeShop, buyCard, buyRelic } from '../game/src/shop.js';

// --- content counts ---
assert.equal(CARDS.length, 216, 'cards');
assert.equal(CARD_FORMS, 432, 'card forms');
assert.equal(new Set(CARDS.map((c) => c.id)).size, 216, 'unique card ids');
assert.equal(RELICS.length, 72, 'relics');
assert.equal(FOES.length, 60, 'foes');
assert.equal(BOSSES.length, 9, 'bosses');
assert.equal(EVENTS.length, 48, 'events');
assert.equal(HEROES.length, 3, 'heroes');
assert.equal(ROOMS_PER_ACT, 18, 'rooms per act');
for (const c of CARDS) assert.ok(c.upValue > c.value || c.kind === 'energy', `upgrade improves ${c.id}`);
console.log('counts OK: 216 cards / 432 forms / 72 relics / 60 foes / 9 bosses / 48 events / 54 rooms / 3 heroes');

// --- map reachability over many seeds ---
for (let seed = 1; seed <= 300; seed++) {
  const map = generateMap(makeRng(seed));
  assert.equal(map.flat().length, 54);
  for (const act of map) assert.ok(hasPathToBoss(act), `seed ${seed} boss reachable`);
}
console.log('map OK: 300 seeds x 3 acts, boss always reachable, 54 rooms each');

// --- greedy bot helpers ---
function botTurn(run, rng) {
  const c = run.combat;
  let guard = 0;
  while (!c.over && guard++ < 30) {
    // score playable cards: damage & chain-extending hues first, block when threatened
    const incoming = c.foes.filter((f) => f.hp > 0).reduce((s, f) => s + (f.intent?.dmg || 0) * (f.intent?.hits || 1), 0);
    let best = -1, bestScore = -1;
    c.hand.forEach((entry, i) => {
      const card = resolveCard(entry);
      if (card.kind === 'curse' || card.cost > c.energy) return;
      let s = card.value;
      if (card.kind === 'block' || card.kind === 'blockdraw' || card.kind === 'retain')
        s = incoming > c.block ? card.value * 1.6 : card.value * 0.3;
      if (card.kind === 'draw' || card.kind === 'energy' || card.kind === 'forge') s = 9;
      if (card.kind === 'heal') s = run.hp < run.maxHp * 0.6 ? 14 : 1;
      if (!c.chain.hues.includes(card.hue) && c.chain.hues[c.chain.hues.length - 1] !== card.hue) s += 6;
      if (s > bestScore) { bestScore = s; best = i; }
    });
    if (best < 0) break;
    const target = c.foes.reduce((bi, f, i) => (f.hp > 0 && (bi < 0 || f.hp < c.foes[bi].hp) ? i : bi), -1);
    const res = playCard(run, rng, best, Math.max(0, target));
    assert.ok(res.ok, `bot play failed: ${res.why}`);
    assert.ok(c.energy >= 0 && run.hp <= run.maxHp, 'state invariants');
  }
  if (!c.over) endTurn(run, rng);
}
function botCombat(run, rng, kind) {
  startCombat(run, rng, kind);
  let turns = 0;
  while (!run.combat.over && turns++ < 80) botTurn(run, rng);
  assert.ok(run.combat.over, 'combat terminates');
  return run.combat.won;
}

// --- combat fuzz: 1200 random combats, random legal plays ---
{
  let wins = 0;
  for (let i = 0; i < 1200; i++) {
    const rng = makeRng(10000 + i);
    const run = newRun(10000 + i, HEROES[i % 3].id);
    run.act = i % 3;
    // give the fuzzer a grown deck sometimes
    if (i % 2) for (let k = 0; k < 8; k++) run.deck.push({ id: CARDS[rng.int(0, 215)].id, up: rng.chance(0.3) });
    startCombat(run, rng, ['battle', 'elite', 'boss'][i % 3]);
    let turns = 0;
    while (!run.combat.over && turns++ < 100) {
      const c = run.combat;
      const playable = c.hand.map((e, idx) => [resolveCard(e), idx])
        .filter(([card]) => card.kind !== 'curse' && card.cost <= c.energy);
      if (playable.length && rng.chance(0.85)) {
        const [, idx] = rng.pick(playable);
        playCard(run, rng, idx, rng.int(0, c.foes.length - 1));
        assert.ok(c.energy >= 0, 'energy never negative');
        assert.ok(c.hand.length <= 10, 'hand cap');
      } else endTurn(run, rng);
    }
    assert.ok(run.combat.over, `fuzz combat ${i} terminates`);
    if (run.combat.won) wins++;
  }
  console.log(`combat fuzz OK: 1200 combats, random-play win rate ${(wins / 12).toFixed(1)}%`);
}

// --- full-run simulation: greedy bot, 240 runs through real map/shop/event flow ---
{
  let wins = 0, deaths = 0, bossKills = 0;
  const RUNS = 240;
  for (let i = 0; i < RUNS; i++) {
    const seed = 50000 + i * 7;
    const rng = makeRng(seed);
    const run = newRun(seed, HEROES[i % 3].id);
    let steps = 0, finished = false;
    while (!finished && steps++ < 200) {
      const nodes = run.map[run.act];
      const reachable = run.nodeId
        ? nodes.find((n) => n.id === run.nodeId).next.map((id) => nodes.find((n) => n.id === id))
        : nodes.filter((n) => n.row === 0);
      assert.ok(reachable.length, 'always a next room');
      const node = rng.pick(reachable);
      run.nodeId = node.id; node.done = true;
      if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
        const won = botCombat(run, rng, node.type);
        if (!won) { deaths++; finished = true; break; }
        if (node.type === 'boss') {
          bossKills++;
          makeReward(run, rng, 'boss'); takeRewardCard(run, run.reward.cards[0]);
          if (run.act >= 2) { wins++; finished = true; break; }
          run.act++; run.nodeId = null;
          run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.25));
        } else {
          makeReward(run, rng, node.type);
          takeRewardCard(run, run.reward.cards[0]);
        }
      } else if (node.type === 'shop') {
        makeShop(run, rng);
        buyCard(run, 0); buyRelic(run, 0);
      } else if (node.type === 'rest') {
        if (run.hp < run.maxHp * 0.55) run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
        else { const c = run.deck.find((d) => !d.up && d.id !== 'curse'); if (c) c.up = true; }
      } else if (node.type === 'event') {
        const ev = rng.pick(EVENTS);
        const res = applyEvent(run, rng, ev.options[0]);
        if (res.fight) { if (!botCombat(run, rng, 'elite')) { deaths++; finished = true; } }
      }
      if (!finished) assert.ok(run.hp > 0 && run.gold >= 0, 'run invariants');
    }
    assert.ok(finished, `run ${i} reaches an ending`);
  }
  const rate = (wins / RUNS * 100).toFixed(1);
  console.log(`full-run sim OK: ${RUNS} runs, bot wins ${wins} (${rate}%), deaths ${deaths}, boss kills ${bossKills}`);
  assert.ok(wins > 0, 'game is winnable by the greedy bot');
  assert.ok(wins < RUNS, 'game is not trivially always won');
}
console.log('ALL TESTS PASSED');
