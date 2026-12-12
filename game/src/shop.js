// Shop: buy cards / relic lenses / card removal, with relic discounts.
import { randomCard, inst } from './data-cards.js';
import { relicSum, relicById } from './data-relics.js';
import { unownedRelic, grantRelic } from './rewards.js';

export function makeShop(run, rng) {
  const discount = Math.min(60, relicSum(run, 'discount'));
  const price = (p) => Math.max(5, Math.round(p * (1 - discount / 100)));
  const cards = Array.from({ length: 5 }, () => {
    const c = randomCard(rng, 0.08);
    return { cardId: c.id, price: price(c.price), sold: false };
  });
  const relics = Array.from({ length: 3 }, () => {
    const r = unownedRelic(run, rng, 4);
    return r ? { relicId: r.id, price: price(r.price), sold: false } : null;
  }).filter(Boolean);
  run.shop = { cards, relics, removePrice: price(75), removed: false };
  return run.shop;
}
export function buyCard(run, index) {
  const item = run.shop?.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price; item.sold = true;
  run.deck.push(inst(item.cardId));
  return true;
}
export function buyRelic(run, index) {
  const item = run.shop?.relics[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price; item.sold = true;
  grantRelic(run, relicById(item.relicId));
  return true;
}
export function removeCardAt(run, deckIndex) {
  if (!run.shop || run.shop.removed || run.gold < run.shop.removePrice) return false;
  if (deckIndex < 0 || deckIndex >= run.deck.length || run.deck.length <= 5) return false;
  run.gold -= run.shop.removePrice;
  run.shop.removed = true;
  run.deck.splice(deckIndex, 1);
  return true;
}
