// Map screen: all 3 acts side by side (54 rooms), branching paths to each boss.
import { NODE_ICON, NODE_LABEL, reachableFrom, ROW_SIZES } from './mapgen.js';
import { topBar } from './render-battle.js';

const ACT_NAMES = ['ACT I · THE SHALLOWS', 'ACT II · SOLAR DEPTHS', 'ACT III · THE DULL DARK'];
// node centre as % of the act panel: rows bottom->top, cols spread evenly
const pos = (n) => ({
  x: (n.col + 1) / (ROW_SIZES[n.row] + 1) * 100,
  y: 94 - n.row * (88 / (ROW_SIZES.length - 1)),
});
export function mapHTML(run, ui) {
  const acts = run.map.map((nodes, act) => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const reachable = act === run.act ? reachableFrom(nodes, run.nodeId) : [];
    const lines = nodes.flatMap((n) => n.next.map((id) => {
      const a = pos(n), b = pos(byId.get(id));
      const hot = reachable.includes(id) && run.nodeId === n.id;
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${hot ? '#2fd8e8' : n.done && byId.get(id).done ? '#2fd88a' : '#44449c'}"
        stroke-width="${hot ? 1.1 : 0.7}" stroke-dasharray="2 1.4" opacity="0.85"/>`;
    })).join('');
    const dots = nodes.map((n) => {
      const p = pos(n);
      const cls = ['map-node', n.type === 'boss' ? 'boss' : '', n.done ? 'done' : '',
        run.nodeId === n.id && act === run.act ? 'here' : '',
        reachable.includes(n.id) ? 'reachable' : ''].join(' ');
      return `<div class="${cls}" title="${NODE_LABEL[n.type]}"
        style="left:${p.x}%;top:${p.y}%"
        ${reachable.includes(n.id) ? `data-action="enter-node" data-id="${n.id}"` : ''}>${n.done ? '✓' : NODE_ICON[n.type]}</div>`;
    }).join('');
    return `<div class="act-map ${act === run.act ? 'current' : ''}">
      <h3>${ACT_NAMES[act]}${act < run.act ? ' ✓' : ''}</h3>
      <div class="map-rows">
        <svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
        ${dots}
      </div></div>`;
  }).join('');
  return `${topBar(run, ui.muted)}
  <div class="map-screen">
    <h2>Choose your path <span class="rainbow">to the Final Prism</span></h2>
    <div class="map-wrap">${acts}</div>
    <div class="map-legend">⚔ Battle &nbsp; ☠ Elite (rich loot) &nbsp; ? Event &nbsp; ◈ Shop &nbsp; ✚ Rest &nbsp; ♛ Boss &nbsp;·&nbsp;
      3 acts · 54 rooms · glowing nodes are reachable — click one to enter</div>
  </div>`;
}
