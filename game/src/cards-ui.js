// Card faces and prism-creature art, all drawn in code (SVG/CSS), zero assets.
import { resolveCard, hueById } from './data-cards.js';

export function cardHTML(entry, { playable = true, index = -1, small = false } = {}) {
  const c = resolveCard(entry);
  const hue = hueById(c.hue);
  const color = hue ? hue.color : '#8a8fa8';
  const soft = hue ? hue.soft : '#c9ccd8';
  return `<div class="card ${small ? 'small' : ''} ${playable ? '' : 'unplayable'} rarity-${c.rarity}"
      ${index >= 0 ? `data-action="play-card" data-index="${index}"` : ''}
      style="--hue:${color};--soft:${soft}" title="${c.name} — ${c.text}">
    <div class="card-band"></div>
    <div class="card-cost">${c.kind === 'curse' ? '✕' : c.cost}</div>
    <div class="card-name">${c.name}${c.up ? ' +' : ''}</div>
    <div class="card-art">${prismGlyph(c.hue, c.kind)}</div>
    <div class="card-type">${hue ? hue.name : 'Curse'} · ${c.rarityName}</div>
    <div class="card-text">${c.text}</div>
    ${hue ? `<div class="card-bonus">${hue.bonus}</div>` : ''}
    ${index >= 0 && index < 9 ? `<div class="card-key">${index + 1}</div>` : ''}
  </div>`;
}
function prismGlyph(hueId, kind) {
  const hue = hueById(hueId);
  const col = hue ? hue.color : '#8a8fa8';
  const shapes = {
    damage: `<polygon points="30,4 38,34 30,28 22,34" fill="${col}"/>`,
    hits: `<polygon points="16,6 22,32 10,32" fill="${col}"/><polygon points="32,2 38,32 26,32" fill="${col}" opacity=".75"/><polygon points="47,8 52,32 41,32" fill="${col}" opacity=".5"/>`,
    aoe: `<circle cx="30" cy="19" r="8" fill="${col}"/><g stroke="${col}" stroke-width="3">${[0,45,90,135,180,225,270,315].map((a) => `<line x1="${30 + 12 * Math.cos(a * Math.PI / 180)}" y1="${19 + 12 * Math.sin(a * Math.PI / 180)}" x2="${30 + 17 * Math.cos(a * Math.PI / 180)}" y2="${19 + 17 * Math.sin(a * Math.PI / 180)}"/>`).join('')}</g>`,
    block: `<path d="M30 3 L50 10 V22 C50 32 40 37 30 39 C20 37 10 32 10 22 V10 Z" fill="${col}" opacity=".85"/>`,
    draw: `<rect x="12" y="8" width="24" height="26" rx="3" fill="${col}" opacity=".55" transform="rotate(-8 24 21)"/><rect x="24" y="8" width="24" height="26" rx="3" fill="${col}" transform="rotate(8 36 21)"/>`,
    energy: `<polygon points="34,2 18,24 28,24 24,40 44,16 33,16" fill="${col}"/>`,
    burn: `<path d="M30 2 C38 14 46 18 46 28 A16 12 0 1 1 14 28 C14 18 24 12 30 2Z" fill="${col}"/>`,
    heal: `<path d="M24 6 h12 v10 h10 v12 H36 v10 H24 V28 H14 V16 h10Z" fill="${col}"/>`,
    forge: `<polygon points="30,4 52,36 8,36" fill="none" stroke="${col}" stroke-width="4"/><line x1="8" y1="36" x2="52" y2="36" stroke="${col}" stroke-width="4"/>`,
  };
  const fallback = `<polygon points="30,4 52,36 8,36" fill="${col}" opacity=".8"/><polygon points="30,14 42,32 18,32" fill="#141433" opacity=".45"/>`;
  return `<svg viewBox="0 0 60 42" class="glyph">${shapes[kind] || fallback}</svg>`;
}

// Geometric prism creatures: body shape by archetype, palette by hue.
export function foeArt(foe, size = 150) {
  const hue = hueById(foe.hue) || { color: '#b06bff', soft: '#dcbcff' };
  const c = hue.color, s = hue.soft;
  const bodies = {
    tri: `<polygon points="60,8 108,104 12,104" fill="${c}"/><polygon points="60,8 108,104 60,104" fill="${s}" opacity=".55"/>`,
    diamond: `<polygon points="60,4 104,58 60,112 16,58" fill="${c}"/><polygon points="60,4 104,58 60,58" fill="${s}" opacity=".6"/><polygon points="16,58 60,112 60,58" fill="#141433" opacity=".35"/>`,
    orb: `<circle cx="60" cy="58" r="48" fill="${c}"/><ellipse cx="42" cy="38" rx="20" ry="12" fill="${s}" opacity=".8"/>`,
    hex: `<polygon points="60,6 104,32 104,86 60,112 16,86 16,32" fill="${c}"/><polygon points="60,6 104,32 60,58 16,32" fill="${s}" opacity=".5"/>`,
    shield: `<path d="M60 4 L106 20 V58 C106 88 84 104 60 114 C36 104 14 88 14 58 V20Z" fill="${c}"/><path d="M60 4 L106 20 V58 C106 88 84 104 60 114Z" fill="${s}" opacity=".45"/>`,
    star: `<polygon points="60,2 74,44 118,44 82,70 96,114 60,88 24,114 38,70 2,44 46,44" fill="${c}"/>`,
    crown: `<polygon points="14,96 20,34 44,66 60,18 76,66 100,34 106,96" fill="${c}"/><rect x="14" y="96" width="92" height="14" fill="${s}"/>`,
    maw: `<circle cx="60" cy="58" r="50" fill="${c}"/><path d="M22 66 Q60 96 98 66 L90 84 L76 70 L62 86 L48 70 L34 84Z" fill="#141433"/>`,
  };
  const eyes = foe.shape === 'maw' ? '' :
    `<circle cx="46" cy="54" r="6" fill="#141433"/><circle cx="74" cy="54" r="6" fill="#141433"/>
     <circle cx="48" cy="52" r="2" fill="#fff"/><circle cx="76" cy="52" r="2" fill="#fff"/>`;
  return `<svg viewBox="0 0 120 118" width="${size}" height="${size * 0.98}" class="foe-art">${bodies[foe.shape] || bodies.diamond}${eyes}</svg>`;
}
export function heroArt(hero, size = 150) {
  const hue = hueById(hero.hue);
  return `<svg viewBox="0 0 120 118" width="${size}" height="${size * 0.98}" class="foe-art">
    <polygon points="60,2 92,58 60,114 28,58" fill="${hue.color}"/>
    <polygon points="60,2 92,58 60,58" fill="${hue.soft}" opacity=".7"/>
    <polygon points="28,58 60,114 60,58" fill="#141433" opacity=".3"/>
    <circle cx="60" cy="46" r="9" fill="#141433"/><circle cx="63" cy="43" r="3" fill="#fff"/>
    <polygon points="60,66 72,92 48,92" fill="#fff" opacity=".85"/></svg>`;
}
