// Combat engine: pure state transitions (no DOM), so tests can fuzz it.
// Intents are declared before the player acts; every card kind resolves here.
import { FOES, BOSSES, foeById, bossById } from './data-foes.js';
import { resolveCard, inst, HUES } from './data-cards.js';
import { relicSum } from './data-relics.js';
import { heroById } from './heroes.js';
import { newChain, playHue, addForge, consumeBurst, FORGE_MAX } from './spectrum.js';

export function spawnFoe(def, rng, isBoss = false) {
  return {
    defId: def.id, name: def.name, shape: def.shape, hue: def.hue || HUES[[...def.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 4].id,
    hp: def.hp, maxHp: def.hp, block: 0, dmg: def.dmg, pattern: def.pattern,
    step: rng.int(0, def.pattern.length - 1), intent: null,
    vuln: 0, weak: 0, burn: 0, str: 0, isBoss, mechanic: def.mechanic || '',
    shieldHue: isBoss ? rng.pick(HUES).id : null, phase: 1, charged: false,
  };
}
export function pickEncounter(run, rng, kind) {
  const act = run.act;
  if (kind === 'boss') return [spawnFoe(rng.pick(BOSSES.filter((b) => b.act === act)), rng, true)];
  const pool = FOES.filter((f) => f.act === act);
  const count = kind === 'elite' ? rng.int(2, 3) : rng.int(2, 3);
  const foes = Array.from({ length: count }, () => spawnFoe(rng.pick(pool), rng));
  if (kind === 'elite') foes.forEach((f) => { f.hp = f.maxHp = Math.round(f.hp * 1.35); f.dmg += 2; });
  return foes;
}

export function startCombat(run, rng, kind) {
  const hero = heroById(run.heroId);
  const c = {
    kind, turn: 1, energy: 3, maxEnergy: 3,
    drawPile: rng.shuffle(run.deck), hand: [], discard: [], exhaustPile: [],
    block: (hero.startBlock || 0) + relicSum(run, 'startBlock'),
    keptBlock: 0, weak: 0, vuln: 0, chain: newChain(),
    foes: pickEncounter(run, rng, kind), over: false, won: false, fx: [],
    firstCardPlayed: false,
  };
  c.chain.forge = relicSum(run, 'startForge');
  run.combat = c;
  drawCards(run, rng, (hero.drawPerTurn || 5) + relicSum(run, 'startDraw'));
  c.energy += relicSum(run, 'startEnergy');
  declareIntents(run, rng);
  return c;
}

export function drawCards(run, rng, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = rng.shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

export function intentFor(foe) {
  const kind = foe.pattern[foe.step % foe.pattern.length];
  const base = foe.dmg + foe.str;
  const weakMult = foe.weak > 0 ? 0.75 : 1;
  const hit = Math.max(1, Math.floor(base * weakMult));
  switch (kind) {
    case 'attack': return { kind, label: `⚔ ${hit}`, dmg: hit, hits: 1 };
    case 'heavy': return { kind, label: `⚔ ${Math.floor(hit * 1.7)}`, dmg: Math.floor(hit * 1.7), hits: 1 };
    case 'multi': return { kind, label: `⚔ ${Math.max(1, Math.floor(hit * 0.55))}×3`, dmg: Math.max(1, Math.floor(hit * 0.55)), hits: 3 };
    case 'burnhit': return { kind, label: `⚔ ${hit} +Burn`, dmg: hit, hits: 1, burn: 2 };
    case 'drain': return { kind, label: `⚔ ${hit} drain`, dmg: hit, hits: 1, drain: true };
    case 'block': return { kind, label: `🛡 ${8 + foe.dmg}`, block: 8 + foe.dmg };
    case 'buff': return { kind, label: '▲ +2 Str', buff: 2 };
    case 'buffall': return { kind, label: '▲ All +1 Str', buffAll: 1 };
    case 'weak': return { kind, label: '▼ Weak 2', debuff: 'weak', amount: 2 };
    case 'vuln': return { kind, label: '▼ Vuln 2', debuff: 'vuln', amount: 2 };
    case 'curse': return { kind, label: '✦ Curse', curse: 1 };
    case 'summon': return { kind, label: '✚ Summon', summon: 1 };
    case 'charge': return { kind, label: '◎ Charging…', charge: true };
    case 'beam': return { kind, label: `☀ BEAM ${hit * 2}`, dmg: hit * 2, hits: 1 };
    case 'stealforge': return { kind, label: '◆ Steal Forge', stealForge: true };
    case 'absorb': return { kind, label: '◆ Absorb Chain', absorb: true };
    default: return { kind: 'attack', label: `⚔ ${hit}`, dmg: hit, hits: 1 };
  }
}
export function declareIntents(run) {
  for (const foe of run.combat.foes) if (foe.hp > 0) foe.intent = intentFor(foe);
}

function damageFoe(run, foe, amount, hue) {
  let dmg = amount;
  if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (foe.isBoss && foe.shieldHue && hue && hue !== foe.shieldHue && hue !== 'none')
    dmg = Math.ceil(dmg / 2);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp -= dealt;
  run.combat.fx.push({ type: 'dmg', target: foe.name, amount: dealt, blocked });
  if (foe.isBoss && foe.phase === 1 && foe.hp > 0 && foe.hp < foe.maxHp / 2) {
    foe.phase = 2; foe.str += 3; foe.shieldHue = HUES[(HUES.findIndex((h) => h.id === foe.shieldHue) + 1) % 4].id;
    run.combat.fx.push({ type: 'phase', target: foe.name, amount: 2 });
  }
  if (foe.hp <= 0 && !foe.counted) { foe.counted = true; run.kills += 1; run.score += foe.isBoss ? 500 : 40; }
  return dealt;
}
function damagePlayer(run, amount) {
  let dmg = amount;
  if (run.combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(run.combat.block, dmg);
  run.combat.block -= blocked;
  run.hp -= (dmg - blocked);
  run.combat.fx.push({ type: 'hurt', amount: dmg - blocked, blocked });
  return dmg - blocked;
}

function fireBurst(run, rng) {
  const c = run.combat;
  consumeBurst(c.chain);
  const dmg = 10 + relicSum(run, 'burstDmg') + run.act * 3;
  for (const foe of c.foes) if (foe.hp > 0) damageFoe(run, foe, dmg, 'none');
  c.block += 8;
  drawCards(run, rng, 1);
  c.fx.push({ type: 'burst', amount: dmg });
}

export function playCard(run, rng, handIndex, targetIndex = 0) {
  const c = run.combat;
  if (!c || c.over) return { ok: false, why: 'no combat' };
  const entry = c.hand[handIndex];
  if (!entry) return { ok: false, why: 'no card' };
  const card = resolveCard(entry);
  if (card.kind === 'curse') return { ok: false, why: 'curse is unplayable' };
  if (card.cost > c.energy) return { ok: false, why: 'not enough energy' };
  const alive = c.foes.filter((f) => f.hp > 0);
  let target = c.foes[targetIndex]?.hp > 0 ? c.foes[targetIndex] : alive[0];
  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  c.fx = [];
  const hero = heroById(run.heroId);
  if (!c.firstCardPlayed && hero.firstForge) c.chain.forge += hero.firstForge;
  c.firstCardPlayed = true;

  const hueDmg = card.hue === 'red' ? 1 : 0;
  const hitFoe = (foe, n) => {
    damageFoe(run, foe, n + hueDmg, card.hue);
    if (card.hue === 'violet' && foe.hp > 0) foe.burn += 1;
  };
  const v = card.value;
  switch (card.kind) {
    case 'damage': if (target) hitFoe(target, v); break;
    case 'hits': for (let i = 0; i < card.hits && target?.hp > 0; i++) hitFoe(target, v); break;
    case 'aoe': for (const f of alive) hitFoe(f, v); break;
    case 'block': c.block += v + (card.hue === 'gold' ? 3 : 0); break;
    case 'blockdraw': c.block += v + (card.hue === 'gold' ? 3 : 0); drawCards(run, rng, 1); break;
    case 'retain': c.block += v; c.keptBlock += v; break;
    case 'draw': drawCards(run, rng, v); break;
    case 'energy': c.energy += v; break;
    case 'vuln': if (target) { target.vuln += v; if (card.hue === 'red') hitFoe(target, 2); } break;
    case 'weak': if (target) target.weak += v; break;
    case 'burn': if (target) target.burn += v; break;
    case 'heal': run.hp = Math.min(run.maxHp, run.hp + v); break;
    case 'forge': c.chain.forge += v; break;
    case 'copy': for (let i = 0; i < v && c.hand.length; i++) c.hand.push({ ...rng.pick(c.hand) }); break;
    case 'discard':
      if (c.hand.length) { c.discard.push(c.hand.splice(rng.int(0, c.hand.length - 1), 1)[0]); }
      c.chain.forge += v; drawCards(run, rng, 1); break;
    case 'exhaustblast': if (target) hitFoe(target, v); break;
    case 'drain': if (target) { const d = hitFoe(target, v) || v; run.hp = Math.min(run.maxHp, run.hp + Math.ceil(v / 2)); } break;
  }
  if (card.hue === 'cyan') c.chain.forge += 1;
  (card.exhaust ? c.exhaustPile : c.discard).push(entry);
  // Spectrum Chain resolves after the card itself.
  const events = playHue(c.chain, card.hue, relicSum(run, 'chainForge'));
  for (const ev of events) {
    if (ev.type === 'break') { c.block += ev.block; c.fx.push({ type: 'break', amount: ev.block }); }
    if (ev.type === 'forge') c.fx.push({ type: 'forge', amount: ev.amount });
    if (ev.type === 'burst') fireBurst(run, rng);
  }
  if (c.chain.forge >= FORGE_MAX) fireBurst(run, rng);
  checkEnd(run);
  return { ok: true, card };
}

export function checkEnd(run) {
  const c = run.combat;
  if (!c || c.over) return;
  if (run.hp <= 0) { run.hp = 0; c.over = true; c.won = false; }
  else if (c.foes.every((f) => f.hp <= 0)) { c.over = true; c.won = true; }
}

export function endTurn(run, rng) {
  const c = run.combat;
  if (!c || c.over) return;
  c.fx = [];
  c.discard.push(...c.hand);
  c.hand = [];
  // foes act on declared intents
  for (const foe of c.foes) {
    if (foe.hp <= 0) continue;
    if (foe.burn > 0) { foe.hp -= foe.burn; c.fx.push({ type: 'burn', target: foe.name, amount: foe.burn }); foe.burn = Math.max(0, foe.burn - 1); if (foe.hp <= 0) { if (!foe.counted) { foe.counted = true; run.kills++; run.score += foe.isBoss ? 500 : 40; } continue; } }
    const it = foe.intent || intentFor(foe);
    if (it.dmg) {
      for (let i = 0; i < (it.hits || 1); i++) {
        damagePlayer(run, it.dmg);
        const thorns = relicSum(run, 'thorns');
        if (thorns) foe.hp -= thorns;
      }
      if (it.drain) foe.hp = Math.min(foe.maxHp, foe.hp + it.dmg);
      if (it.burn) c.fx.push({ type: 'burnhit', amount: it.burn });
    }
    if (it.block) foe.block += it.block;
    if (it.buff) foe.str += it.buff;
    if (it.buffAll) c.foes.forEach((f) => { if (f.hp > 0) f.str += it.buffAll; });
    if (it.debuff === 'weak') c.weak += it.amount;
    if (it.debuff === 'vuln') c.vuln += it.amount;
    if (it.curse) c.discard.push(inst('curse'));
    if (it.summon && c.foes.filter((f) => f.hp > 0).length < 4) {
      const pool = FOES.filter((f) => f.act === run.act).sort((a, b) => a.hp - b.hp).slice(0, 6);
      c.foes.push(spawnFoe(rng.pick(pool), rng));
    }
    if (it.stealForge) c.chain.forge = Math.floor(c.chain.forge / 2);
    if (it.absorb) { foe.hp = Math.min(foe.maxHp, foe.hp + c.chain.hues.length * 4); c.chain.hues = []; }
    foe.step += 1;
    if (foe.vuln > 0) foe.vuln -= 1;
    if (foe.weak > 0) foe.weak -= 1;
    checkEnd(run);
    if (c.over) return;
  }
  // enrage: long fights escalate so combat always terminates
  if (c.turn >= 18) for (const f of c.foes) if (f.hp > 0) f.str += 2;
  // new player turn
  run.turns += 1;
  c.turn += 1;
  c.energy = c.maxEnergy;
  const keep = Math.min(c.block, c.keptBlock + relicSum(run, 'keepBlock'));
  c.block = keep; c.keptBlock = 0;
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;
  c.firstCardPlayed = false;
  drawCards(run, rng, heroById(run.heroId).drawPerTurn || 5);
  declareIntents(run);
  checkEnd(run);
}
export { FORGE_MAX };
