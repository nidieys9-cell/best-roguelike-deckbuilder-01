// Battle screen: foes with declared intents, spectrum chain bar, hand of cards.
import { cardHTML, foeArt, heroArt } from './cards-ui.js';
import { resolveCard, hueById, HUES } from './data-cards.js';
import { heroById } from './heroes.js';
import { FORGE_MAX, chainLabel } from './spectrum.js';
import { relicById } from './data-relics.js';

export function topBar(run, muted) {
  const hero = heroById(run.heroId);
  const relics = run.relics.slice(-8).map((id) => {
    const r = relicById(id);
    return `<div class="relic-chip" title="${r.name}: ${r.text}">◆</div>`;
  }).join('');
  return `<div class="topbar">
    <span class="logo rainbow">PRISMWORKS</span>
    <span class="pill">${hero.name.split(',')[0]} · Act ${run.act + 1}/3</span>
    <span class="pill hp">♥ ${run.hp}/${run.maxHp}</span>
    <span class="pill gold">◈ ${run.gold} gold</span>
    <span class="pill">🂠 Deck ${run.deck.length}</span>
    <div class="relic-row">${relics}</div>
    <span class="spacer"></span>
    <button class="icon-btn" data-action="deck">Deck (D)</button>
    <button class="icon-btn" data-action="map-view">Map (M)</button>
    <button class="icon-btn" data-action="help">? Help</button>
    <button class="icon-btn" data-action="mute">${muted ? '🔇' : '🔊'}</button>
  </div>`;
}

function statusSpans(e) {
  const parts = [];
  if (e.block) parts.push(`<span style="color:#a8f0f7">🛡 ${e.block}</span>`);
  if (e.vuln) parts.push(`<span style="color:#ffb3ab">Vuln ${e.vuln}</span>`);
  if (e.weak) parts.push(`<span style="color:#c9ccff">Weak ${e.weak}</span>`);
  if (e.burn) parts.push(`<span style="color:#ffc53d">🔥 Burn ${e.burn}</span>`);
  if (e.str) parts.push(`<span style="color:#ff8f86">▲ Str +${e.str}</span>`);
  return parts.join(' ');
}

export function battleHTML(run, ui) {
  const c = run.combat;
  const hero = heroById(run.heroId);
  const burst = c.fx.some((f) => f.type === 'burst');
  const foes = c.foes.map((foe, i) => {
    const it = foe.intent;
    const safe = it && !it.dmg;
    const shield = foe.isBoss && foe.shieldHue
      ? `<div class="shield-hue" style="color:${hueById(foe.shieldHue).color}">Hue Shield: ${hueById(foe.shieldHue).name} hits full · Phase ${foe.phase}</div>` : '';
    const floats = c.fx.filter((f) => f.target === foe.name && f.amount)
      .map((f) => `<div class="float-num">-${f.amount}</div>`).join('');
    return `<div class="combatant foe ${foe.hp <= 0 ? 'dead' : ''} ${ui.target === i ? 'targeted' : ''}"
        data-action="target" data-index="${i}">
      ${foe.hp > 0 && it ? `<div class="intent ${safe ? 'safe' : ''}" title="Intent: what it does after your turn">${it.label}</div>` : '<div class="intent safe">✕</div>'}
      ${foeArt(foe, foe.isBoss ? 205 : 148)}
      ${floats}
      <div class="name">${foe.name}</div>
      ${foe.mechanic ? `<div class="sub">${foe.mechanic}</div>` : ''}
      ${shield}
      <div class="hpbar"><div class="fill" style="width:${Math.max(0, foe.hp / foe.maxHp * 100)}%"></div>
        <div class="num">♥ ${Math.max(0, foe.hp)}/${foe.maxHp}</div></div>
      <div class="status-row">${statusSpans(foe)}</div>
    </div>`;
  }).join('');
  const pips = HUES.map((h) => {
    const lit = c.chain.hues.includes(h.id);
    return `<div class="pip" title="${h.name}" style="${lit ? `background:${h.color};border-color:${h.color};box-shadow:0 0 12px ${h.color}` : ''}"></div>`;
  }).join('');
  const hand = c.hand.map((entry, i) => {
    const card = resolveCard(entry);
    return cardHTML(entry, { index: i, playable: card.cost <= c.energy && card.kind !== 'curse' });
  }).join('');
  return `${topBar(run, ui.muted)}
  <div class="battle">
    ${burst ? '<div class="burst-flash"></div>' : ''}
    <div class="arena">
      <div class="combatant">
        ${heroArt(hero, 158)}
        <div class="name">${hero.name}</div>
        <div class="hpbar"><div class="fill" style="width:${run.hp / run.maxHp * 100}%"></div>
          <div class="num">♥ ${run.hp}/${run.maxHp}</div></div>
        <div class="status-row">${statusSpans({ block: c.block, weak: c.weak, vuln: c.vuln }) || '<span style="color:#9aa0e8">no Block</span>'}</div>
      </div>
      <div class="foes">${foes}</div>
    </div>
    <div class="chainbar">
      <span>SPECTRUM CHAIN</span>
      <div class="chain-pips">${pips}</div>
      <span style="color:#c9ccff;font-size:14px">${chainLabel(c.chain)}</span>
      <div class="forge-meter"><div class="forge-fill" style="width:${Math.min(100, c.chain.forge / FORGE_MAX * 100)}%"></div></div>
      <span>⚒ Forge ${c.chain.forge}/${FORGE_MAX}</span>
      <span style="color:#9aa0e8;font-size:14px">4 hues = PRISM BURST · repeat hue = +3 Block, chain breaks</span>
    </div>
    <div class="logline">${ui.message || `Turn ${c.turn} — read the intents, then sequence your hues.`}</div>
    <div class="handzone">
      <div class="pile"><div class="box">🂠</div>Draw<br>${c.drawPile.length}</div>
      <div class="energy-orb"><div><div class="big">${c.energy}/${c.maxEnergy}</div><div class="lbl">ENERGY</div></div></div>
      <div class="hand">${hand || '<div style="color:#9aa0e8;font-size:18px;padding-bottom:80px">Hand empty — end the turn.</div>'}</div>
      <div class="pile"><div class="box">♻</div>Discard<br>${c.discard.length}</div>
      <button class="btn primary endturn" data-action="end-turn">END<br>TURN ▸</button>
    </div>
  </div>`;
}
