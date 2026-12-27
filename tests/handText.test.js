import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHandHistories } from '../src/review/handHistory.js';
import { handToText } from '../src/review/handText.js';

const read = (f) => readFileSync(new URL('../samples/' + f, import.meta.url), 'utf8');
const stars = parseHandHistories(read('pokerstars-6max.txt'));
const gg = parseHandHistories(read('ggpoker-6max.txt'));

test('summarises a hand that went to showdown', () => {
  assert.equal(
    handToText(stars[0]),
    [
      'BTN KhQh vs BB · Qs7h2d9c3s',
      'Pre: raise to 2.5, BB calls · Flop: BB checks, bet 1.8 into 5.5, BB calls · Turn: BB bets 6.2 into 9.1, call · River: BB bets 14 into 21.5, call',
      'Shown: BB Qd9d',
      'Result: -24.5bb',
    ].join('\n'),
  );
});

test('summarises raises, folds and a win', () => {
  const text = handToText(gg[0]);
  assert.match(text, /^BB JdTd vs BTN · Td6c2hKs\n/);
  assert.match(text, /Flop: check, BTN bets 1\.8 into 5\.6, raise to 6, BTN calls/);
  assert.match(text, /BTN folds\nResult: \+8bb$/);
});

test('never includes screen names', () => {
  for (const h of [...stars, ...gg]) {
    const text = handToText(h);
    for (const s of h.seats) assert.ok(!text.includes(s.name), `${s.name} leaked`);
    assert.doesNotMatch(text, /undefined|NaN/);
  }
});
