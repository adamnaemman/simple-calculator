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

const pressAll = (keys) => {
  const c = calc.createCalculator();
  let d = '0';
  for (const k of keys) d = c.press(k);
  return d;
};

test('createCalculator: aliran asas dan rantai operator', () => {
  assert.equal(pressAll(['2', '+', '3', '=']), '5');
  assert.equal(pressAll(['2', '+', '3', '*', '4', '=']), '20');
  assert.equal(pressAll(['0', '.', '1', '+', '0', '.', '2', '=']), '0.3');
  assert.equal(pressAll(['2', 'POW', '1', '0', '=']), '1024');
  assert.equal(calc.createCalculator().getDisplay(), '0');
});

test('createCalculator: = berulang mengulang operasi terakhir', () => {
  assert.equal(pressAll(['2', '+', '3', '=', '=']), '8');
});

test('createCalculator: negatif, peratus, unari, backspace', () => {
  assert.equal(pressAll(['5', 'NEG', '+', '3', '=']), '-2');
  assert.equal(pressAll(['3', '*', 'NEG', '2', '=']), '-6');
  assert.equal(pressAll(['5', '0', 'PCT']), '0.5');
  assert.equal(pressAll(['9', 'SQRT']), '3');
  assert.equal(pressAll(['1', '2', 'BACK']), '1');
  assert.equal(pressAll(['1', '2', 'BACK', 'BACK']), '0');
});

test('createCalculator: ralat dan pemulihan', () => {
  assert.equal(pressAll(['1', '/', '0', '=']), 'Error');
  assert.equal(pressAll(['1', '/', '0', '=', '+', '5']), 'Error');
  assert.equal(pressAll(['1', '/', '0', '=', 'C']), '0');
  assert.equal(pressAll(['1', '/', '0', '=', '7']), '7');
  assert.equal(pressAll(['9', 'NEG', 'SQRT']), 'Error');
});

test('createCalculator: peraturan tambahan (digit, titik, unari, C)', () => {
  // '.' sekali sahaja per entri
  assert.equal(pressAll(['1', '.', '5', '.', '2']), '1.52');
  // digit selepas '=' mula entri baru
  assert.equal(pressAll(['2', '+', '3', '=', '4']), '4');
  // unari mengekalkan operand kiri operasi binari tergantung
  assert.equal(pressAll(['4', '+', '1', '6', 'SQRT', '=']), '8');
  // SIGMOID sebagai unari
  assert.equal(pressAll(['0', 'SIGMOID']), '0.5');
  // '=' tanpa apa-apa tidak mengubah paparan
  assert.equal(pressAll(['=']), '0');
  assert.equal(pressAll(['5', '=']), '5');
  // 'C' reset termasuk lastOp
  assert.equal(pressAll(['2', '+', '3', '=', 'C', '=']), '0');
  // press() memulangkan paparan terbaru dan getDisplay() sepadan
  const c = calc.createCalculator();
  assert.equal(c.press('7'), '7');
  assert.equal(c.press('+'), '7');
  assert.equal(c.press('8'), '8');
  assert.equal(c.getDisplay(), '8');
  assert.equal(c.press('='), '15');
  assert.equal(c.getDisplay(), '15');
});

test('createCalculator: pemalar PI dan E mengisi entri', () => {
  assert.equal(pressAll(['PI']), calc.formatNumber(calc.PI));
  assert.equal(pressAll(['E']), calc.formatNumber(calc.E));
  assert.equal(pressAll(['2', '*', 'E', '=']), calc.formatNumber(2 * calc.E));
  assert.equal(pressAll(['2', '*', 'PI', '=']), calc.formatNumber(2 * calc.PI));
  assert.equal(pressAll(['PI', '+', 'E', '=']), calc.formatNumber(calc.PI + calc.E));
  // pemalar selepas operator mengekalkan acc/op dan boleh dikira
  assert.equal(pressAll(['2', '+', 'PI', '=']), calc.formatNumber(2 + calc.PI));
  // digit selepas pemalar menyambung entri (entri bukan '0')
  assert.equal(pressAll(['PI', '5']).startsWith(String(calc.PI)), true);
  // pemalar selepas hasil mula entri baru
  assert.equal(pressAll(['2', '+', '3', '=', 'PI']), calc.formatNumber(calc.PI));
  // ketepatan penuh digunakan dalam pengiraan
  closeTo(Number(pressAll(['PI'])), calc.PI);
  assert.equal(pressAll(['C', 'PI']), calc.formatNumber(calc.PI));
});

test('createCalculator: NEG berganda selepas operator tidak menghasilkan entri kosong', () => {
  assert.equal(pressAll(['3', '*', 'NEG', 'NEG']), '3');
  assert.equal(pressAll(['3', '*', 'NEG', 'NEG', '.']), '0.');
  assert.equal(pressAll(['3', '*', 'NEG', 'NEG', '.', '5', '=']), '1.5');
  assert.equal(pressAll(['3', '*', 'NEG', 'NEG', '2', '=']), '6');
  assert.equal(pressAll(['5', 'NEG', 'NEG']), '5');
  assert.equal(pressAll(['3', '*', 'NEG', 'NEG', 'BACK']), '3');
  // press() tidak pernah memulangkan string kosong
  const c = calc.createCalculator();
  let d = '0';
  for (const k of ['3', '*', 'NEG', 'NEG']) {
    d = c.press(k);
    assert.notEqual(d, '');
  }
  assert.equal(c.getDisplay(), '3');
});

test('createCalculator: rantai aritmetik guna nilai tepat, bukan teks paparan', () => {
  // 1/3 dipapar sebagai 0.333333333333 (12 digit bererti), tetapi pendaraban
  // seterusnya mesti guna nilai tepat supaya hasilnya 1, bukan 0.999999999999.
  assert.equal(pressAll(['1', '/', '3', '=', '*', '3', '=']), '1');
  // Punca kuasa dua 2 kemudian kuasa 2 mesti pulang 2, bukan 1.99999999999.
  assert.equal(pressAll(['2', 'SQRT', 'POW', '2', '=']), '2');
  // Paparan perantaraan kekal dibundarkan seperti biasa.
  assert.equal(pressAll(['1', '/', '3', '=']), '0.333333333333');
  // Rantaian melalui unari dan peratus juga guna nilai tepat.
  assert.equal(pressAll(['2', 'SQRT', 'SQRT', 'POW', '4', '=']), '2');
  assert.equal(pressAll(['1', '/', '3', '=', 'PCT', '*', '3', '0', '0', '=']), '1');
  // Nilai tepat dikosongkan selepas ralat; pemulihan masih berfungsi.
  assert.equal(pressAll(['2', 'SQRT', 'POW', '2', '=', '/', '0', '=']), 'Error');
  assert.equal(pressAll(['2', 'SQRT', 'POW', '2', '=', '+', '0', '=']), '2');
});

test('UI: kekunci SIGMOID wujud dan input vektor guna papan kekunci penuh', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

  // Finding 3: butang kekunci untuk SIGMOID mesti wujud dalam grid kekunci.
  assert.match(html, /<button[^>]*data-key="SIGMOID"[^>]*>σ<\/button>/);
  const dataKeys = [...html.matchAll(/data-key="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(dataKeys.includes('SIGMOID'));
  // Setiap data-key mesti diterima oleh kalkulator (tidak ada kunci mati).
  for (const key of dataKeys) {
    const d = calc.createCalculator().press(key);
    assert.notEqual(d, '', `kekunci ${key} memulangkan paparan kosong`);
  }
  // Butang sigma menjalankan sigmoid: σ(0) = 0.5.
  assert.equal(pressAll(['0', 'SIGMOID']), '0.5');

  // Finding 2: input vektor tidak boleh paksa papan kekunci perpuluhan (tiada koma/ruang/minus).
  assert.doesNotMatch(html, /inputmode="decimal"/);
  for (const id of ['va', 'vb', 'vs']) {
    const tag = html.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`));
    assert.ok(tag, `input #${id} mesti wujud`);
    assert.match(tag[0], /inputmode="text"/);
  }
});

test('createCalculator: operator berturut-turut menggantikan operator pending tanpa mengira (F3)', () => {
  assert.equal(pressAll(['5', '+', '+', '3', '=']), '8');
  assert.equal(pressAll(['5', '+', '-', '3', '=']), '2');
  assert.equal(pressAll(['5', '+', '*', '3', '=']), '15');
  assert.equal(pressAll(['2', '+', '-', '*', '/', '4', '=']), '0.5');
  // operator selepas operand baharu masih mengira seperti rantai biasa
  assert.equal(pressAll(['5', '+', '3', '*', '4', '=']), '32');
  // ganti operator selepas pemalar tidak mengira ganda
  assert.equal(pressAll(['2', '+', 'PI', '-', '1', '=']), calc.formatNumber(2 + Math.PI - 1));
});

test('createCalculator: getState melaporkan operator pending untuk baris ekspresi (F2)', () => {
  const c = calc.createCalculator();
  assert.equal(c.getState().op, null);
  assert.equal(c.getState().acc, null);
  c.press('5');
  c.press('+');
  let s = c.getState();
  assert.equal(s.display, '5');
  assert.equal(s.acc, 5);
  assert.equal(s.op, '+');
  assert.equal(s.error, false);
  c.press('+');
  s = c.getState();
  assert.equal(s.acc, 5);
  assert.equal(s.op, '+');
  assert.equal(s.display, '5');
  c.press('3');
  c.press('=');
  s = c.getState();
  assert.equal(s.op, null);
  assert.equal(s.acc, null);
  assert.equal(s.display, '8');
  assert.equal(s.error, false);

  const e = calc.createCalculator();
  e.press('1'); e.press('/'); e.press('0'); e.press('=');
  assert.equal(e.getState().error, true);
  assert.equal(e.getState().op, null);
});

test('UI: baris ekspresi wujud dan = di bawah kanan (F1/F2)', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert.match(html, /id="expr"/);
  const dataKeys = [...html.matchAll(/data-key="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(dataKeys.slice(-16), ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '+', '=']);
  assert.match(html, /<button[^>]*data-key="0"[^>]*class="[^"]*\bk2\b[^"]*"/);
  assert.match(html, /<button[^>]*data-key="="[^>]*class="[^"]*\bk12\b[^"]*"/);
});
