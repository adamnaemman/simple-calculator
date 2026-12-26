# Simple Calculator — Design (ringkas)

Tarikh: 2026-12-27
Status: draf untuk kelulusan

## Niat dan sebab

Kalkulator saintifik untuk kegunaan sendiri (kalkulator fizikal selalu tertinggal),
yang juga berfungsi sebagai kenderaan untuk melihat workflow superpowers dari
hujung ke hujung: design doc → plan → TDD → review → verify → habiskan branch.
Oleh itu kriteria utama bukan lengkap, tetapi **kecil dan cepat**.

## Matlamat

- Satu halaman HTML yang dibuka terus dalam browser (double-click), desktop dan phone.
- Kalkulator asas: `+ − × ÷`, titik perpuluhan, `%`, `±`, clear, backspace, `=`.
- Saintifik: `sin cos tan` (radian), `log` (asas 10), `ln`, `exp`, `sqrt`, `x^y`, `π`, `e`.
- Pembantu NN: `sigmoid(x)`, `dot(a, b)`, `softmax([...])` — input vektor ditaip
  sebagai senarai nombor dipisah koma/space dalam satu medan teks.
- Logik pengiraan berasingan daripada DOM, diuji dengan `node --test` (Node 24 ada).

## Bukan-matlamat

- Tiada parser ekspresi penuh / kurungan bersarang.
- Tiada sejarah pengiraan, tiada memori (M+/M-), tiada tetapan DEG/RAD.
- Tiada kemasukan ke telefon sebagai app; tiada hosting/GitHub Pages dalam v1.
- Tiada rangkaian, tiada dependency, tiada build step.

## Anti-matlamat

- Gagal kalau jadi projek besar: kalau kerja melebihi beberapa fail kecil dan
  satu sesi, skop terlalu lebar untuk tujuannya.

## Kekangan

- Mesti jalan offline dengan membuka fail sahaja.
- Bahasa UI: Bahasa Melayu ringkas / simbol (butang matematik kekal simbol).
- Radian sahaja untuk trig — didokumenkan pada paparan.

## Pendekatan

| Pilihan | Trade-off | Keputusan |
|---|---|---|
| A. Satu fail HTML (+ fail logik JS berasingan untuk ujian) | Perlu buka fail/URL; tiada app icon | **Dipilih** — telefon + laptop, tiada install |
| B. CLI Python | Senang diuji, tapi tiada "kalkulator" di tangan | Ditolak |
| C. App desktop/Flutter | Setup berat untuk demo workflow | Ditolak |

## Keputusan yang telah dibuat

- Satu halaman `index.html` + `calc.js` (logik tulen, tiada DOM) + `calc.test.js`.
- `calc.js` ditulis sebagai classic script + guard CommonJS
  (`if (typeof module !== 'undefined') module.exports = ...`) supaya boleh
  dimuatkan dengan `<script src>` di `file://` dan boleh di-`require()` oleh
  `node --test` tanpa build step dan tanpa `package.json`.
- Pembundaran paparan: hasil dibundarkan untuk elak artifak floating point
  (contoh `0.1 + 0.2` dipapar `0.3`, bukan `0.30000000000000004`) — ke atas
  ~12 angka bererti, buang sifar di hujung.
- Makna `%`: tukar paparan semasa jadi perpuluhan (`50` → `0.5`). Tiada `%`
  dua-operand.
- Ralat (bahagi dengan sifar, input tidak sah) → paparan "Error".
- Kes ralat / kestabilan khusus yang mesti diuji:
  - `log(0)` → Error, `ln(0)` → Error
  - `sqrt(-1)` → Error
  - `dot(a, b)` dengan panjang tak sama → Error
  - `softmax([])` (kosong) → Error
  - `softmax` tolak `max(x)` dahulu sebelum `exp` (kestabilan berangka)
- Hasil `softmax`/`dot` dipaparkan sebagai senarai nombor; `sigmoid` sebagai nombor.

## Yang tinggal kepada pembina

- Susun atur grid butang, saiz, gaya (ringkas, boleh guna di skrin kecil).
- Bentuk API dalaman `calc.js` (nama fungsi, cara state disimpan).
- Liputan ujian terperinci untuk setiap operasi dan kes ralat.
