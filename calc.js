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
  };
})();

globalThis.Calc = Calc;
if (typeof module !== 'undefined') module.exports = Calc;
