// PRISMWORKS entry: screen routing, action handling, save/continue.
import { makeRng, hashSeed } from './rng.js';
import { newRun, saveRun, loadRun, clearSave, addLog } from './state.js';
import { startCombat, playCard, endTurn } from './combat.js';
import { makeReward, takeRewardCard, applyEvent } from './rewards.js';
import { makeShop, buyCard, buyRelic, removeCardAt } from './shop.js';
import { EVENTS } from './data-events.js';
import { battleHTML } from './render-battle.js';
import { mapHTML } from './render-map.js';
import { titleHTML, rewardHTML, shopHTML, eventHTML, restHTML, endHTML, deckOverlayHTML, helpHTML } from './render-screens.js';
import { bindKeys, bindClicks } from './input.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { shotState } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = params.has('seed') ? hashSeed(params.get('seed')) : (Math.random() * 2 ** 31) | 0;
const app = document.getElementById('app');
const overlay = document.getElementById('overlay');
const toastEl = document.getElementById('toast');

let run = null;
let rng = makeRng(seed);
const ui = { screen: 'title', target: 0, message: '', eventDone: false, won: false, hasSave: !!loadRun(), muted: false };
let overlayMode = null; // 'deck' | 'help' | 'remove' | 'upgrade' | 'map'

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage); fitStage();

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 1600);
}
function render() {
  ui.muted = isMuted();
  if (ui.screen === 'title') app.innerHTML = titleHTML(ui);
  else if (ui.screen === 'map') app.innerHTML = mapHTML(run, ui);
  else if (ui.screen === 'battle') app.innerHTML = battleHTML(run, ui);
  else if (ui.screen === 'reward') app.innerHTML = rewardHTML(run, ui);
  else if (ui.screen === 'shop') app.innerHTML = shopHTML(run, ui);
  else if (ui.screen === 'event') app.innerHTML = eventHTML(run, ui);
  else if (ui.screen === 'rest') app.innerHTML = restHTML(run, ui);
  else if (ui.screen === 'end') app.innerHTML = endHTML(run, ui);
  if (overlayMode === 'help') { overlay.innerHTML = helpHTML(); overlay.classList.add('open'); }
  else if (overlayMode === 'deck' || overlayMode === 'remove' || overlayMode === 'upgrade') {
    overlay.innerHTML = deckOverlayHTML(run, overlayMode === 'deck' ? null : overlayMode);
    overlay.classList.add('open');
  } else if (overlayMode === 'map') { overlay.innerHTML = mapHTML(run, ui); overlay.classList.add('open'); }
  else overlay.classList.remove('open');
  if (run && ui.screen !== 'title' && ui.screen !== 'end' && !params.has('shot')) saveRun(run);
}

function gotoMap(message = '') {
  ui.screen = 'map'; ui.message = message; ui.eventDone = false;
  render();
}
function afterCombat() {
  const c = run.combat;
  if (!c.won) { ui.won = false; ui.screen = 'end'; clearSave(); render(); return; }
  sfx.win();
  makeReward(run, rng, c.kind);
  ui.screen = 'reward';
  render();
}
function enterNode(node) {
  run.nodeId = node.id;
  node.done = true;
  ui.message = ''; ui.eventDone = false;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, rng, node.type);
    ui.target = 0; ui.screen = 'battle';
  } else if (node.type === 'shop') { makeShop(run, rng); ui.screen = 'shop'; }
  else if (node.type === 'rest') ui.screen = 'rest';
  else if (node.type === 'event') { run.event = rng.pick(EVENTS); ui.screen = 'event'; }
  render();
}
function advanceAfterReward() {
  const node = run.map[run.act].find((n) => n.id === run.nodeId);
  if (node?.type === 'boss') {
    if (run.act >= 2) { ui.won = true; run.score += run.hp * 5 + run.gold; ui.screen = 'end'; clearSave(); render(); return; }
    run.act += 1; run.nodeId = null;
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.25));
    toast(`Act ${run.act + 1} — the light deepens`);
  }
  gotoMap();
}

function handle(action, { index = -1, id = null } = {}) {
  if (action === 'start') {
    run = newRun(seed, id); rng = makeRng(seed ^ 0x9e3779b9);
    gotoMap('Pick a glowing room to begin.');
    return;
  }
  if (action === 'continue') {
    run = loadRun(); rng = makeRng(run.seed ^ run.score);
    ui.screen = run.combat && !run.combat.over ? 'battle' : 'map';
    render(); return;
  }
  if (action === 'again') { ui.screen = 'title'; ui.hasSave = false; render(); return; }
  if (action === 'help') { overlayMode = 'help'; render(); return; }
  if (action === 'mute') { toggleMute(); render(); return; }
  if (action === 'close-overlay') { overlayMode = null; render(); return; }
  if (!run) return;
  switch (action) {
    case 'deck': overlayMode = 'deck'; break;
    case 'map-view': if (ui.screen !== 'map') overlayMode = 'map'; break;
    case 'enter-node': {
      const node = run.map[run.act].find((n) => n.id === id);
      if (node) enterNode(node);
      return;
    }
    case 'target': ui.target = index; break;
    case 'play-card': {
      if (ui.screen !== 'battle' || overlayMode) return;
      const res = playCard(run, rng, index, ui.target);
      if (!res.ok) { toast(res.why); return; }
      const fx = run.combat.fx;
      if (fx.some((f) => f.type === 'burst')) { sfx.burst(); toast('🌈 PRISM BURST!'); }
      else if (fx.some((f) => f.type === 'dmg')) sfx.hit();
      else sfx.play();
      ui.message = fx.map((f) => f.type === 'burst' ? `PRISM BURST: ${f.amount} to all foes, +8 Block, draw 1!`
        : f.type === 'break' ? `Chain broke — +${f.amount} Block`
        : f.type === 'phase' ? `${f.target} enters phase 2!` : '').filter(Boolean).join(' ');
      if (run.combat.over) { render(); setTimeout(afterCombat, 650); return; }
      break;
    }
    case 'end-turn': {
      if (ui.screen !== 'battle' || overlayMode) return;
      endTurn(run, rng);
      sfx.turn();
      const hurt = run.combat.fx.filter((f) => f.type === 'hurt').reduce((s, f) => s + f.amount, 0);
      if (hurt) sfx.hurt();
      ui.message = hurt ? `Foes struck for ${hurt} through your Block.` : 'Your Block held. New turn.';
      if (run.combat.over) { render(); setTimeout(afterCombat, 650); return; }
      break;
    }
    case 'reward-card': takeRewardCard(run, id); sfx.coin(); advanceAfterReward(); return;
    case 'reward-skip': takeRewardCard(run, null); advanceAfterReward(); return;
    case 'buy-card': if (buyCard(run, index)) sfx.coin(); else toast('Cannot buy that'); break;
    case 'buy-relic': if (buyRelic(run, index)) sfx.coin(); else toast('Cannot buy that'); break;
    case 'shop-remove': overlayMode = 'remove'; break;
    case 'pick-deck-card': {
      if (overlayMode === 'remove') {
        if (removeCardAt(run, index)) toast('Card removed'); else toast('Cannot remove');
      } else if (overlayMode === 'upgrade') {
        const entry = run.deck[index];
        if (entry && !entry.up && entry.id !== 'curse') { entry.up = true; ui.eventDone = true; ui.message = 'Card upgraded!'; }
        else { toast('Already upgraded'); return; }
      }
      overlayMode = null; break;
    }
    case 'event-option': {
      const res = applyEvent(run, rng, run.event.options[index]);
      if (!res.ok) { toast(res.note); return; }
      ui.message = res.note; ui.eventDone = true;
      if (res.fight) {
        startCombat(run, rng, res.fight);
        ui.target = 0; ui.screen = 'battle'; ui.eventDone = false;
      }
      break;
    }
    case 'rest-heal':
      run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
      ui.eventDone = true; ui.message = 'You feel refracted and whole.'; break;
    case 'rest-upgrade': overlayMode = 'upgrade'; break;
    case 'leave': gotoMap(); return;
    default: return;
  }
  render();
}
bindClicks(document.getElementById('stage'), handle);
bindKeys(handle);

// Screenshot states for the dossier cover + gallery.
if (params.has('shot')) {
  const shot = shotState(params.get('shot'), seed);
  run = shot.run; ui.screen = shot.screen; ui.message = shot.message;
}
render();
