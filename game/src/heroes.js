// Three heroes: distinct starting decks, HP and passives.
import { inst } from './data-cards.js';
export const HEROES = [
  {
    id: 'warden', name: 'SERA, PRISM WARDEN', hue: 'gold', hp: 78,
    passive: 'Bastion Heart: start each combat with 6 Block.',
    startBlock: 6,
    deck: () => [
      inst('lance-red-0'), inst('lance-gold-0'), inst('lance-cyan-0'), inst('lance-violet-0'),
      inst('aegis-gold-0'), inst('aegis-gold-0'), inst('aegis-cyan-0'),
      inst('forge-gold-0'), inst('lens-cyan-0'), inst('hammer-red-0'),
    ],
  },
  {
    id: 'duelist', name: 'KAI, SPECTRUM DUELIST', hue: 'red', hp: 66,
    passive: 'First Light: your first card each turn gains +2 Forge.',
    firstForge: 2,
    deck: () => [
      inst('flurry-red-0'), inst('flurry-violet-0'), inst('lance-red-0'), inst('lance-cyan-0'),
      inst('aegis-cyan-0'), inst('aegis-violet-0'), inst('kindle-violet-0'),
      inst('surge-red-0'), inst('lens-gold-0'), inst('siphon-violet-0'),
    ],
  },
  {
    id: 'oracle', name: 'MIRA, LENS ORACLE', hue: 'violet', hp: 70,
    passive: 'Deep Sight: draw 6 cards each turn instead of 5.',
    drawPerTurn: 6,
    deck: () => [
      inst('lance-violet-0'), inst('lance-cyan-0'), inst('nova-violet-0'),
      inst('aegis-violet-0'), inst('aegis-gold-0'), inst('fracture-cyan-0'),
      inst('dim-gold-0'), inst('echo-cyan-0'), inst('lens-violet-0'), inst('forge-violet-0'),
    ],
  },
];
export const heroById = (id) => HEROES.find((h) => h.id === id);
