// Foes: 20 archetypes x 3 act variants = 60 enemies, plus 9 bosses (3 per act).
// Intent patterns are explicit: the player always sees what happens next.
const ARCHETYPES = [
  { key: 'shardling', name: 'Shardling',      hp: 22, shape: 'tri',    pattern: ['attack', 'attack', 'block'] },
  { key: 'prismite',  name: 'Prismite',       hp: 28, shape: 'diamond',pattern: ['attack', 'buff', 'attack'] },
  { key: 'gloamer',   name: 'Gloamer',        hp: 26, shape: 'orb',    pattern: ['weak', 'attack', 'attack'] },
  { key: 'furnace',   name: 'Furnace Imp',    hp: 24, shape: 'hex',    pattern: ['burnhit', 'attack', 'block'] },
  { key: 'warden',    name: 'Glass Warden',   hp: 38, shape: 'shield', pattern: ['block', 'attack', 'heavy'] },
  { key: 'splitter',  name: 'Splitter',       hp: 30, shape: 'tri',    pattern: ['attack', 'summon', 'attack'] },
  { key: 'hexer',     name: 'Hexer',          hp: 26, shape: 'star',   pattern: ['curse', 'attack', 'weak'] },
  { key: 'lancer',    name: 'Void Lancer',    hp: 32, shape: 'diamond',pattern: ['heavy', 'block', 'attack'] },
  { key: 'mote',      name: 'Mote Swarm',     hp: 20, shape: 'orb',    pattern: ['multi', 'multi', 'buff'] },
  { key: 'colossus',  name: 'Colossus',       hp: 52, shape: 'hex',    pattern: ['heavy', 'heavy', 'block'] },
  { key: 'mirror',    name: 'Mirror Wraith',  hp: 30, shape: 'diamond',pattern: ['vuln', 'attack', 'block'] },
  { key: 'siphon',    name: 'Siphon Leech',   hp: 28, shape: 'orb',    pattern: ['drain', 'attack', 'drain'] },
  { key: 'banner',    name: 'Banneret',       hp: 34, shape: 'shield', pattern: ['buffall', 'attack', 'block'] },
  { key: 'stinger',   name: 'Stinger',        hp: 24, shape: 'tri',    pattern: ['multi', 'attack', 'multi'] },
  { key: 'oracle',    name: 'Cracked Oracle', hp: 30, shape: 'star',   pattern: ['curse', 'heavy', 'weak'] },
  { key: 'anvil',     name: 'Anvil Golem',    hp: 46, shape: 'hex',    pattern: ['block', 'heavy', 'attack'] },
  { key: 'wisp',      name: 'Wisp',           hp: 18, shape: 'orb',    pattern: ['attack', 'attack', 'attack'] },
  { key: 'duelist',   name: 'Prism Duelist',  hp: 36, shape: 'diamond',pattern: ['attack', 'block', 'multi'] },
  { key: 'maw',       name: 'The Maw',        hp: 42, shape: 'star',   pattern: ['heavy', 'curse', 'heavy'] },
  { key: 'sentinel',  name: 'Sentinel',       hp: 40, shape: 'shield', pattern: ['attack', 'buff', 'heavy'] },
];
const ACT_PREFIX = ['', 'Refracted ', 'Umbral '];
const ACT_HUES = ['cyan', 'gold', 'violet'];
function buildFoes() {
  const out = [];
  for (const a of ARCHETYPES)
    for (let act = 0; act < 3; act++)
      out.push({
        id: `${a.key}-${act}`, archetype: a.key, act,
        name: ACT_PREFIX[act] + a.name, shape: a.shape, pattern: a.pattern,
        hp: Math.round(a.hp * (1 + act * 0.55)), dmg: 5 + act * 3,
        hue: ACT_HUES[act],
      });
  return out;
}
export const FOES = buildFoes();
export const foeById = (id) => FOES.find((f) => f.id === id);

export const BOSSES = [
  { id: 'boss-0a', act: 0, name: 'KALEIDOSCOPE KING', hp: 95,  dmg: 9,  shape: 'crown',  mechanic: 'Hue Shield: only the shown hue deals full damage', pattern: ['attack', 'multi', 'block', 'heavy'] },
  { id: 'boss-0b', act: 0, name: 'THE FIRST LENS',    hp: 88,  dmg: 8,  shape: 'orb',    mechanic: 'Focus Beam: charges, then fires for double', pattern: ['charge', 'beam', 'attack', 'summon'] },
  { id: 'boss-0c', act: 0, name: 'MOTHER OF SHARDS',  hp: 102, dmg: 8,  shape: 'star',   mechanic: 'Sheds Shardlings every other turn', pattern: ['summon', 'attack', 'multi', 'block'] },
  { id: 'boss-1a', act: 1, name: 'SOLAR TYRANT',      hp: 150, dmg: 13, shape: 'crown',  mechanic: 'Hue Shield: only the shown hue deals full damage', pattern: ['heavy', 'multi', 'buff', 'attack'] },
  { id: 'boss-1b', act: 1, name: 'THE REFRACTION',    hp: 140, dmg: 12, shape: 'diamond',mechanic: 'Splits your Forge: steals half each turn', pattern: ['stealforge', 'attack', 'curse', 'heavy'] },
  { id: 'boss-1c', act: 1, name: 'CHOIR OF GLASS',    hp: 145, dmg: 11, shape: 'star',   mechanic: 'Sings curses into your deck', pattern: ['curse', 'multi', 'buffall', 'attack'] },
  { id: 'boss-2a', act: 2, name: 'THE DULL GOD',      hp: 215, dmg: 16, shape: 'crown',  mechanic: 'Hue Shield + enrages below half HP', pattern: ['heavy', 'multi', 'block', 'heavy'] },
  { id: 'boss-2b', act: 2, name: 'SPECTRUM EATER',    hp: 200, dmg: 15, shape: 'maw',    mechanic: 'Absorbs your Spectrum Chain to heal', pattern: ['absorb', 'attack', 'heavy', 'curse'] },
  { id: 'boss-2c', act: 2, name: 'FINAL PRISM',       hp: 230, dmg: 15, shape: 'diamond',mechanic: 'Cycles hue shields and beams', pattern: ['charge', 'beam', 'multi', 'buff'] },
];
export const bossById = (id) => BOSSES.find((b) => b.id === id);
