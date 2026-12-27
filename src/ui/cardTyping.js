/** Turns key presses into cards: a rank then a suit, such as "A" "h" or "1" "0" "s". */
import { RANKS, SUITS, card } from '../engine/cards.js';

/**
 * @param {number} timeout milliseconds before a half-typed card is forgotten
 * @returns {(key: string, now?: number) => number | null} feed one key; returns a card once complete
 */
export function cardTyper(timeout = 2000) {
  let rank = -1;
  let one = false;
  let last = -Infinity;
  return (key, now = Date.now()) => {
    if (now - last > timeout) {
      rank = -1;
      one = false;
    }
    last = now;
    const suit = key.length === 1 ? SUITS.indexOf(key.toLowerCase()) : -1;
    if (rank >= 0 && suit >= 0) {
      const c = card(rank, suit);
      rank = -1;
      return c;
    }
    rank = one && key === '0' ? RANKS.indexOf('T') : key.length === 1 ? RANKS.indexOf(key.toUpperCase()) : -1;
    one = key === '1';
    return null;
  };
}
