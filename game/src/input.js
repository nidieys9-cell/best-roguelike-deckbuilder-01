// Keyboard controls: 1-9 play card, E end turn, M map, D deck, Esc close.
export function bindKeys(handler) {
  window.addEventListener('keydown', (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const k = ev.key.toLowerCase();
    if (/^[1-9]$/.test(k)) handler('play-card', { index: Number(k) - 1 });
    else if (k === 'e' || k === ' ') { ev.preventDefault(); handler('end-turn', {}); }
    else if (k === 'm') handler('map-view', {});
    else if (k === 'd') handler('deck', {});
    else if (k === 'escape') handler('close-overlay', {});
  });
}
export function bindClicks(root, handler) {
  root.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (!el) return;
    handler(el.dataset.action, { index: Number(el.dataset.index), id: el.dataset.id });
  });
}
