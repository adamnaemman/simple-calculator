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

  // --- State machine kalkulator ---
  const DIGITS = '0123456789';
  const BINARY_OPS = {
    '+': add,
    '-': subtract,
    '*': multiply,
    '/': divide,
    POW: power,
  };
  const CONSTANTS = {
    PI: Math.PI,
    E: Math.E,
  };
  const UNARY_OPS = {
    SQRT: squareRoot,
    LOG: log10,
    LN: ln,
    EXP: exp,
    SIN: sin,
    COS: cos,
    TAN: tan,
    SIGMOID: sigmoid,
  };

  function createCalculator() {
    let entry = null;       // entri digit semasa (string) atau null
    let acc = null;         // operand kiri operasi binari tergantung
    let op = null;          // operator binari tergantung
    let lastOp = null;      // untuk '=' berulang
    let lastOperand = null;
    let error = false;      // state ralat
    let errorLock = false;  // kekunci lain semasa ralat -> kekal Error hingga 'C'
    let fresh = false;      // hasil baru dipapar; digit seterusnya mula entri baru
    let opPending = false;  // operator binari menunggu operand (belum ada operand baharu)
    let display = '0';
    let exact = null;       // nilai penuh di sebalik display (bukan teks 12 digit)

    const reset = () => {
      entry = null;
      acc = null;
      op = null;
      lastOp = null;
      lastOperand = null;
      error = false;
      errorLock = false;
      fresh = false;
      opPending = false;
      display = '0';
      exact = null;
    };

    const setError = () => {
      entry = null;
      acc = null;
      op = null;
      lastOp = null;
      lastOperand = null;
      error = true;
      errorLock = false;
      fresh = false;
      opPending = false;
      display = ERROR;
      exact = null;
    };

    // Nilai semasa: entri yang ditaip, nilai tepat hasil terakhir, atau nilai yang dipapar.
    const currentValue = () => {
      if (entry !== null) return Number(entry);
      if (exact !== null) return exact;
      return Number(display);
    };

    // Papar hasil dan kosongkan entri (digit seterusnya mula entri baru).
    const show = (value) => {
      display = formatNumber(value);
      entry = null;
      fresh = true;
      exact = value;
    };

    const applyBinary = (o, a, b) => {
      const fn = BINARY_OPS[o];
      if (!fn) throw new Error(ERROR);
      return fn(a, b);
    };

    const pressDigit = (d) => {
      opPending = false;
      if (fresh || entry === null) {
        entry = d;
        fresh = false;
      } else if (entry === '0') {
        entry = d;
      } else {
        entry += d;
      }
      display = entry;
    };

    const pressDot = () => {
      opPending = false;
      if (fresh || entry === null) {
        entry = '0.';
        fresh = false;
      } else if (entry === '-') {
        entry = '-0.';
      } else if (!entry.includes('.')) {
        entry += '.';
      }
      display = entry;
    };

    const pressBack = () => {
      if (entry === null) return; // tiada entri untuk dipadam
      let s = entry.slice(0, -1);
      if (s === '' || s === '-') s = '0';
      entry = s;
      display = entry;
    };

    const pressNeg = () => {
      if (entry === null) {
        if (op !== null) {
          // selepas operator: mula entri negatif
          entry = '-';
          fresh = false;
          opPending = false;
          display = '-';
          return;
        }
        // hasil/awal: tukar tanda nilai yang dipapar, kekal sebagai hasil
        const negated = negate(currentValue());
        display = formatNumber(negated);
        exact = negated;
        fresh = true;
        return;
      }
      if (entry === '-') {
        // 'NEG' berganda selepas operator: buang entri kosong, kembali ke acc/0
        entry = null;
        fresh = false;
        display = acc !== null ? formatNumber(acc) : '0';
        exact = acc;
        return;
      }
      if (entry === '0') return; // elak '-0'
      entry = entry.startsWith('-') ? entry.slice(1) : '-' + entry;
      display = entry;
    };

    // Pemalar (PI, E): isi entri dengan nilai penuh; acc/op tergantung dikekalkan.
    const pressConstant = (value) => {
      entry = String(value);
      fresh = false;
      opPending = false;
      display = formatNumber(value);
    };

    const pressUnary = (key) => {
      show(UNARY_OPS[key](currentValue())); // acc/op dikekalkan
      opPending = false;
    };

    const pressBinary = (key) => {
      if (acc !== null && op !== null && !opPending) {
        acc = applyBinary(op, acc, currentValue());
        show(acc);
      } else if (acc === null || op === null) {
        acc = currentValue();
        display = formatNumber(acc);
        entry = null;
        exact = acc;
        fresh = true;
      }
      // else: operator pending dengan acc sedia ada dan tiada operand baharu ->
      // ganti operator sahaja, jangan kira acc dengan dirinya sendiri (F3).
      op = key;
      opPending = true;
    };

    const pressEquals = () => {
      if (op !== null && acc !== null) {
        const rhs = currentValue();
        const result = applyBinary(op, acc, rhs);
        lastOp = op;
        lastOperand = rhs;
        op = null;
        opPending = false;
        acc = null;
        show(result);
        return;
      }
      if (lastOp !== null && lastOperand !== null) {
        // '=' berulang: ulang operasi terakhir dengan operand terakhir
        show(applyBinary(lastOp, currentValue(), lastOperand));
      }
    };

    function handle(key) {
      if (error) {
        if (key === 'C') {
          reset();
          return;
        }
        if (DIGITS.includes(key) && !errorLock) {
          // digit terus selepas ralat: entri baru
          error = false;
          errorLock = false;
          entry = key;
          fresh = false;
          display = entry;
          return;
        }
        errorLock = true;
        display = ERROR;
        return;
      }

      if (DIGITS.includes(key)) return pressDigit(key);
      if (key === '.') return pressDot();
      if (key === 'C') return reset();
      if (key === 'BACK') return pressBack();
      if (key === 'NEG') return pressNeg();
      if (key === 'PCT') return show(percent(currentValue()));
      if (key === '=') return pressEquals();
      if (Object.prototype.hasOwnProperty.call(CONSTANTS, key)) return pressConstant(CONSTANTS[key]);
      if (Object.prototype.hasOwnProperty.call(BINARY_OPS, key)) return pressBinary(key);
      if (Object.prototype.hasOwnProperty.call(UNARY_OPS, key)) return pressUnary(key);
      // kunci tidak dikenali: abaikan
    }

    function press(key) {
      try {
        handle(typeof key === 'string' ? key : String(key));
      } catch (e) {
        setError();
      }
      return display;
    }

    return {
      press,
      getDisplay: () => display,
      getState: () => ({ display, acc, op, error }),
    };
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
    createCalculator,
  };
})();

globalThis.Calc = Calc;
if (typeof module !== 'undefined') module.exports = Calc;
