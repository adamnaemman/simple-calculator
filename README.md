# Kalkulator

Kalkulator saintifik satu halaman: UI dalam `index.html`, semua logik dalam `calc.js`
(tanpa dependency, tanpa build step, jalan offline).

## Apa ini

Kalkulator saintifik satu halaman (`index.html`) untuk desktop dan telefon, dengan
kekunci `σ` (sigmoid) dan pembantu neural-network (`dot`, `softmax`) dalam panel
"Pembantu NN". Semua logik tulen ada dalam `calc.js`, jadi ia boleh diuji dengan
`node --test`.

## Cara guna

Buka `index.html` terus dalam browser (double-click fail, atau `file:///.../index.html`).
Tiada rangkaian, tiada pemasangan, tiada `package.json`.

## Cara jalankan ujian

Perlu Node 24 (test runner terbina dalam):

```bash
node --test calc.test.js
```

## Senarai kekunci

| Kekunci | `data-key` | Fungsi |
|---|---|---|
| `0`-`9`, `.` | `0`-`9`, `.` | Masukkan nombor / titik perpuluhan |
| `+` `−` `×` `÷` | `+` `-` `*` `/` | Operasi binari |
| `=` | `=` | Kira; tekan berulang mengulang operasi terakhir |
| `C` | `C` | Kosongkan semua |
| `⌫` | `BACK` | Padam satu digit |
| `±` | `NEG` | Tukar tanda |
| `%` | `PCT` | Paparan semasa ÷ 100 |
| `π`, `e` | `PI`, `E` | Pemalar |
| `√` | `SQRT` | Punca kuasa dua |
| `xʸ` | `POW` | Kuasa |
| `log`, `ln`, `exp` | `LOG`, `LN`, `EXP` | Log asas 10, log asli, eˣ |
| `sin`, `cos`, `tan` | `SIN`, `COS`, `TAN` | Trigonometri |
| `σ` | `SIGMOID` | Sigmoid, σ(x) = 1 / (1 + e⁻ˣ); cth. `0` → `0.5` |
| `dot` (panel NN) | — | Hasil darab titik dua vektor, cth. `1, 2, 3` · `4, 5, 6` → `32` |
| `softmax` (panel NN) | — | Vektor softmax, cth. `1, 2, 3` → `0.0900305731704, 0.244728471055, 0.665240955775` |

Vektor ditaip sebagai senarai nombor dipisah koma atau ruang dalam medan teks panel
"Pembantu NN" (papan kekunci penuh, jadi koma, ruang dan `-` boleh ditaip).
`Calc.sigmoid(x)` ada dalam API `calc.js` dan juga pada kekunci `σ`.

Ralat (bahagi dengan sifar, input tidak sah, nilai terlalu besar) dipapar sebagai `Error`;
tekan `C` atau taip digit untuk mula semula.

## Nota

- `%` bermaksud paparan semasa ÷ 100 (`50` → `0.5`), bukan peratus dua-operand.
- Trigonometri dalam **radian** sahaja — paparan melabel `RAD`.

## Reka bentuk

Spesifikasi: [`docs/superpowers/specs/2026-12-27-simple-calculator-design.md`](docs/superpowers/specs/2026-12-27-simple-calculator-design.md)

Reka bentuk neumorphism cerah: [docs/superpowers/specs/2026-12-27-neumorphism-cerah-design.md](docs/superpowers/specs/2026-12-27-neumorphism-cerah-design.md)
