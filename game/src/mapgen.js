// Map: 3 acts x 18 rooms = 54 rooms. Each act is a branching DAG of 7 rows
// (2+3+3+3+3+3+1) ending in a boss; edges only move forward one row.
export const ROW_SIZES = [2, 3, 3, 3, 3, 3, 1];
export const ROOMS_PER_ACT = ROW_SIZES.reduce((a, b) => a + b, 0); // 18
const NODE_TYPES = ['battle', 'battle', 'battle', 'elite', 'event', 'shop', 'rest'];

export function generateAct(rng, act) {
  const rows = [];
  let id = 0;
  ROW_SIZES.forEach((size, row) => {
    const nodes = [];
    for (let col = 0; col < size; col++) {
      let type;
      if (row === ROW_SIZES.length - 1) type = 'boss';
      else if (row === 0) type = 'battle';
      else if (row === ROW_SIZES.length - 2) type = col === 1 ? 'rest' : rng.pick(['battle', 'elite', 'event']);
      else type = rng.pick(NODE_TYPES);
      nodes.push({ id: `a${act}n${id++}`, act, row, col, type, next: [], done: false });
    }
    rows.push(nodes);
  });
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const targets = rows[r + 1];
      // connect to nearest column(s) so paths braid but never cross wildly
      const sorted = targets.slice().sort((a, b) =>
        Math.abs(a.col / Math.max(1, targets.length - 1) - node.col / Math.max(1, rows[r].length - 1)) -
        Math.abs(b.col / Math.max(1, targets.length - 1) - node.col / Math.max(1, rows[r].length - 1)));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // guarantee every node in the next row is reachable
    for (const t of rows[r + 1])
      if (!rows[r].some((n) => n.next.includes(t.id)))
        rng.pick(rows[r]).next.push(t.id);
  }
  return rows.flat();
}
export function generateMap(rng) {
  return [0, 1, 2].map((act) => generateAct(rng, act));
}
export function reachableFrom(nodes, currentId) {
  if (!currentId) return nodes.filter((n) => n.row === 0).map((n) => n.id);
  const cur = nodes.find((n) => n.id === currentId);
  return cur ? cur.next.slice() : [];
}
export function hasPathToBoss(nodes) {
  const boss = nodes.find((n) => n.type === 'boss');
  const seen = new Set();
  const stack = nodes.filter((n) => n.row === 0).map((n) => n.id);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    if (id === boss.id) return true;
    stack.push(...(byId.get(id)?.next || []));
  }
  return false;
}
export const NODE_ICON = { battle: '⚔', elite: '☠', event: '?', shop: '◈', rest: '✚', boss: '♛' };
export const NODE_LABEL = { battle: 'Battle', elite: 'Elite', event: 'Event', shop: 'Shop', rest: 'Rest', boss: 'BOSS' };
