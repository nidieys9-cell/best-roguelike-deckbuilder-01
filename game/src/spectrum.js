// Spectrum Chain: the core mechanic. Playing a new hue extends the chain and
// forges power; repeating a hue breaks the chain for a little Block. A full
// four-hue spectrum (or a full Forge meter) fires a Prism Burst.
export const FORGE_MAX = 12;
export function newChain() { return { hues: [], forge: 0, bursts: 0 }; }

// Returns events describing what happened, for UI + tests.
export function playHue(chain, hue, chainForgeBonus = 0) {
  const events = [];
  if (!hue || hue === 'none') return events;
  const last = chain.hues[chain.hues.length - 1];
  if (last === hue) {
    chain.hues = [hue];
    events.push({ type: 'break', block: 3 });
    return events;
  }
  chain.hues.push(hue);
  const gained = chain.hues.length - 1 + chainForgeBonus;
  if (gained > 0) { chain.forge += gained; events.push({ type: 'forge', amount: gained }); }
  if (new Set(chain.hues).size >= 4) events.push({ type: 'burst', reason: 'spectrum' });
  else if (chain.forge >= FORGE_MAX) events.push({ type: 'burst', reason: 'forge' });
  return events;
}
export function addForge(chain, amount) {
  chain.forge += amount;
  return chain.forge >= FORGE_MAX ? [{ type: 'burst', reason: 'forge' }] : [];
}
export function consumeBurst(chain) {
  chain.forge = Math.max(0, chain.forge - FORGE_MAX);
  chain.hues = [];
  chain.bursts += 1;
}
export const chainLabel = (chain) =>
  chain.hues.length ? chain.hues.join(' → ') : 'play different hues to forge a spectrum';
