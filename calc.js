// Logik teras kalkulator saintifik. Classic script + guard CommonJS.
// Semua ralat domain/tak sah: throw new Error('Error').

const Calc = (() => {
  const ERROR = 'Error';

  function finite(n) {
    if (!Number.isFinite(n)) throw new Error(ERROR);
    return n;
  }

  function formatNumber(x) {
    const n = finite(x);
    const s = String(Number(n.toPrecision(12)));
    return s === '-0' ? '0' : s;
  }

  // --- Aritmetik binari ---
  function add(a, b) {
    return finite(a + b);
  }

  function subtract(a, b) {
    return finite(a - b);
  }

  function multiply(a, b) {
    return finite(a * b);
  }

  function divide(a, b) {
    return finite(a / b);
  }

  function power(a, b) {
    return finite(Math.pow(a, b));
  }

  // --- Unari ---
  function negate(x) {
    return finite(-x);
  }

  function percent(x) {
    return finite(x / 100);
  }

  // --- Saintifik (radian) ---
  function sin(x) {
    return finite(Math.sin(x));
  }

  function cos(x) {
    return finite(Math.cos(x));
  }

  function tan(x) {
    return finite(Math.tan(x));
  }

  function log10(x) {
    if (x <= 0) throw new Error(ERROR);
    return finite(Math.log10(x));
  }

  function ln(x) {
    if (x <= 0) throw new Error(ERROR);
    return finite(Math.log(x));
  }

  function exp(x) {
    return finite(Math.exp(x));
  }

  function squareRoot(x) {
    if (x < 0) throw new Error(ERROR);
    return finite(Math.sqrt(x));
  }

  // --- Pembantu neural network ---
  function sigmoid(x) {
    finite(x);
    return finite(1 / (1 + Math.exp(-x)));
  }

  function dot(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) {
      throw new Error(ERROR);
    }
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      sum += a[i] * b[i];
    }
    return finite(sum);
  }

  function softmax(xs) {
    if (!Array.isArray(xs) || xs.length === 0) throw new Error(ERROR);
    const vals = xs.map((v) => finite(v));
    const m = Math.max(...vals);
    const exps = vals.map((v) => Math.exp(v - m));
    const sum = exps.reduce((acc, e) => acc + e, 0);
    return exps.map((e) => finite(e / sum));
  }

  function parseVector(text) {
    if (typeof text !== 'string') throw new Error(ERROR);
    const tokens = text.split(/[\s,]+/).filter(Boolean);
    if (tokens.length === 0) throw new Error(ERROR);
    return tokens.map((t) => {
      const n = Number(t);
      if (!Number.isFinite(n)) throw new Error(ERROR);
      return n;
    });
  }

  return {
    PI: Math.PI,
    E: Math.E,
    formatNumber,
    add,
    subtract,
    multiply,
    divide,
    power,
    negate,
    percent,
    sin,
    cos,
    tan,
    log10,
    ln,
    exp,
    squareRoot,
    sigmoid,
    dot,
    softmax,
    parseVector,
  };
})();

globalThis.Calc = Calc;
if (typeof module !== 'undefined') module.exports = Calc;
