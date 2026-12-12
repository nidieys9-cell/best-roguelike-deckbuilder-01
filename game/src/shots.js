// Deterministic screenshot states (?shot=cover|map|reward|boss): real game
// state arranged richly, rendered by the normal screens — never a mockup.
import { newRun } from './state.js';
import { startCombat } from './combat.js';
import { makeReward } from './rewards.js';
import { makeShop } from './shop.js';
import { inst } from './data-cards.js';
import { makeRng } from './rng.js';

export function shotState(kind, seed) {
  const rng = makeRng(seed);
  const run = newRun(seed, 'duelist');
  run.gold = 187;
  run.relics = ['ward-2', 'burst-1', 'chain-0', 'eye-3'];
  run.deck.push(inst('nova-violet-1'), inst('shatter-red-2', true), inst('bastion-gold-1'),
    inst('flurry-cyan-1'), inst('kindle-violet-1'), inst('echo-gold-0'));
  if (kind === 'cover') {
    run.hp = 54; run.maxHp = 66;
    startCombat(run, rng, 'elite');
    const c = run.combat;
    c.hand = [inst('shatter-red-2', true), inst('aegis-gold-1'), inst('flurry-cyan-1'),
      inst('nova-violet-1'), inst('lens-cyan-0')];
    c.energy = 3; c.block = 9; c.turn = 3;
    c.chain.hues = ['red', 'gold', 'cyan']; c.chain.forge = 8;
    c.foes[0].hp = Math.round(c.foes[0].maxHp * 0.62); c.foes[0].burn = 4;
    if (c.foes[1]) c.foes[1].vuln = 2;
    return { run, screen: 'battle', message: 'Turn 3 — one Umbral card completes the spectrum: PRISM BURST!' };
  }
  if (kind === 'map') {
    run.act = 1;
    const nodes = run.map[0]; nodes.forEach((n) => { n.done = true; });
    const cur = run.map[1].find((n) => n.row === 2 && n.col === 1);
    run.map[1].filter((n) => n.row < 2).forEach((n) => { n.done = true; });
    cur.done = true; run.nodeId = cur.id;
    run.hp = 61;
    return { run, screen: 'map', message: '' };
  }
  if (kind === 'reward') {
    makeShop(run, rng);
    return { run, screen: 'shop', message: '' };
  }
  if (kind === 'boss') {
    run.act = 2; run.hp = 72; run.maxHp = 84;
    run.relics.push('heart-2', 'keeper-1');
    startCombat(run, rng, 'boss');
    const c = run.combat;
    const boss = c.foes[0];
    boss.hp = Math.round(boss.maxHp * 0.44); boss.phase = 2; boss.burn = 6; boss.vuln = 2;
    c.hand = [inst('hammer-red-1'), inst('bastion-gold-1'), inst('flurry-cyan-2'),
      inst('siphon-violet-1'), inst('surge-gold-0')];
    c.energy = 3; c.block = 12; c.turn = 7;
    c.chain.hues = ['gold', 'cyan']; c.chain.forge = 9;
    return { run, screen: 'battle', message: 'Phase 2 — the Hue Shield shifted. Sequence around it!' };
  }
  return { run, screen: 'title', message: '' };
}
