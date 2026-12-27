import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cardToString } from '../src/engine/cards.js';
import { cardTyper } from '../src/ui/cardTyping.js';

const type = (keys, gap = 100) => {
  const feed = cardTyper(2000);
  return keys
    .map((k, i) => feed(k, i * gap))
    .filter((c) => c != null)
    .map(cardToString)
    .join(' ');
};

test('reads a rank then a suit, in either case', () => {
  assert.equal(type([...'AhtDKS2c']), 'Ah Td Ks 2c');
  assert.equal(type([...'10s']), 'Ts');
});

test('recovers from typos', () => {
  assert.equal(type([...'hA']), '');
  assert.equal(type([...'AKh']), 'Kh', 'the latest rank wins');
  assert.equal(type(['A', 'x', 'h']), '');
  assert.equal(type(['1', '9', 'h']), '9h');
  assert.equal(type([...'0h']), '');
  assert.equal(type(['A', 'Tab', 'h']), '');
});

test('forgets a half-typed card', () => assert.equal(type([...'Ah'], 3000), ''));
