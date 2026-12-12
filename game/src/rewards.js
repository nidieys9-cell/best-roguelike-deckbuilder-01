// Post-combat rewards and event resolution: gold, card choice, relics.
import { randomCard, inst } from './data-cards.js';
import { RELICS, relicById, relicSum } from './data-relics.js';
import { addLog } from './state.js';

export function unownedRelic(run, rng, maxTier = 5) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id) && r.tier <= maxTier);
  return pool.length ? rng.pick(pool) : null;
}
export function grantRelic(run, relic) {
  if (!relic) return;
  run.relics.push(relic.id);
  if (relic.effect === 'maxHp') { run.maxHp += relic.value; run.hp += relic.value; }
  addLog(run, `Gained lens: ${relic.name}`);
}
export function makeReward(run, rng, kind) {
  const gold = (kind === 'boss' ? 90 : kind === 'elite' ? 55 : 26) + rng.int(0, 18) + relicSum(run, 'goldBonus');
  run.gold += gold;
  run.hp = Math.min(run.maxHp, run.hp + relicSum(run, 'healAfter'));
  const bias = kind === 'boss' ? 0.25 : kind === 'elite' ? 0.12 : 0;
  const cards = [randomCard(rng, bias), randomCard(rng, bias), randomCard(rng, bias)];
  const relic = kind === 'battle' && !rng.chance(0.25) ? null : unownedRelic(run, rng, kind === 'boss' ? 5 : 3);
  run.reward = { gold, cards: cards.map((c) => c.id), relicId: relic?.id || null, kind, picked: false };
  run.score += kind === 'boss' ? 300 : kind === 'elite' ? 120 : 50;
  return run.reward;
}
export function takeRewardCard(run, cardId) {
  if (!run.reward || run.reward.picked) return false;
  if (cardId) run.deck.push(inst(cardId));
  if (run.reward.relicId) grantRelic(run, relicById(run.reward.relicId));
  run.reward.picked = true;
  return true;
}

// Event option effects mutate the run; returns a human-readable result line.
export function applyEvent(run, rng, option) {
  const e = option.effect || {};
  const notes = [];
  if (e.gold) {
    if (e.gold < 0 && run.gold < -e.gold) return { ok: false, note: 'Not enough gold.' };
    run.gold += e.gold; notes.push(`${e.gold > 0 ? '+' : ''}${e.gold} gold`);
  }
  if (e.hp) { run.hp = Math.max(1, Math.min(run.maxHp, run.hp + e.hp)); notes.push(`${e.hp > 0 ? '+' : ''}${e.hp} HP`); }
  if (e.maxHp) { run.maxHp += e.maxHp; run.hp += e.maxHp; notes.push(`+${e.maxHp} Max HP`); }
  if (e.card) for (let i = 0; i < e.card; i++) { const c = randomCard(rng, 0.1); run.deck.push(inst(c.id)); notes.push(`+ ${c.name}`); }
  if (e.relic) { const r = unownedRelic(run, rng, 4); grantRelic(run, r); if (r) notes.push(`+ ${r.name}`); }
  if (e.curse) { run.deck.push(inst('curse')); notes.push('+ Dull Glass curse'); }
  if (e.upgrade) {
    const candidates = run.deck.filter((d) => !d.up && d.id !== 'curse');
    if (candidates.length) { rng.pick(candidates).up = true; notes.push('a card upgraded'); }
  }
  if (e.duplicate && run.deck.length) { run.deck.push({ ...rng.pick(run.deck) }); notes.push('a card duplicated'); }
  if (e.removeCard && run.deck.length > 5) {
    run.deck.splice(rng.int(0, run.deck.length - 1), 1); notes.push('a card removed');
  }
  if (e.gamble) {
    if (run.gold < e.gamble) return { ok: false, note: 'Not enough gold to bet.' };
    run.gold -= e.gamble;
    if (rng.chance(0.5)) { run.gold += 130; notes.push('won 130 gold!'); } else notes.push('the fountain keeps it');
  }
  if (e.gambleHp) {
    run.hp = Math.max(1, run.hp - e.gambleHp);
    if (rng.chance(0.5)) { const r = unownedRelic(run, rng, 4); grantRelic(run, r); notes.push(r ? `won ${r.name}!` : 'won nothing'); }
    else notes.push('the fountain keeps it');
  }
  if (e.fight) return { ok: true, note: 'The ghost raises its blade…', fight: e.fight };
  return { ok: true, note: notes.length ? notes.join(' · ') : 'You walk on.' };
}
