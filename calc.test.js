const test = require('node:test');
const assert = require('node:assert/strict');
const calc = require('./calc.js');

const closeTo = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('formatNumber: membundarkan artifak floating point', () => {
  assert.equal(calc.formatNumber(0.1 + 0.2), '0.3');
  assert.equal(calc.formatNumber(2 / 3), '0.666666666667');
});

test('formatNumber: -0 jadi "0", nombor besar jadi eksponen', () => {
  assert.equal(calc.formatNumber(-0), '0');
  assert.equal(calc.formatNumber(1e21), '1e+21');
});

test('formatNumber: tak terhingga/NaN dibaling sebagai Error', () => {
  assert.throws(() => calc.formatNumber(Infinity), /Error/);
  assert.throws(() => calc.formatNumber(NaN), /Error/);
});

test('aritmetik binari', () => {
  assert.equal(calc.add(2, 3), 5);
  assert.equal(calc.subtract(2, 3), -1);
  assert.equal(calc.multiply(4, 5), 20);
  assert.equal(calc.divide(1, 4), 0.25);
  assert.equal(calc.power(2, 10), 1024);
  assert.throws(() => calc.divide(1, 0), /Error/);
  assert.throws(() => calc.multiply(1e308, 10), /Error/);
});

test('unari saintifik', () => {
  assert.equal(calc.percent(50), 0.5);
  assert.equal(calc.negate(5), -5);
  assert.equal(calc.squareRoot(9), 3);
  assert.equal(calc.log10(1000), 3);
  assert.equal(calc.ln(calc.E), 1);
  assert.equal(calc.exp(0), 1);
  assert.equal(calc.sin(0), 0);
  assert.equal(calc.cos(0), 1);
});

test('ralat domain', () => {
  assert.throws(() => calc.log10(0), /Error/);
  assert.throws(() => calc.ln(0), /Error/);
  assert.throws(() => calc.squareRoot(-1), /Error/);
  assert.throws(() => calc.exp(1000), /Error/);
});

test('sigmoid', () => {
  assert.equal(calc.sigmoid(0), 0.5);
  closeTo(calc.sigmoid(1), 0.7310585786300049);
  assert.equal(calc.sigmoid(1000), 1);
  assert.equal(calc.sigmoid(-1000), 0);
});

test('dot', () => {
  assert.equal(calc.dot([1, 2, 3], [4, 5, 6]), 32);
  assert.throws(() => calc.dot([1], [1, 2]), /Error/);
  assert.throws(() => calc.dot([], []), /Error/);
});

test('softmax', () => {
  assert.deepEqual(calc.softmax([1]), [1]);
  const out = calc.softmax([0, 0]);
  closeTo(out[0], 0.5); closeTo(out[1], 0.5);
  const s = calc.softmax([1, 2, 3]);
  closeTo(s[0], 0.090030573170390202);
  closeTo(s[1], 0.24472847105479767);
  closeTo(s[2], 0.6652409557748219);
  assert.deepEqual(calc.softmax([1000, 1000]), [0.5, 0.5]); // stabil
  assert.throws(() => calc.softmax([]), /Error/);
});

test('parseVector', () => {
  assert.deepEqual(calc.parseVector('1, 2,3'), [1, 2, 3]);
  assert.deepEqual(calc.parseVector(' 1  2 '), [1, 2]);
  assert.deepEqual(calc.parseVector('1,,2,'), [1, 2]);
  assert.throws(() => calc.parseVector(''), /Error/);
  assert.throws(() => calc.parseVector('1, x'), /Error/);
});
