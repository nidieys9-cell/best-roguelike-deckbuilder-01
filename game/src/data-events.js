// Events: 12 shrine templates x 4 hues = 48 choice events with real consequences.
import { HUES } from './data-cards.js';
const TEMPLATES = [
  { key: 'shrine', title: 'Shrine of {hue}', body: 'A prism altar hums with {hue} light. Offer blood, or coin?',
    options: [
      { label: 'Offer 8 HP: gain a relic lens', effect: { hp: -8, relic: 1 } },
      { label: 'Offer 60 gold: heal 20 HP', effect: { gold: -60, hp: 20 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'merchant', title: 'Wandering {hue} Merchant', body: 'A faceless trader polishes {hue} lenses.',
    options: [
      { label: 'Buy a random card (40 gold)', effect: { gold: -40, card: 1 } },
      { label: 'Sell a memory: +70 gold, gain a curse', effect: { gold: 70, curse: 1 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'forge', title: 'Abandoned {hue} Forge', body: 'The coals still glow {hue}.',
    options: [
      { label: 'Upgrade a random card', effect: { upgrade: 1 } },
      { label: 'Melt a card down: +55 gold', effect: { removeCard: 1, gold: 55 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'gamble', title: '{hue} Dice Fountain', body: 'Throw a coin into {hue} water. The fountain decides.',
    options: [
      { label: 'Bet 50 gold (50%: win 130)', effect: { gamble: 50 } },
      { label: 'Bet 10 HP (50%: gain a relic)', effect: { gambleHp: 10 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'pool', title: 'Pool of {hue} Light', body: 'Bathing here could mend — or mark — you.',
    options: [
      { label: 'Bathe: heal 25 HP', effect: { hp: 25 } },
      { label: 'Drink deep: +10 Max HP, gain a curse', effect: { maxHp: 10, curse: 1 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'duel', title: '{hue} Duelist Ghost', body: 'It bows, blade of {hue} glass raised.',
    options: [
      { label: 'Duel it (elite fight, rich reward)', effect: { fight: 'elite' } },
      { label: 'Pay 45 gold tribute', effect: { gold: -45 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'library', title: 'Sunken {hue} Library', body: 'Manuals of light, waterlogged but legible.',
    options: [
      { label: 'Study: gain 2 cards', effect: { card: 2 } },
      { label: 'Burn for warmth: heal 15 HP', effect: { hp: 15 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'mirror', title: 'Mirror of {hue}', body: 'Your reflection plays cards you do not own.',
    options: [
      { label: 'Copy it: duplicate a random card', effect: { duplicate: 1 } },
      { label: 'Shatter it: +80 gold, -6 HP', effect: { gold: 80, hp: -6 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'beggar', title: '{hue} Beggar', body: '“A coin for the spectrum, friend?”',
    options: [
      { label: 'Give 30 gold: blessing (heal 12)', effect: { gold: -30, hp: 12 } },
      { label: 'Give a card: gain a relic', effect: { removeCard: 1, relic: 1 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'storm', title: '{hue} Glass Storm', body: 'Shards of {hue} rain sideways.',
    options: [
      { label: 'Push through: -10 HP, +90 gold', effect: { hp: -10, gold: 90 } },
      { label: 'Shelter: upgrade a card', effect: { upgrade: 1 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'vault', title: 'Sealed {hue} Vault', body: 'A lock shaped like a spectrum.',
    options: [
      { label: 'Force it: -12 HP, gain a relic + 60 gold', effect: { hp: -12, relic: 1, gold: 60 } },
      { label: 'Pick it (needs 50 gold of tools)', effect: { gold: -50, relic: 1 } },
      { label: 'Leave', effect: {} } ] },
  { key: 'choir', title: '{hue} Choir', body: 'They sing in colors. Joining costs something.',
    options: [
      { label: 'Sing: gain a card, lose 5 HP', effect: { card: 1, hp: -5 } },
      { label: 'Listen: heal 10 HP, +30 gold', effect: { hp: 10, gold: 30 } },
      { label: 'Leave', effect: {} } ] },
];
function buildEvents() {
  const out = [];
  for (const t of TEMPLATES)
    for (const h of HUES)
      out.push({
        id: `${t.key}-${h.id}`, hue: h.id,
        title: t.title.replaceAll('{hue}', h.name),
        body: t.body.replaceAll('{hue}', h.name.toLowerCase()),
        options: t.options,
      });
  return out;
}
export const EVENTS = buildEvents();
