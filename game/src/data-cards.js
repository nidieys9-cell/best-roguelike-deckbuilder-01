// Card pool: 18 effect templates x 4 hues x 3 rarities = 216 cards,
// each with an upgraded form = 432 forms. All generated, all playable.
export const HUES = [
  { id: 'red',    name: 'Ember',  color: '#ff5a4e', soft: '#ffb3ab', bonus: '+1 damage per hit' },
  { id: 'gold',   name: 'Solar',  color: '#ffc53d', soft: '#ffe3a1', bonus: '+3 Block on Block cards' },
  { id: 'cyan',   name: 'Tidal',  color: '#2fd8e8', soft: '#a8f0f7', bonus: '+1 Forge when played' },
  { id: 'violet', name: 'Umbral', color: '#b06bff', soft: '#dcbcff', bonus: 'damage also Burns 1' },
];
export const hueById = (id) => HUES.find((h) => h.id === id);

// kind drives combat resolution; v = [common, rare, epic] base magnitude.
export const TEMPLATES = [
  { key: 'lance',   word: 'Lance',   kind: 'damage',   cost: 1, v: [6, 9, 13],    text: (n) => `Deal ${n} damage.` },
  { key: 'hammer',  word: 'Hammer',  kind: 'damage',   cost: 2, v: [11, 16, 23],  text: (n) => `Deal ${n} damage.` },
  { key: 'flurry',  word: 'Flurry',  kind: 'hits',     cost: 1, v: [3, 4, 6],     hits: 3, text: (n) => `Deal ${n} damage 3 times.` },
  { key: 'nova',    word: 'Nova',    kind: 'aoe',      cost: 2, v: [7, 11, 16],   text: (n) => `Deal ${n} damage to ALL foes.` },
  { key: 'aegis',   word: 'Aegis',   kind: 'block',    cost: 1, v: [7, 11, 16],   text: (n) => `Gain ${n} Block.` },
  { key: 'bastion', word: 'Bastion', kind: 'blockdraw',cost: 2, v: [10, 15, 21],  text: (n) => `Gain ${n} Block. Draw 1.` },
  { key: 'lens',    word: 'Lens',    kind: 'draw',     cost: 0, v: [1, 2, 3],     text: (n) => `Draw ${n} card${n > 1 ? 's' : ''}.` },
  { key: 'surge',   word: 'Surge',   kind: 'energy',   cost: 0, v: [1, 1, 2],     exhaust: true, text: (n) => `Gain ${n} Energy. Exhaust.` },
  { key: 'fracture',word: 'Fracture',kind: 'vuln',     cost: 1, v: [2, 3, 4],     text: (n) => `Apply ${n} Vulnerable.` },
  { key: 'dim',     word: 'Dimming', kind: 'weak',     cost: 1, v: [2, 3, 4],     text: (n) => `Apply ${n} Weak.` },
  { key: 'kindle',  word: 'Kindle',  kind: 'burn',     cost: 1, v: [4, 6, 9],     text: (n) => `Apply ${n} Burn.` },
  { key: 'mend',    word: 'Mending', kind: 'heal',     cost: 1, v: [5, 8, 12],    exhaust: true, text: (n) => `Heal ${n} HP. Exhaust.` },
  { key: 'forge',   word: 'Forge',   kind: 'forge',    cost: 0, v: [2, 3, 5],     text: (n) => `Gain ${n} Forge.` },
  { key: 'echo',    word: 'Echo',    kind: 'copy',     cost: 1, v: [1, 1, 2],     text: (n) => `Copy ${n} random card${n > 1 ? 's' : ''} in hand.` },
  { key: 'refine',  word: 'Refine',  kind: 'discard',  cost: 0, v: [2, 3, 4],     text: (n) => `Discard a card: gain ${n} Forge and draw 1.` },
  { key: 'anchor',  word: 'Anchor',  kind: 'retain',   cost: 1, v: [5, 8, 12],    text: (n) => `Gain ${n} Block. It is kept next turn.` },
  { key: 'shatter', word: 'Shatter', kind: 'exhaustblast', cost: 2, v: [16, 24, 34], exhaust: true, text: (n) => `Deal ${n} damage. Exhaust.` },
  { key: 'siphon',  word: 'Siphon',  kind: 'drain',    cost: 1, v: [5, 8, 12],    text: (n) => `Deal ${n} damage. Heal half.` },
];
const RARITY = ['Common', 'Rare', 'Epic'];

function buildCards() {
  const cards = [];
  for (const t of TEMPLATES)
    for (const h of HUES)
      for (let r = 0; r < 3; r++) {
        const base = t.v[r];
        cards.push({
          id: `${t.key}-${h.id}-${r}`,
          name: `${h.name} ${t.word}`,
          template: t.key, kind: t.kind, hue: h.id, rarity: r,
          rarityName: RARITY[r], cost: t.cost, value: base,
          hits: t.hits || 1, exhaust: !!t.exhaust,
          text: t.text(base),
          // upgraded form: +50% magnitude (rounded up), text regenerated
          upValue: Math.ceil(base * 1.5),
          upText: t.text(Math.ceil(base * 1.5)),
          price: [45, 80, 130][r],
        });
      }
  return cards;
}
export const CARDS = buildCards();
export const CARD_FORMS = CARDS.length * 2; // base + upgraded = 432
const byId = new Map(CARDS.map((c) => [c.id, c]));
export const cardById = (id) => byId.get(id);
export const CURSE = { id: 'curse', name: 'Dull Glass', kind: 'curse', hue: 'none', rarity: 0, rarityName: 'Curse', cost: 9, value: 0, hits: 1, text: 'Unplayable. Clogs the spectrum.', upText: 'Unplayable.' };

// A deck entry is {id, up} so upgrades travel with the card.
export const inst = (id, up = false) => ({ id, up });
export function resolveCard(entry) {
  if (entry.id === 'curse') return { ...CURSE, up: false };
  const c = cardById(entry.id);
  return { ...c, up: !!entry.up, value: entry.up ? c.upValue : c.value, text: entry.up ? c.upText : c.text };
}
export function randomCard(rng, rarityBias = 0) {
  const roll = rng.next() + rarityBias;
  const rarity = roll > 0.92 ? 2 : roll > 0.62 ? 1 : 0;
  return rng.pick(CARDS.filter((c) => c.rarity === rarity));
}
