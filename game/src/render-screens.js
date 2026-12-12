// Title / hero select, reward, shop, event, rest, deck viewer, help, end screens.
import { HEROES } from './heroes.js';
import { heroArt, cardHTML } from './cards-ui.js';
import { inst } from './data-cards.js';
import { relicById } from './data-relics.js';
import { topBar } from './render-battle.js';

export function titleHTML(ui) {
  const heroes = HEROES.map((h) => `<div class="hero-card">
      ${heroArt(h, 120)}
      <h3>${h.name}</h3>
      <p>♥ ${h.hp} HP · ${h.passive}</p>
      <button class="btn primary" data-action="start" data-id="${h.id}">Play as ${h.name.split(',')[0]}</button>
    </div>`).join('');
  return `<div class="title-screen">
    <h1 class="rainbow">PRISMWORKS</h1>
    <div class="tag">Split light. Forge the spectrum. Shatter the Dull God.</div>
    <div class="counts">216 cards · 432 forms · 72 relic lenses · 60 foes · 9 bosses · 48 events · 54 rooms · 3 heroes</div>
    <div class="hero-row">${heroes}</div>
    <div class="title-actions">
      ${ui.hasSave ? '<button class="btn" data-action="continue">Continue saved run</button>' : ''}
      <button class="btn" data-action="help">How to play</button>
    </div>
    <p style="color:#9aa0e8;margin-top:14px">Every card has a hue. Chain different hues to forge a Prism Burst — repeat a hue and the chain breaks.
    Enemies declare their intent before you act: plan around both.</p>
  </div>`;
}

export function rewardHTML(run, ui) {
  const r = run.reward;
  const cards = r.cards.map((id) => `<div class="choice" data-action="reward-card" data-id="${id}">${cardHTML(inst(id), { small: true })}</div>`).join('');
  const relic = r.relicId ? relicById(r.relicId) : null;
  return `${topBar(run, ui.muted)}<div class="panel">
    <h2 class="rainbow">VICTORY</h2>
    <p>+${r.gold} gold${relic ? ` · relic lens: <b>${relic.name}</b> (${relic.text})` : ''} — choose a card to add to your deck:</p>
    <div class="choice-row">${cards}</div>
    <button class="btn" data-action="reward-skip">Skip card${relic ? ' (keep lens)' : ''}</button>
  </div>`;
}

export function shopHTML(run, ui) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => `<div class="choice" ${item.sold ? '' : `data-action="buy-card" data-index="${i}"`} style="${item.sold ? 'opacity:.35' : ''}">
      ${cardHTML(inst(item.cardId), { small: true })}
      <div class="price">${item.sold ? 'SOLD' : `◈ ${item.price}`}</div></div>`).join('');
  const relics = s.relics.map((item, i) => {
    const r = relicById(item.relicId);
    return `<div class="choice relic-offer" ${item.sold ? '' : `data-action="buy-relic" data-index="${i}"`} style="${item.sold ? 'opacity:.35' : ''}">
      <div class="orb">◆</div><b>${r.name}</b><p style="font-size:15px">${r.text}</p>
      <div class="price">${item.sold ? 'SOLD' : `◈ ${item.price}`}</div></div>`;
  }).join('');
  return `${topBar(run, ui.muted)}<div class="panel" style="margin-top:14px;padding:16px 24px">
    <h2>◈ Lens Shop <span style="font-size:20px;color:#ffd97a">— you have ◈ ${run.gold}</span></h2>
    <div class="choice-row" style="margin:12px 0 4px">${cards}</div>
    <div class="choice-row" style="margin:8px 0 4px">${relics}
      <div class="choice relic-offer" ${s.removed ? '' : 'data-action="shop-remove"'} style="${s.removed ? 'opacity:.35' : ''}">
        <div class="orb">✂</div><b>Card Removal</b><p style="font-size:15px">Remove one card from your deck.</p>
        <div class="price">${s.removed ? 'USED' : `◈ ${s.removePrice}`}</div></div>
    </div>
    <button class="btn primary" data-action="leave">Leave shop ▸</button>
  </div>`;
}

export function eventHTML(run, ui) {
  const ev = run.event;
  const options = ev.options.map((o, i) =>
    `<button class="btn" data-action="event-option" data-index="${i}">${o.label}</button>`).join('');
  return `${topBar(run, ui.muted)}<div class="panel">
    <h2 class="rainbow">${ev.title}</h2>
    <p>${ev.body}</p>
    ${ui.message ? `<p style="color:#ffe3a1;font-weight:800;margin-top:12px">${ui.message}</p>` : ''}
    <div class="event-options">${ui.eventDone
      ? '<button class="btn primary" data-action="leave">Continue ▸</button>' : options}</div>
  </div>`;
}

export function restHTML(run, ui) {
  return `${topBar(run, ui.muted)}<div class="panel">
    <h2 class="rainbow">✚ Prism Rest</h2>
    <p>Light pools here. Mend your facets, or sharpen one card.</p>
    ${ui.message ? `<p style="color:#ffe3a1;font-weight:800;margin-top:12px">${ui.message}</p>` : ''}
    <div class="choice-row">
      <button class="btn primary" data-action="rest-heal" ${ui.eventDone ? 'disabled' : ''}>Rest: heal ${Math.round(run.maxHp * 0.3)} HP</button>
      <button class="btn" data-action="rest-upgrade" ${ui.eventDone ? 'disabled' : ''}>Forge: upgrade a card</button>
      <button class="btn" data-action="leave">Leave ▸</button>
    </div>
  </div>`;
}

export function endHTML(run, ui) {
  const won = ui.won;
  return `<div class="panel" style="margin-top:90px">
    <h2 class="rainbow" style="font-size:56px">${won ? 'THE SPECTRUM IS WHOLE' : 'SHATTERED'}</h2>
    <p>${won ? 'The Dull God cracks into a thousand colors. The Prismworks sing again.'
             : 'Your light scatters across the floor of the works. The spectrum remembers you.'}</p>
    <div class="score-big rainbow">${run.score}</div>
    <p>Score · ${run.kills} foes shattered · ${run.turns} turns · Act ${run.act + 1} · seed ${run.seed}</p>
    <div class="choice-row"><button class="btn primary" data-action="again">New run</button></div>
  </div>`;
}

export function deckOverlayHTML(run, picking) {
  const cards = run.deck.map((entry, i) =>
    `<div ${picking ? `data-action="pick-deck-card" data-index="${i}" style="cursor:pointer"` : ''}>${cardHTML(entry, { small: true })}</div>`).join('');
  return `<div class="panel" style="margin-top:18px">
    <h2>Your deck (${run.deck.length})${picking === 'remove' ? ' — click a card to remove it' : picking === 'upgrade' ? ' — click a card to upgrade it' : ''}</h2>
    <div class="deck-grid">${cards}</div>
    <button class="btn" data-action="close-overlay">Close (Esc)</button></div>`;
}

export function helpHTML() {
  return `<div class="panel" style="margin-top:40px">
    <h2 class="rainbow">How to play</h2>
    <div class="help-list">
      <p>🎯 <b>Goal:</b> climb 3 acts (54 rooms), beat each act's boss, shatter the final prism.</p>
      <p>🌈 <b>Spectrum Chain:</b> every card has a hue (Ember/Solar/Tidal/Umbral). Playing a <i>new</i> hue extends the chain and gains Forge; all 4 hues — or 12 Forge — fires a <b>Prism Burst</b> (damage to all foes + Block + draw). Repeating a hue breaks the chain but grants +3 Block.</p>
      <p>👁 <b>Intents:</b> foes declare exactly what they will do (⚔ damage, 🛡 block, ▲ buff, ✦ curse…). Block the big hits, kill the buffers first.</p>
      <p>🂠 <b>Cards:</b> 216 cards in 432 forms. After each fight pick 1 of 3; shops sell cards, 72 relic lenses and card removal; rest sites heal or upgrade.</p>
      <p>⌨ <b>Keys:</b> 1–9 play card · E end turn · M map · D deck · Esc close · click a foe to target it.</p>
    </div>
    <button class="btn primary" data-action="close-overlay">Got it</button></div>`;
}
