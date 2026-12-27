# Rupa Neumorphism Cerah — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ganti gaya kalkulator sehalaman kepada neumorphism cerah (token + bayang + state butang) tanpa mengubah tingkah laku atau DOM hooks.

**Architecture:** Semua perubahan dalam `index.html` sahaja: ganti blok `<style>` dengan token dari design doc, dan tambah class `fn` pada 15 butang fungsi. `calc.js` dan `calc.test.js` tidak disentuh; 19 ujian mesti kekal lulus.

**Tech Stack:** HTML + CSS vanilla (tiada build, tiada dependency, offline), Node 24 `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-27-neumorphism-cerah-design.md`

## Global Constraints

- Offline penuh: tiada Google Fonts, CDN, atau fail rangkaian. Kekalkan font stack `system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`.
- Jangan ubah `data-key`, id (`display`, `va`, `vb`, `vs`, `dot`, `softmax`, `nn-result`, `nn-title`), class `op`/`eq`/`k4`, `role="group"`, `aria-live`, `aria-label`, atau struktur HTML selain tambah class `fn`.
- `calc.js` dan `calc.test.js`: tiada perubahan.
- Nilai token mesti sama persis dengan jadual "Keputusan reka bentuk" dalam spec.
- Teks ≥ 4.5:1 kontras (nilai disemak dalam spec).

## Review Focus

- Skrin 375px: grid 12 kolum (`exp`, `xʸ`, `log`) tidak overflow mendatar — semak screenshot 375px.
- State `:active`: butang tidak bergeser layout atau bertukar warna biru (peraturan lama buang); semak `scale(.99)` dan inset.
- Fokus keyboard: outline 2px `#2563EB` offset 3px kelihatan pada semua butang dan tidak dipotong `overflow` — tab melalui halaman dalam semakan visual.
- `prefers-reduced-motion`: transisi dimatikan — semak blok media ada dalam CSS.
- Paparan `Error` (dari `calc.js`) masih boleh dibaca — ia guna `--text` (10.16:1).

---

### Task 1: Gaya neumorphism dalam `index.html`

**Files:**
- Modify: `index.html` (blok `<style>` dan atribut `class` butang fungsi)

**Interfaces:**
- Consumes: struktur DOM sedia ada (`data-key`, class `op`/`eq`/`k4`, panel `.nn`).
- Produces: class baru `.fn` pada butang fungsi; token CSS `--bg`, `--text`, `--muted`, `--op-text`, `--accent`, `--on-accent`, `--r`, `--shadow-dark`, `--shadow-light`.

- [ ] **Step 1: Ganti blok `:root` dalam `<style>`**

```css
:root {
  --bg: #E0E5EC;
  --text: #2B3240;
  --muted: #4A5568;
  --op-text: #9A3412;
  --accent: #C2410C;
  --on-accent: #FFFFFF;
  --r: 16px;
  --shadow-dark: rgba(163, 177, 198, 0.60);
  --shadow-light: rgba(255, 255, 255, 0.90);
}
```

- [ ] **Step 2: Kemas kini peraturan body, `.rad`, `#display`, `.keys`**

`body`: kekal `min-height: 100vh; padding: 16px; font-family` sedia ada; tukar `background: var(--bg); color: var(--text);` sahaja.
`main`: kekal `max-width: 420px; margin: 0 auto; display: flex; flex-direction: column;` tukar `gap: 14px`.

```css
.rad { font-size: 0.72rem; letter-spacing: 0.14em; color: var(--muted); text-align: right; padding-right: 6px; }
#display {
  min-height: 76px; display: flex; align-items: center; justify-content: flex-end;
  padding: 14px 18px; background: var(--bg); border: 0; border-radius: var(--r);
  box-shadow: inset 5px 5px 10px var(--shadow-dark), inset -5px -5px 10px var(--shadow-light);
  font-size: 2.1rem; font-variant-numeric: tabular-nums; line-height: 1.2;
  text-align: right; overflow-x: auto; white-space: nowrap;
}
.keys { display: grid; grid-template-columns: repeat(12, 1fr); gap: 12px; }
.keys button { grid-column: span 3; }
.keys button.k4 { grid-column: span 4; }
```

- [ ] **Step 3: Ganti semua peraturan `button`**

```css
button {
  min-height: 54px; padding: 6px 4px; border: 0; border-radius: var(--r);
  background: var(--bg); color: var(--text); font: inherit; font-size: 1.1rem; line-height: 1.2;
  cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
  box-shadow: 5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light);
  transition: box-shadow 150ms ease, transform 150ms ease, color 150ms ease;
}
button.op { background: var(--bg); color: var(--op-text); font-weight: 600; }
button.fn { font-size: 0.9rem; color: var(--muted); }
button.eq {
  background: var(--accent); color: var(--on-accent); font-weight: 700;
  box-shadow: 5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light),
              inset 0 1px 0 rgba(255,255,255,0.25);
}
button:hover { box-shadow: 6px 6px 12px var(--shadow-dark), -6px -6px 12px var(--shadow-light); }
button:active {
  box-shadow: inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light);
  transform: scale(0.99);
}
button.eq:active {
  box-shadow: inset 4px 4px 8px rgba(0,0,0,0.25), inset -2px -2px 6px rgba(255,255,255,0.15);
}
button:focus-visible { outline: 2px solid #2563EB; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { button { transition: none; } }
```

Ini menggantikan peraturan lama `button:hover { filter: brightness(1.2); }` dan `button:active` biru — kedua-duanya mesti dibuang.

- [ ] **Step 4: Kemas kini panel `.nn`, input, dan hasil**

```css
.nn {
  margin-top: 4px; padding: 16px; background: var(--bg); border: 0; border-radius: var(--r);
  display: grid; gap: 12px;
  box-shadow: 5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light);
}
.nn h2 { margin: 0; font-size: 0.95rem; font-weight: 600; }
.nn .field { display: grid; gap: 6px; }
.nn label, .nn .label { font-size: 0.82rem; color: var(--muted); }
.nn input[type="text"] {
  width: 100%; min-height: 46px; padding: 8px 12px; background: var(--bg); color: var(--text);
  border: 0; border-radius: 12px; font: inherit; font-variant-numeric: tabular-nums;
  box-shadow: inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light);
}
.nn input[type="text"]:focus-visible { outline: 2px solid #2563EB; outline-offset: 2px; }
.nn button { width: 100%; font-size: 0.95rem; }
.nn-result {
  min-height: 46px; display: flex; align-items: center; padding: 8px 12px; background: var(--bg);
  border: 0; border-radius: 12px; font-variant-numeric: tabular-nums;
  box-shadow: inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light);
  overflow-x: auto; white-space: nowrap;
}
```

- [ ] **Step 5: Tambah class `fn` pada 15 butang fungsi dalam HTML**

Butang `C`, `⌫`, `±`, `%`, `π`, `e`, `√`, `log`, `ln`, `exp`, `xʸ`, `σ`, `sin`, `cos`, `tan` — tambah `class="fn"`; bagi `sin`/`cos`/`tan` jadi `class="fn k4"`. Jangan ubah `data-key`, `aria-label`, atau butang nombor/op/eq.

- [ ] **Step 6: Jalankan ujian**

Run: `node --test calc.test.js`
Expected: `pass 19`, `fail 0`.

- [ ] **Step 7: Semak visual + fokus**

Buka `index.html` dalam headless browser pada 375×812 dan 1280×800; ambil screenshot. Semak: display tenggelam (inset), butang timbul, hanya `=` berwarna oren, tiada overflow mendatar, `display` menunjukkan `0`. Tekan Tab 3 kali dan sahkan outline biru kelihatan. Semak blok `@media (prefers-reduced-motion: reduce)` wujud dengan `grep -n "prefers-reduced-motion" index.html`.

- [ ] **Step 8: Semak kontras**

Run skrip Python: kira nisbah kontras #2B3240/#E0E5EC, #4A5568/#E0E5EC, #9A3412/#E0E5EC, #FFFFFF/#C2410C, #2563EB/#E0E5EC.
Expected: ≥ 4.5 untuk empat yang pertama (10.16, 5.94, 5.77, 5.18); ≥ 3.0 untuk fokus (4.08).

- [ ] **Step 9: Commit**

```bash
git add -- index.html
git commit -m "style: rupa neumorphism cerah untuk kalkulator" -- index.html
```

### Task 2: Kemas repo (`.gitignore` + README)

**Files:**
- Create/Modify: `.gitignore`
- Modify: `README.md` (bahagian "Reka bentuk")

**Interfaces:**
- Consumes: design doc dari Task 0 (doc sedia ada dalam `docs/superpowers/specs/`).
- Produces: tiada untuk task lain.

- [ ] **Step 1:** Tulis `.gitignore` dengan satu baris: `.superpowers/`
- [ ] **Step 2:** Dalam `README.md`, di bawah `## Reka bentuk`, tambah baris: `Reka bentuk neumorphism cerah: [docs/superpowers/specs/2026-12-27-neumorphism-cerah-design.md](docs/superpowers/specs/2026-12-27-neumorphism-cerah-design.md)`
- [ ] **Step 3:** Run `git status --short` → expected: hanya `.gitignore` dan `README.md` berubah; `.superpowers/` tidak lagi dipapar.
- [ ] **Step 4: Commit**

```bash
git add -- .gitignore README.md
git commit -m "docs: gitignore .superpowers dan pautan design doc dalam README" -- .gitignore README.md
```
