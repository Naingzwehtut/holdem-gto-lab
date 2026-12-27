/** Plain-text summary of one hand, for sharing with a study group. Players are named by position, never by screen name. */
import { cardToString } from '../engine/cards.js';
import { heroNet } from './handHistory.js';

const STREETS = [
  ['preflop', 'Pre'],
  ['flop', 'Flop'],
  ['turn', 'Turn'],
  ['river', 'River'],
];
const VERBS = {
  folds: ['fold', 'folds'],
  checks: ['check', 'checks'],
  calls: ['call', 'calls'],
  bets: ['bet', 'bets'],
  raises: ['raise to', 'raises to'],
};
const num = (x) => (Math.round(x * 100) / 100).toString();
const join = (cards) => cards.map(cardToString).join('');

/**
 * Summarise a parsed hand. Bet sizes are in big blinds.
 * @param {ReturnType<import('./handHistory.js').parseHand>} hand
 */
export function handToText(hand) {
  const bb = hand.bb || 1;
  const pos = (p) => hand.positions[p] || 'Opponent';
  const acted = hand.actions.filter((a) => a.verb !== 'posts');
  const villains = [...new Set(acted.filter((a) => a.player !== hand.hero && a.verb !== 'folds').map((a) => a.player))];

  const describe = (a) => {
    const isHero = a.player === hand.hero;
    let out = (isHero ? '' : pos(a.player) + ' ') + VERBS[a.verb][isHero ? 0 : 1];
    if (a.verb === 'bets' || a.verb === 'raises') out += ' ' + num(a.amount / bb);
    if (a.verb === 'bets') out += ' into ' + num(a.potBefore / bb);
    return out + (a.allIn ? ' all-in' : '');
  };

  const title =
    (hand.hero ? `${pos(hand.hero)}${hand.heroCards ? ' ' + join(hand.heroCards) : ''}` : 'Hand') +
    (villains.length ? ' vs ' + villains.map(pos).join(', ') : '') +
    (hand.board.length ? ' · ' + join(hand.board) : '');

  // Preflop folds by players who never entered the pot are noise; every other action is kept.
  const line = STREETS.map(([street, label]) => {
    const acts = acted.filter(
      (a) => a.street === street && !(street === 'preflop' && a.verb === 'folds' && a.player !== hand.hero && !villains.includes(a.player)),
    );
    return acts.length ? `${label}: ${acts.map(describe).join(', ')}` : '';
  }).filter(Boolean);

  const shown = Object.entries(hand.shown).filter(([p]) => p !== hand.hero);
  const net = heroNet(hand);
  return [
    title,
    line.join(' · '),
    shown.length ? 'Shown: ' + shown.map(([p, cards]) => `${pos(p)} ${join(cards)}`).join(', ') : '',
    hand.hero ? `Result: ${net >= 0 ? '+' : ''}${num(net)}bb` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
