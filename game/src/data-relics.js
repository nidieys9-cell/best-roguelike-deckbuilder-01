// Relic lenses: 12 base effects x 6 materials = 72 relics, all wired into combat/shop.
const BASES = [
  { key: 'ward',    name: 'Ward Lens',    effect: 'startBlock', v: 4,  text: (n) => `Start each combat with ${n} Block.` },
  { key: 'eye',     name: 'Wide Eye',     effect: 'startDraw',  v: 1,  text: (n) => `Draw ${n} extra card on turn 1.` },
  { key: 'cell',    name: 'Sun Cell',     effect: 'startEnergy',v: 1,  text: (n) => `Gain ${n} Energy on turn 1.` },
  { key: 'anvil',   name: 'Pocket Anvil', effect: 'startForge', v: 2,  text: (n) => `Start each combat with ${n} Forge.` },
  { key: 'purse',   name: 'Gilded Purse', effect: 'goldBonus',  v: 8,  text: (n) => `Gain ${n} extra gold after combat.` },
  { key: 'bargain', name: 'Haggler Seal', effect: 'discount',   v: 10, text: (n) => `Shop prices are ${n}% lower.` },
  { key: 'vial',    name: 'Dawn Vial',    effect: 'healAfter',  v: 3,  text: (n) => `Heal ${n} HP after each combat.` },
  { key: 'heart',   name: 'Prism Heart',  effect: 'maxHp',      v: 8,  text: (n) => `+${n} Max HP (and heal ${n}).` },
  { key: 'burst',   name: 'Burst Coil',   effect: 'burstDmg',   v: 4,  text: (n) => `Prism Burst deals +${n} damage.` },
  { key: 'chain',   name: 'Chain Link',   effect: 'chainForge', v: 1,  text: (n) => `Spectrum Chain grants +${n} Forge per link.` },
  { key: 'thorn',   name: 'Glass Thorns', effect: 'thorns',     v: 2,  text: (n) => `Attackers take ${n} damage.` },
  { key: 'keeper',  name: 'Keeper Band',  effect: 'keepBlock',  v: 4,  text: (n) => `Keep up to ${n} Block between turns.` },
];
const MATERIALS = [
  { name: 'Quartz', mult: 1 }, { name: 'Opal', mult: 1.25 }, { name: 'Topaz', mult: 1.5 },
  { name: 'Sapphire', mult: 1.75 }, { name: 'Ruby', mult: 2 }, { name: 'Starfall', mult: 2.5 },
];
function buildRelics() {
  const out = [];
  for (const b of BASES)
    for (let m = 0; m < MATERIALS.length; m++) {
      const mat = MATERIALS[m];
      const value = Math.max(1, Math.round(b.v * mat.mult));
      out.push({
        id: `${b.key}-${m}`, name: `${mat.name} ${b.name}`, effect: b.effect,
        value, tier: m, text: b.text(value), price: 90 + m * 45,
      });
    }
  return out;
}
export const RELICS = buildRelics();
const byId = new Map(RELICS.map((r) => [r.id, r]));
export const relicById = (id) => byId.get(id);
export function relicSum(run, effect) {
  return run.relics.reduce((s, id) => s + (relicById(id)?.effect === effect ? relicById(id).value : 0), 0);
}
