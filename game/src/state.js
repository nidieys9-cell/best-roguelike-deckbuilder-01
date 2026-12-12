// Run state: one plain object, serialisable to localStorage for continue.
import { makeRng } from './rng.js';
import { heroById } from './heroes.js';
import { generateMap } from './mapgen.js';

export function newRun(seed, heroId) {
  const hero = heroById(heroId);
  const rng = makeRng(seed);
  return {
    seed, heroId, act: 0, nodeId: null, screen: 'map',
    hp: hero.hp, maxHp: hero.hp, gold: 99,
    deck: hero.deck(), relics: [], map: generateMap(rng),
    score: 0, kills: 0, turns: 0, startedAt: Date.now(),
    combat: null, reward: null, shop: null, event: null, log: [],
    rngState: seed,
  };
}
export function runRng(run) {
  // derive a fresh stream from seed + progress so saves stay deterministic-ish
  return makeRng((run.seed ^ (run.score * 2654435761) ^ (run.kills * 97) ^ run.turns) >>> 0);
}
const SAVE_KEY = 'prismworks-save-v1';
export function saveRun(run) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(run)); } catch { /* private mode */ }
}
export function loadRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}
export function addLog(run, msg) {
  run.log.unshift(msg);
  run.log = run.log.slice(0, 6);
}
