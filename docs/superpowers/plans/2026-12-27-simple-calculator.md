# Simple Calculator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kalkulator saintifik satu-halaman (fail HTML) yang juga ada pembantu neural-network (sigmoid, dot, softmax), diuji dengan `node --test`.

**Architecture:** `calc.js` mengandungi semua logik tulen (aritmetik, fungsi saintifik, pembantu NN, pemformatan paparan, dan state machine `createCalculator()`), ditulis sebagai classic script + guard CommonJS. `index.html` hanya UI: butang → `press(key)` → paparan. Ujian di `calc.test.js` dengan `node:test`.

**Tech Stack:** HTML + CSS + JavaScript (ES2020), Node v24 built-in test runner (`node --test`). Tiada dependency, tiada build step, tiada `package.json`.

**Spec:** `docs/superpowers/specs/2026-12-27-simple-calculator-design.md`

## Global Constraints

- Offline; jalan dengan buka `index.html` terus (`file://`). Tiada rangkaian, tiada dependency, tiada build step, tiada `package.json`.
- `calc.js` = classic script + guard CommonJS: hujung fail `globalThis.Calc = Calc; if (typeof module !== 'undefined') module.exports = Calc;`. Untuk browser, `<script src="calc.js"></script>` dimuatkan sebelum script UI.
- Semua ralat domain/tak sah: `throw new Error('Error')`; UI menangkap dan memapar tepat `Error`.
- `formatNumber(x)`: `Number(x.toPrecision(12))` kemudian `String(...)`; `-0` → `"0"`; `!Number.isFinite(x)` → throw.
- Trig dalam radian sahaja; UI melabel `RAD`. UI Bahasa Melayu ringkas (label butang kekal simbol).
- `%` = paparan semasa ÷ 100.
- Ujian: `node --test calc.test.js` dari root repo.

## Review Focus

1. Keputusan melebihi had (contoh `exp(1000)`, `multiply(1e308, 10)`) → `Error`, bukan `"Infinity"`. (Diuji dalam Task 1.)
2. Tekan `=` berulang kali mengulang operasi terakhir dengan operand terakhir: `2 + 3 = =` → `8`. (Task 3.)
3. Negatif melalui `±` bersama operasi binari: `5 ± + 3 =` → `-2`; dan `-` selepas operator (`3 * -2 =` → `-6`). (Task 3.)
4. Teks vektor: ruang berganda, koma di hujung, token bukan nombor; `softmax` satu elemen → `[1]`. (Task 2.)
5. Paparan: `-0` → `"0"`, nombor sangat besar/kecil → notasi eksponen, `0.1 + 0.2` → `"0.3"`. (Task 1.)

---

### Task 1: Logik teras — pemformatan, aritmetik, fungsi saintifik

**Files:**
- Create: `calc.js`
- Create: `calc.test.js`

**Interfaces:**
- Produces (semua di bawah `Calc` dalam `calc.js`):
  - `formatNumber(x: number) -> string`
  - `add(a, b)`, `subtract(a, b)`, `multiply(a, b)`, `divide(a, b)`, `power(a, b) -> number`
  - `negate(x)`, `percent(x)`, `sin(x)`, `cos(x)`, `tan(x)`, `log10(x)`, `ln(x)`, `exp(x)`, `squareRoot(x) -> number`
  - `PI = Math.PI`, `E = Math.E`

- [ ] **Step 1: Tulis ujian yang gagal dalam `calc.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const calc = require('./calc.js');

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
```

- [ ] **Step 2: Jalankan ujian, pastikan gagal**

Run: `node --test calc.test.js`
Expected: FAIL — `Cannot find module './calc.js'`

- [ ] **Step 3: Implement `calc.js`**

Helper dalaman `finite(n)`: kalau `!Number.isFinite(n)` throw `new Error('Error')`, selain itu pulangkan `n`. Setiap operasi binari/unari memulangkan `finite(hasil)`. `divide` memulangkan `finite(a / b)` (1/0 → Infinity → throw). `log10`/`ln`/`squareRoot` semak domain dulu (`x <= 0` / `x < 0`) sebelum mengira. `formatNumber` guna `String(Number(finite(x).toPrecision(12)))`.

Hujung fail: `globalThis.Calc = Calc; if (typeof module !== 'undefined') module.exports = Calc;`

- [ ] **Step 4: Jalankan ujian, pastikan lulus**

Run: `node --test calc.test.js`
Expected: PASS, semua ujian hijau

- [ ] **Step 5: Commit**

```bash
git add calc.js calc.test.js
git commit -m "feat: logik teras kalkulator (aritmetik, saintifik, pemformatan)"
```

---

### Task 2: Pembantu NN — sigmoid, dot, softmax, parseVector

**Files:**
- Modify: `calc.js`
- Modify: `calc.test.js`

**Interfaces:**
- Consumes: `finite` helper dari Task 1.
- Produces:
  - `parseVector(text: string) -> number[]` (throw `Error` jika kosong atau ada token bukan nombor)
  - `sigmoid(x: number) -> number`
  - `dot(a: number[], b: number[]) -> number` (throw jika panjang berbeza atau kosong)
  - `softmax(xs: number[]) -> number[]` (throw jika kosong; tolak `Math.max(...xs)` sebelum `exp`)

- [ ] **Step 1: Tambah ujian yang gagal dalam `calc.test.js`**

```js
const closeTo = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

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
```

- [ ] **Step 2: Jalankan ujian, pastikan gagal**

Run: `node --test calc.test.js`
Expected: FAIL — `calc.sigmoid is not a function`

- [ ] **Step 3: Implement dalam `calc.js`**

`parseVector`: `text.split(/[\s,]+/).filter(Boolean)`, setiap token `Number(t)` mesti `Number.isFinite`, pulangkan array. `softmax`: `m = Math.max(...xs)`, `exps = xs.map(v => Math.exp(v - m))`, `sum = exps.reduce(...)`, pulangkan `exps.map(e => e / sum)`.

- [ ] **Step 4: Jalankan ujian, pastikan lulus**

Run: `node --test calc.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add calc.js calc.test.js
git commit -m "feat: pembantu NN (sigmoid, dot, softmax) dan parseVector"
```

---

### Task 3: State machine kalkulator — `createCalculator()`

**Files:**
- Modify: `calc.js`
- Modify: `calc.test.js`

**Interfaces:**
- Consumes: semua fungsi Task 1, `formatNumber`, `sigmoid` dari Task 2.
- Produces: `createCalculator() -> { press(key: string): string, getDisplay(): string }`

Keys yang diterima: `'0'`-`'9'`, `'.'`, `'+'`, `'-'`, `'*'`, `'/'`, `'POW'`, `'='`, `'C'`, `'BACK'`, `'NEG'`, `'PCT'`, `'PI'`, `'E'`, `'SQRT'`, `'LOG'`, `'LN'`, `'EXP'`, `'SIN'`, `'COS'`, `'TAN'`, `'SIGMOID'`.

Peraturan tingkah laku (setiap satu wajib, semua diuji):
- Paparan awal `'0'`. `press(key)` memulangkan dan menyimpan paparan terbaru.
- Digit menambah pada entri semasa; selepas `'='` atau hasil unari/binari, digit seterusnya mula entri baru. `'0'` diikuti digit menggantikan `'0'`.
- `'.'` sekali sahaja per entri; `'.'` pada entri kosong → `'0.'`.
- `'BACK'` buang aksara terakhir entri; tinggal satu aksara → `'0'`.
- `'NEG'` tukar tanda nombor yang sedang dipapar; `'NEG'` selepas operator (entri kosong) mula entri `'-'`.
- `'PCT'` → nilai semasa ÷ 100.
- Unari (`SQRT` `LOG` `LN` `EXP` `SIN` `COS` `TAN` `SIGMOID`) dikira serta-merta atas nilai semasa; jika ada operasi binari tergantung, operand kirinya dikekalkan.
- Binari (`+ - * / POW`): jika ada operasi tergantung, kira `acc <op> nilai semasa` dahulu; simpan hasil sebagai `acc`, tukar operator. Papar hasil (jadi entri dikosongkan, digit seterusnya mula baru).
- `'='`: kira operasi tergantung; simpan `lastOp` + `lastOperand`. `'='` berulang tanpa operasi tergantung mengulang `lastOp` dengan `lastOperand` (`2 + 3 = =` → `'8'`). `'='` tanpa apa-apa → paparan tak berubah.
- Ralat (bahagi sifar, domain, `Infinity`) → paparan `'Error'`, state ralat. Semasa ralat: `'C'` reset ke `'0'`, digit mula entri baru, semua kekunci lain kekal `'Error'`.
- `'C'` reset semua termasuk `lastOp`.

- [ ] **Step 1: Tambah ujian yang gagal dalam `calc.test.js`**

```js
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
```

- [ ] **Step 2: Jalankan ujian, pastikan gagal**

Run: `node --test calc.test.js`
Expected: FAIL — `calc.createCalculator is not a function`

- [ ] **Step 3: Implement `createCalculator()` dalam `calc.js`**

State: `entry` (string|null), `acc` (number|null), `op` (string|null), `error` (bool), `fresh` (bool, true sebaik sahaja hasil dipapar). `applyOp(op, a, b)` memetakan `'+' '-' '*' '/' 'POW'` kepada fungsi Task 1 dan membalut dalam try/catch → `'Error'`. Senarai unari: `SQRT→squareRoot`, `LOG→log10`, `LN→ln`, `EXP→exp`, `SIN/COS/TAN→sin/cos/tan`, `SIGMOID→sigmoid`. Nilai semasa semasa `press` = `entry !== null ? Number(entry) : lastDisplayedValue`.

- [ ] **Step 4: Jalankan ujian, pastikan lulus**

Run: `node --test calc.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add calc.js calc.test.js
git commit -m "feat: state machine kalkulator (createCalculator) dengan ujian aliran"
```

---

### Task 4: UI `index.html` + README

**Files:**
- Create: `index.html`
- Create: `README.md`

**Interfaces:**
- Consumes: `createCalculator()`, `press(key)`, `parseVector`, `dot`, `softmax`, `formatNumber` dari `Calc` (global selepas `<script src="calc.js"></script>`).

- [ ] **Step 1: Cipta `index.html`**

Kandungan wajib:
- `<meta name="viewport" content="width=device-width, initial-scale=1">`, tajuk `Kalkulator`, label kecil `RAD` (radian) di atas paparan.
- Paparan besar (`id="display"`, teks asal `0`), grid butang dengan `data-key="..."` sepadan dengan senarai keys Task 3 (label `xʸ` untuk `POW`, `±` untuk `NEG`, `⌫` untuk `BACK`, `%` untuk `PCT`, `π` untuk `PI`). Susun atur cadangan:
  - Baris 1: `C BACK NEG PCT`
  - Baris 2: `PI E SQRT LOG LN EXP`
  - Baris 3: `SIN COS TAN POW`
  - Baris 4-7: `7 8 9 /` · `4 5 6 *` · `1 2 3 -` · `0 . = +`
- Butang sekurang-kurangnya 44px tinggi; CSS inline dalam `<head>`; tiada fail luaran selain `calc.js`.
- Panel "Pembantu NN": input teks `id="va"` (vektor a) + input `id="vb"` (vektor b) + butang `dot`; input `id="vs"` + butang `softmax`; `id="nn-result"` untuk output. Handler: `try { ... } catch { 'Error' }`; `dot` → `formatNumber(dot(parseVector(va), parseVector(vb)))`; `softmax` → `softmax(parseVector(vs)).map(formatNumber).join(', ')`. Placeholder contoh: `1, 2, 3`.
- Glue: `const calc = Calc.createCalculator();` klik butang → `display.textContent = calc.press(btn.dataset.key)`.

- [ ] **Step 2: Cipta `README.md`**

Bahagian: Apa ini (2 baris) · Cara guna (buka `index.html` dalam browser) · Cara jalankan ujian (`node --test calc.test.js`) · Senarai kekunci · Nota `%` = ÷100 dan trig dalam radian · Pautan ke `docs/superpowers/specs/2026-12-27-simple-calculator-design.md`.

- [ ] **Step 3: Sahkan**

Run: `node --test calc.test.js` → semua PASS.
Buka `index.html` dalam browser: `2 + 3 =` papar `5`; `9 SQRT` papar `3`; `50 %` papar `0.5`; `1 / 0 =` papar `Error`; dot `1,2,3` × `4,5,6` → `32`; softmax `1, 2, 3` → `0.0900305731704, 0.244728471055, 0.665240955775`; tiada error console.

- [ ] **Step 4: Commit**

```bash
git add index.html README.md
git commit -m "feat: UI kalkulator satu halaman + README"
```

---

## Nota susunan

Task 1 → 2 → 3 → 4 (setiap satu bergantung pada `Calc` dari task sebelumnya). Semua task kecil; setiap satu berakhir dengan commit sendiri.
