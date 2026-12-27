# Simple Calculator — Rupa Neumorphism Cerah (ringkas)

Tarikh: 2026-12-27
Status: untuk kelulusan
Mockup yang diluluskan: `.superpowers/brainstorm/1681-1798367490/content/01-neumorphism-cerah.html`

## Niat dan sebab

Kalkulator dah berfungsi (19 ujian lulus, PR #1). Naik taraf **rupa sahaja** —
gaya neumorphism cerah yang dipilih dari UI/UX Pro Max — supaya nampak kemas,
tanpa menyentuh tingkah laku, markup hooks, atau fail ujian.

## Matlamat

- Rupa sepadan dengan mockup yang diluluskan (latar #E0E5EC, butang timbul,
  paparan tenggelam, satu aksen oren pada `=`).
- `node --test calc.test.js` kekal 19/19 hijau; `data-key` dan id sedia ada
  tidak berubah.
- Kontras teks ≥ 4.5:1; fokus keyboard kelihatan; `prefers-reduced-motion`
  dihormati.

## Bukan-matlamat

- Tiada ciri baharu (sejarah, memori, keyboard shortcuts), tiada perubahan
  `calc.js` atau `calc.test.js`, tiada perubahan susun atur (grid 12 kolum dan
  kekunci `k4` kekal).

## Anti-matlamat

- Gagal jika rupa jadi kurang boleh dibaca (kontras jatuh bawah 4.5:1) atau
  jika perubahan markup memutuskan `data-key` / event listener.

## Kekangan

- Offline penuh, tiada rangkaian: tiada Google Fonts atau CDN. Font kekal
  stack system-ui. Semua CSS dalam blok `<style>` `index.html`.

## Pendekatan

| Pilihan | Trade-off | Keputusan |
|---|---|---|
| A. Tulis semula blok `<style>` dalam `index.html`, DOM kekal | Paling rendah risiko; rupa kekal dalam satu fail | **Dipilih** |
| B. CSS berasingan `styles.css` | Tambah fail + `<link>` tanpa faedah nyata untuk fail 232 baris | Ditolak |
| C. Bina semula markup "badan kalkulator" | Lebih objek fizikal, tapi ~3x masa dan risiko pemasangan event | Ditolak (boleh kemudian) |

## Keputusan reka bentuk (token dari mockup)

| Token / elemen | Nilai | Kontras |
|---|---|---|
| Latar `--bg` | `#E0E5EC` | — |
| Teks `--text` | `#2B3240` | 10.16:1 |
| Teks malap `--muted` (label, `fn`) | `#4A5568` | 5.94:1 |
| Operand oren `--op-text` | `#9A3412` | 5.77:1 |
| Butang `=` (`--accent` / `--on-accent`) | `#C2410C` / `#FFFFFF` | 5.18:1 |
| Cincin fokus | `2px solid #2563EB`, offset 3px | 4.08:1 (non-teks, ≥3:1) |
| Bayang gelap / cerah | `rgba(163,177,198,.60)` / `rgba(255,255,255,.90)` | — |
| Timbul (butang, panel NN) | `5px 5px 10px dark, -5px -5px 10px light` | — |
| Tenggelam (display, input, hasil NN) | `inset 5px 5px 10px dark, inset -5px -5px 10px light` (input/hasil: 4/4/8) | — |
| Hover | `6px 6px 12px dark, -6px -6px 12px light` | — |
| Tekan | inset `4px 4px 8px dark, -4px -4px 8px light` + `scale(.99)` | — |
| Transisi | `box-shadow 150ms, transform 150ms, color 150ms`; tiada transisi jika reduced-motion | — |
| Radius | 16px (display, butang, panel), 12px (input, hasil) | — |
| Jarak | gap kekunci 12px, gap utama 14px, padding panel NN 16px | — |
| Saiz font | display `2.1rem` tabular-nums, butang `1.1rem`, `fn` `0.9rem`, label NN `0.82rem` | — |
| Tingkah laku lain | `min-height` butang 54px, display 76px, `:active` bg = `--bg` (bukan biru), `aria-live` dan `role=group` kekal; `#display` guna `justify-content: safe flex-end` (kanan bila muat, jatuh ke kiri bila melimpah supaya digit awal boleh dicapai) | — |

## Yang tinggal kepada pembina

- Ganti blok `<style>` `index.html` dengan token di atas; tambah class `fn`
  (jika perlu) pada butang fungsi tanpa ubah `data-key`; kekalkan class `op`,
  `eq`, `k4`, id, dan struktur HTML.
- `=` kekal satu-satunya butang berwarna; `:hover` tak boleh lari layout.
- Tambah `.superpowers/` ke `.gitignore` (fail mockup bukan produk).
- Kemas kini README bahagian "Reka bentuk" dengan pautan design doc ini.

## Cara verify

- `node --test calc.test.js` → 19/19 lulus.
- Screenshot 375px dan 1280px; banding dengan mockup (display inset, butang
  timbul, `=` oren, tiada overflow mendatar).
- Semak kontras dengan skrip (`text` 10.16, `muted` 5.94, `op` 5.77, `=` 5.18).
- Tab melalui papan kekunci: outline fokus kelihatan pada semua butang.
