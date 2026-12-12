// Map screen: all 3 acts side by side (54 rooms), branching paths to each boss.
import { NODE_ICON, NODE_LABEL, reachableFrom } from './mapgen.js';
import { topBar } from './render-battle.js';

const ACT_NAMES = ['ACT I · THE SHALLOWS', 'ACT II · SOLAR DEPTHS', 'ACT III · THE DULL DARK'];
export function mapHTML(run, ui) {
  const acts = run.map.map((nodes, act) => {
    const rows = [];
    const maxRow = Math.max(...nodes.map((n) => n.row));
    for (let r = 0; r <= maxRow; r++) rows.push(nodes.filter((n) => n.row === r));
    const reachable = act === run.act ? reachableFrom(nodes, run.nodeId) : [];
    const rowsHTML = rows.map((row) => `<div class="map-row">${row.map((n) => {
      const cls = ['map-node', n.type === 'boss' ? 'boss' : '', n.done ? 'done' : '',
        run.nodeId === n.id && act === run.act ? 'here' : '',
        reachable.includes(n.id) ? 'reachable' : ''].join(' ');
      return `<div class="${cls}" title="${NODE_LABEL[n.type]}" ${reachable.includes(n.id) ? `data-action="enter-node" data-id="${n.id}"` : ''}>${n.done ? '✓' : NODE_ICON[n.type]}</div>`;
    }).join('')}</div>`).join('');
    return `<div class="act-map ${act === run.act ? 'current' : ''}">
      <h3>${ACT_NAMES[act]}${act < run.act ? ' ✓' : ''}</h3>
      <div class="map-rows">${rowsHTML}</div></div>`;
  }).join('');
  return `${topBar(run, ui.muted)}
  <div class="map-screen">
    <h2>Choose your path <span class="rainbow">to the Final Prism</span></h2>
    <div class="map-wrap">${acts}</div>
    <div class="map-legend">⚔ Battle &nbsp; ☠ Elite (rich loot) &nbsp; ? Event &nbsp; ◈ Shop &nbsp; ✚ Rest &nbsp; ♛ Boss &nbsp;·&nbsp;
      3 acts · 54 rooms · glowing nodes are reachable — click one to enter</div>
  </div>`;
}
