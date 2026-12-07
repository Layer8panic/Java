/* ===== Mini interprete Java didattico =====
   Sottoinsieme di Java per il Corso 1 (e base per i successivi):
   import, una classe con public static void main, metodi static, campi static,
   tipi int/long/double/float/char/boolean/byte/short/String/var, operatori, cast,
   System.out.print/println/printf, String.format, Scanner (nextInt, nextDouble, next, nextLine…),
   Math, Integer, Double, Character, metodi delle String, if/else, switch (anche con ->),
   while, do-while, for, break, continue.
   Come javac: controlla i tipi, le variabili non inizializzate, le conversioni con perdita di dati,
   il codice irraggiungibile e i return mancanti. Errori e avvisi spiegati in italiano.
   Esecuzione con generatori (input interattivo e modalità passo passo). */
const JAVA = (() => {
  'use strict';
  class CErr extends Error {
    constructor(line, col, msg, tip) { super(msg); this.line = line; this.col = col; this.tip = tip || ''; }
  }
  class RErr extends Error {
    // exc: nome completo dell'eccezione Java (vuoto = errore non catturabile, es. ciclo infinito); jmsg: il getMessage() di Java
    constructor(line, msg, tip, exc, jmsg) { super(msg); this.line = line; this.tip = tip || ''; this.exc = exc || ''; this.jmsg = jmsg === undefined ? null : jmsg; }
  }
  class Exit { constructor(code) { this.code = code; } }

  const PRIMS = ['int', 'long', 'double', 'float', 'char', 'boolean', 'byte', 'short'];
  const KEYWORDS = new Set(['abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'const', 'continue', 'default', 'do', 'double',
    'else', 'enum', 'extends', 'final', 'finally', 'float', 'for', 'goto', 'if', 'implements', 'import', 'instanceof', 'int', 'interface', 'long', 'native',
    'new', 'package', 'private', 'protected', 'public', 'return', 'short', 'static', 'strictfp', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws',
    'transient', 'try', 'void', 'volatile', 'while', 'true', 'false', 'null']);
  const TNAME = { int: 'int', long: 'long', double: 'double', float: 'float', char: 'char', boolean: 'boolean', byte: 'byte', short: 'short', String: 'String', void: 'void', Scanner: 'Scanner', null: 'null', out: 'System.out', instream: 'System.in' };
  const tn = t => TNAME[t] || (typeof t === 'string' && t.startsWith('exc:') ? t.slice(4) : t);

  /* ---------- utilità ---------- */
  function lev(a, b) {
    a = a.toLowerCase(); b = b.toLowerCase();
    const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
    const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function near(name, list) {
    let best = null, bd = 9;
    for (const c of list) {
      if (c === name) continue;
      const dd = c.toLowerCase() === name.toLowerCase() ? 0 : lev(name, c);
      const lim = name.length <= 4 ? 1 : 2;
      if (dd <= lim && dd < bd) { bd = dd; best = c; }
    }
    return best;
  }
  const RANK = { byte: 1, short: 2, char: 2, int: 3, long: 4, float: 5, double: 6 };
  const isNum = t => t in RANK;
  const isIntT = t => t === 'int' || t === 'long' || t === 'char' || t === 'short' || t === 'byte';
  /* Gerarchia delle eccezioni (nome semplice → superclasse) e pacchetto di appartenenza */
  const EXC = {
    Throwable: null, Exception: 'Throwable', Error: 'Throwable', RuntimeException: 'Exception', IOException: 'Exception', FileNotFoundException: 'IOException',
    ArithmeticException: 'RuntimeException', IllegalArgumentException: 'RuntimeException', NumberFormatException: 'IllegalArgumentException',
    IllegalStateException: 'RuntimeException', NullPointerException: 'RuntimeException', IndexOutOfBoundsException: 'RuntimeException',
    StringIndexOutOfBoundsException: 'IndexOutOfBoundsException', ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException',
    NoSuchElementException: 'RuntimeException', InputMismatchException: 'NoSuchElementException', UnsupportedOperationException: 'RuntimeException',
    ClassCastException: 'RuntimeException', IllegalFormatException: 'IllegalArgumentException', MissingFormatArgumentException: 'IllegalFormatException',
    IllegalFormatConversionException: 'IllegalFormatException', StackOverflowError: 'Error',
  };
  const EXC_PKG = { IOException: 'java.io', FileNotFoundException: 'java.io', NoSuchElementException: 'java.util', InputMismatchException: 'java.util', IllegalFormatException: 'java.util', MissingFormatArgumentException: 'java.util', IllegalFormatConversionException: 'java.util' };
  const fqn = x => (EXC_PKG[x] || 'java.lang') + '.' + x;
  const isSubExc = (a, b) => { for (let x = a; x; x = EXC[x]) if (x === b) return true; return false; };
  // eccezioni «controllate»: il compilatore obbliga a gestirle (catch) o dichiararle (throws)
  const isChecked = x => isSubExc(x, 'Exception') && !isSubExc(x, 'RuntimeException') || x === 'Throwable';
  const IO_T = ['BufferedReader', 'InputStreamReader'];
  const isRef = t => t === 'String' || t === 'Scanner' || t === 'null' || IO_T.includes(t) || (typeof t === 'string' && t.startsWith('exc:'));
  function promote(a, b) { // promozione numerica binaria
    if (a === 'double' || b === 'double') return 'double';
    if (a === 'float' || b === 'float') return 'float';
    if (a === 'long' || b === 'long') return 'long';
    return 'int';
  }
  // conversione per ampliamento (senza perdita), permessa in automatico
  function widens(from, to) {
    if (from === to) return true;
    if (!isNum(from) || !isNum(to)) return false;
    if (to === 'char') return false;
    if (from === 'char') return RANK[to] >= 3;
    if (to === 'short') return from === 'byte';
    return RANK[from] < RANK[to];
  }
  const LIM = { byte: [-128, 127], short: [-32768, 32767], char: [0, 65535], int: [-2147483648, 2147483647] };

  /* ---------- formattazione dei numeri come Java ---------- */
  function fmtD(x) {
    if (Number.isNaN(x)) return 'NaN';
    if (x === Infinity) return 'Infinity';
    if (x === -Infinity) return '-Infinity';
    if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
    const a = Math.abs(x);
    if (a >= 1e-3 && a < 1e7) { const s = String(x); return s.includes('.') ? s : s + '.0'; }
    let [m, e] = x.toExponential().split('e');
    if (!m.includes('.')) m += '.0';
    return m + 'E' + (+e);
  }
  function fmtF(x) {
    if (!isFinite(x) || x === 0) return fmtD(x);
    for (let p = 1; p <= 9; p++) { const y = Number(x.toPrecision(p)); if (Math.fround(y) === x) return fmtD(y); }
    return fmtD(x);
  }
  // cifre decimali «brevi» di un double: [cifre, esponente] con valore = 0.cifre × 10^esp
  function digitsOf(x) {
    let [m, e] = Math.abs(x).toExponential().split('e');
    const d = m.replace('.', '');
    return { d, e: +e + 1 };
  }
  // %.nf alla maniera di Java: arrotondamento HALF_UP sulle cifre brevi
  function fixedJ(x, n) {
    if (!isFinite(x)) return Number.isNaN(x) ? 'NaN' : (x > 0 ? 'Infinity' : '-Infinity');
    const neg = x < 0 || Object.is(x, -0);
    if (x === 0) return (neg ? '-' : '') + (n ? '0.' + '0'.repeat(n) : '0');
    let { d, e } = digitsOf(x);
    // posizione della cifra da tenere: e cifre intere + n decimali
    let digits = d.split('').map(Number);
    let intLen = e; // numero di cifre prima della virgola (può essere <= 0)
    const keep = intLen + n;
    if (keep < 0) { return (neg ? '-' : '') + (n ? '0.' + '0'.repeat(n) : '0'); }
    while (digits.length < keep + 1) digits.push(0);
    const round = digits[keep] >= 5;
    digits = digits.slice(0, keep);
    if (round) {
      let i = keep - 1;
      while (i >= 0) { if (digits[i] === 9) { digits[i] = 0; i--; } else { digits[i]++; break; } }
      if (i < 0) { digits.unshift(1); intLen++; }
    }
    let ip, fp;
    if (intLen <= 0) { ip = '0'; fp = '0'.repeat(-intLen) + digits.join(''); fp = fp.slice(0, n).padEnd(n, '0'); }
    else { ip = digits.slice(0, intLen).join('') || '0'; fp = digits.slice(intLen).join('').padEnd(n, '0'); }
    ip = ip.replace(/^0+(?=\d)/, '');
    const allZero = /^0*$/.test(ip + fp);
    return (neg && !allZero ? '-' : (neg && allZero ? '-' : '')) + ip + (n ? '.' + fp : '');
  }
  function jRound(x) { return Math.floor(x + 0.5); }

  /* ---------- lexer ---------- */
  const OPS = ['>>>=', '<<=', '>>=', '>>>', '->', '::', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=',
    '+', '-', '*', '/', '%', '<', '>', '=', '!', '&', '|', '^', '~', '?', ':', ';', ',', '.', '(', ')', '{', '}', '[', ']', '@'];
  function lex(src) {
    const T = []; let i = 0, line = 1, col = 1; const n = src.length;
    const adv = () => { const ch = src[i++]; if (ch === '\n') { line++; col = 1; } else col++; return ch; };
    const esc = () => {
      const e = adv();
      const map = { n: '\n', t: '\t', '\\': '\\', '"': '"', "'": "'", r: '\r', b: '\b', f: '\f', s: ' ' };
      if (e in map) return map[e];
      if (/[0-7]/.test(e)) { let s = e; while (s.length < 3 && /[0-7]/.test(src[i] || '')) s += adv(); return String.fromCharCode(parseInt(s, 8)); }
      if (e === 'u') { while (src[i] === 'u') adv(); const h = src.slice(i, i + 4); if (/^[0-9a-fA-F]{4}$/.test(h)) { for (let k = 0; k < 4; k++) adv(); return String.fromCharCode(parseInt(h, 16)); } }
      throw new CErr(line, col - 2, `«\\${e}» non è una sequenza speciale valida`, 'Le sequenze più usate sono \\n (a capo), \\t (tabulazione), \\" (virgolette) e \\\\ (barra rovesciata).');
    };
    while (i < n) {
      const ch = src[i];
      if (ch === '\n' || ch === ' ' || ch === '\t' || ch === '\r' || ch === '\f') { adv(); continue; }
      if (ch === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') adv(); continue; }
      if (ch === '/' && src[i + 1] === '*') {
        const l = line, c = col; adv(); adv();
        while (i < n && !(src[i] === '*' && src[i + 1] === '/')) adv();
        if (i >= n) throw new CErr(l, c, 'Il commento /* non è stato chiuso', 'Un commento su più righe si chiude con */.');
        adv(); adv(); continue;
      }
      const l = line, c = col;
      if (ch === '#') throw new CErr(l, c, 'In Java non esistono le righe con # (come #include del C++)', 'Per usare una libreria si scrive import, per esempio: import java.util.Scanner;');
      if (/[A-Za-z_$]/.test(ch) || ch.charCodeAt(0) > 127 && /\p{L}/u.test(ch)) {
        let s = ''; while (i < n && (/[A-Za-z0-9_$]/.test(src[i]) || src.charCodeAt(i) > 127 && /\p{L}/u.test(src[i]))) s += adv();
        T.push({ k: 'id', v: s, line: l, col: c }); continue;
      }
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        let s = '', isF = false, isL = false, isFl = false;
        if (ch === '0' && /[xX]/.test(src[i + 1] || '')) {
          adv(); adv(); while (i < n && /[0-9a-fA-F_]/.test(src[i])) s += adv();
          if (!/[0-9a-fA-F]/.test(s)) throw new CErr(l, c, 'Numero esadecimale senza cifre', 'Dopo 0x servono le cifre, per esempio 0xFF.');
          if (/[lL]/.test(src[i] || '')) { adv(); isL = true; }
          const v = parseInt(s.replace(/_/g, ''), 16);
          T.push({ k: 'num', v: isL ? BigInt('0x' + s.replace(/_/g, '')) : (v | 0), isF: false, isL, raw: '0x' + s, line: l, col: c }); continue;
        }
        if (ch === '0' && /[bB]/.test(src[i + 1] || '')) {
          adv(); adv(); while (i < n && /[01_]/.test(src[i])) s += adv();
          if (!/[01]/.test(s)) throw new CErr(l, c, 'Numero binario senza cifre', 'Dopo 0b servono le cifre 0 e 1, per esempio 0b101.');
          if (/[lL]/.test(src[i] || '')) { adv(); isL = true; }
          T.push({ k: 'num', v: isL ? BigInt('0b' + s.replace(/_/g, '')) : (parseInt(s.replace(/_/g, ''), 2) | 0), isF: false, isL, raw: '0b' + s, line: l, col: c }); continue;
        }
        while (i < n && /[0-9_]/.test(src[i])) s += adv();
        if (src[i] === '.' && /[0-9]/.test(src[i + 1] || '')) { isF = true; s += adv(); while (i < n && /[0-9_]/.test(src[i])) s += adv(); }
        else if (src[i] === '.' && !/[A-Za-z_]/.test(src[i + 1] || '')) { isF = true; s += adv(); }
        if ((src[i] === 'e' || src[i] === 'E') && (/[0-9]/.test(src[i + 1] || '') || (/[+-]/.test(src[i + 1] || '') && /[0-9]/.test(src[i + 2] || '')))) {
          isF = true; s += adv(); if (/[+-]/.test(src[i])) s += adv(); while (i < n && /[0-9]/.test(src[i])) s += adv();
        }
        if (/[lL]/.test(src[i] || '') && !isF) { adv(); isL = true; }
        else if (/[fF]/.test(src[i] || '')) { adv(); isF = true; isFl = true; }
        else if (/[dD]/.test(src[i] || '')) { adv(); isF = true; }
        if (i < n && /[A-Za-z_]/.test(src[i])) {
          let bad = s; while (i < n && /[A-Za-z0-9_]/.test(src[i])) bad += adv();
          throw new CErr(l, c, `«${bad}» non è un nome valido`, 'I nomi delle variabili non possono iniziare con una cifra: prova per esempio «voto1» invece di «1voto».');
        }
        const clean = s.replace(/_/g, '');
        const tok = { k: 'num', isF, isL, isFl, raw: s, line: l, col: c };
        if (isL) tok.v = BigInt(clean);
        else if (isF) tok.v = isFl ? Math.fround(parseFloat(clean)) : parseFloat(clean);
        else {
          tok.v = parseInt(clean, 10);
          if (tok.v > 2147483648) throw new CErr(l, c, `Il numero ${s} è troppo grande per un int`, 'Un int arriva fino a 2147483647. Per numeri più grandi usa long e aggiungi L in fondo: 5000000000L');
        }
        if (src[i] === ',' && /[0-9]/.test(src[i + 1] || '') && !isF) tok.commaNext = true;
        T.push(tok);
        continue;
      }
      if (ch === '"') {
        if (src.startsWith('"""', i)) throw new CErr(l, c, 'I blocchi di testo """ non sono trattati nel Corso 1', 'Usa le virgolette normali e \\n per andare a capo.');
        adv(); let s = '';
        for (;;) {
          if (i >= n || src[i] === '\n') throw new CErr(l, c, 'Hai aperto le virgolette " ma non le hai chiuse', 'Ogni testo inizia e finisce con le virgolette doppie, sulla stessa riga: "ciao".');
          const d = adv(); if (d === '"') break; s += d === '\\' ? esc() : d;
        }
        T.push({ k: 'str', v: s, line: l, col: c }); continue;
      }
      if (ch === "'") {
        adv(); let s = '';
        for (;;) {
          if (i >= n || src[i] === '\n') throw new CErr(l, c, "Hai aperto l'apice ' ma non l'hai chiuso", "Un singolo carattere si scrive tra apici: 'a'.");
          const d = adv(); if (d === "'") break; s += d === '\\' ? esc() : d;
        }
        if (!s.length) throw new CErr(l, c, "Tra gli apici '' non c'è nessun carattere", "Scrivi un carattere tra gli apici, per esempio 'a'.");
        if (s.length > 1) throw new CErr(l, c, `'${s}' contiene più di un carattere`, `Gli apici singoli servono per UN solo carattere (tipo char). Per un testo usa le virgolette doppie: "${s}".`);
        T.push({ k: 'chr', v: s.charCodeAt(0), line: l, col: c }); continue;
      }
      if ('“”„«»'.includes(ch)) throw new CErr(l, c, `Il carattere ${ch} non è una virgoletta valida in Java`, 'Usa le virgolette dritte " (sulla tastiera del telefono tieni premuto il tasto delle virgolette e scegli quella dritta).');
      if ('‘’'.includes(ch)) throw new CErr(l, c, `Il carattere ${ch} non è un apice valido in Java`, "Usa l'apice dritto ' .");
      let op = null;
      for (const o of OPS) if (src.startsWith(o, i)) { op = o; break; }
      if (!op) throw new CErr(l, c, `Il carattere «${ch}» non si può usare qui`, 'Fuori dalle virgolette puoi usare solo lettere, cifre e i simboli di Java.');
      for (let k = 0; k < op.length; k++) adv();
      T.push({ k: 'op', v: op, line: l, col: c });
    }
    T.push({ k: 'eof', v: '', line, col });
    return T;
  }

  /* ---------- parser ---------- */
  const STATIC_CLASSES = ['System', 'Math', 'Integer', 'Double', 'Long', 'Float', 'Character', 'Boolean', 'String', 'Short', 'Byte'];
  function parse(src) {
    const T = lex(src); let p = 0;
    const warnings = [];
    const peek = (o = 0) => T[Math.min(p + o, T.length - 1)];
    const next = () => T[p++];
    const prev = () => T[Math.max(p - 1, 0)];
    const isOp = (v, o = 0) => peek(o).k === 'op' && peek(o).v === v;
    const isId = (v, o = 0) => peek(o).k === 'id' && peek(o).v === v;
    const tokStr = t => t.k === 'eof' ? 'la fine del file' : t.k === 'str' ? `"${t.v}"` : t.k === 'chr' ? `'${String.fromCharCode(t.v)}'` : `«${t.raw || t.v}»`;
    const err = (t, msg, tip) => { throw new CErr(t.line, t.col, msg, tip); };
    const semi = (what) => {
      if (isOp(';')) { next(); return; }
      const pt = prev(); const t = peek();
      if ((t.k === 'num' || (t.k === 'op' && t.v === ',')) && pt.commaNext) err(pt, 'I numeri con la virgola in Java si scrivono con il punto', 'Scrivi 3.14 e non 3,14.');
      err({ line: pt.line, col: pt.col + String(pt.raw || pt.v).length }, `Manca il punto e virgola ; alla fine della riga ${pt.line}`, `In Java ogni istruzione${what ? ' (' + what + ')' : ''} finisce con ;`);
    };
    const expect = (v, msg, tip) => { if (isOp(v)) return next(); err(peek(), msg || `Qui serviva «${v}» ma ho trovato ${tokStr(peek())}`, tip); };
    const imports = new Set(); let wildUtil = false, wildIo = false;

    const TYPEWORDS = [...PRIMS, 'String', 'Scanner', 'var', 'void', ...IO_T, ...Object.keys(EXC)];
    const isTypeStart = (o = 0) => {
      const t = peek(o);
      if (t.k !== 'id') return false;
      if (PRIMS.includes(t.v) || t.v === 'String' || t.v === 'Scanner' || IO_T.includes(t.v)) return true;
      if (t.v in EXC && peek(o + 1).k === 'id') return true;
      if (t.v === 'var' && peek(o + 1).k === 'id') return true;
      return false;
    };
    function parseType(allowVoid) {
      const t0 = peek();
      if (t0.k !== 'id') err(t0, `Mi aspettavo un tipo (int, double, String…) ma ho trovato ${tokStr(t0)}`);
      let base = t0.v;
      if (base === 'void' && !allowVoid) err(t0, 'void non si può usare per una variabile', 'void indica solo che un metodo non restituisce nulla.');
      if (base === 'Integer' || base === 'Double' || base === 'Character' || base === 'Boolean' || base === 'Long') err(t0, `«${base}» è la versione «oggetto» di un tipo primitivo e la vedrai più avanti`, `Per ora usa il tipo primitivo: ${({ Integer: 'int', Double: 'double', Character: 'char', Boolean: 'boolean', Long: 'long' })[base]}.`);
      if (!TYPEWORDS.includes(base)) {
        const s = near(base, ['int', 'double', 'char', 'boolean', 'String', 'long', 'float', 'Scanner']);
        err(t0, `«${base}» non è un tipo conosciuto`, s ? `Forse intendevi «${s}»? In Java maiuscole e minuscole contano (String ha la S maiuscola, int è tutto minuscolo).` : 'I tipi più usati sono int, double, char, boolean e String.');
      }
      next();
      if (isOp('[')) err(peek(), 'Gli array li vedrai nel Corso 2', 'Per ora usa variabili singole.');
      if (isOp('<')) err(peek(), 'I tipi generici <…> li vedrai più avanti');
      return { base, line: t0.line, col: t0.col };
    }

    function parseProgram() {
      const classes = [];
      while (peek().k !== 'eof') {
        const t = peek();
        if (isId('package')) { next(); while (!isOp(';') && peek().k !== 'eof') next(); semi('package'); continue; }
        if (isId('import')) {
          next(); let isStatic = false;
          if (isId('static')) { next(); isStatic = true; }
          let parts = [];
          for (;;) {
            const nt = peek();
            if (nt.k === 'op' && nt.v === '*') { next(); parts.push('*'); break; }
            if (nt.k !== 'id') err(nt, 'Import scritto male', 'La forma corretta è: import java.util.Scanner;');
            parts.push(next().v);
            if (isOp('.')) { next(); continue; }
            break;
          }
          if (isOp(';')) next(); else err({ line: prev().line, col: prev().col + 1 }, 'Manca il punto e virgola ; alla fine dell\'import', 'Scrivi: import java.util.Scanner;');
          const full = parts.join('.');
          if (isStatic) { imports.add('static:' + full); continue; }
          if (full === 'java.util.*') { wildUtil = true; continue; }
          if (full === 'java.io.*') { wildIo = true; continue; }
          if (/^java\.(lang|io|text|math|time|util)(\.[\w*]+)*$/.test(full)) { imports.add(parts[parts.length - 1]); continue; }
          const s = full.startsWith('Java.') || full.startsWith('java.Util') ? 'Il nome del pacchetto è tutto minuscolo: java.util.Scanner' : '';
          err(t, `Non conosco il pacchetto «${full}»`, s || 'Per leggere dalla tastiera serve: import java.util.Scanner;');
        }
        const mods = parseMods();
        if (isId('class')) { classes.push(parseClass(mods)); continue; }
        if (isId('Class') || isId('CLASS')) err(peek(), `«${peek().v}» va scritto tutto minuscolo: class`, 'In Java le maiuscole contano.');
        if (isId('interface') || isId('enum') || isId('record')) err(peek(), `«${peek().v}» lo vedrai nel corso di programmazione a oggetti`);
        if (isId('void') || isTypeStart()) {
          err(t, 'In Java ogni metodo deve stare dentro una classe', 'Scrivi tutto dentro public class Main { … }. Forse hai chiuso la classe con } troppo presto?');
        }
        if (t.k === 'op' && t.v === '}') err(t, 'Questa graffa } chiude qualcosa che non è stato aperto', 'Conta le graffe: ogni { deve avere la sua }.');
        if (t.k === 'id' && (t.v === 'System' || t.v === 'if' || t.v === 'return')) err(t, `L'istruzione «${t.v}» è fuori dalla classe`, 'Le istruzioni vanno dentro il metodo main, che sta dentro la classe. Controlla di non aver chiuso le graffe troppo presto.');
        err(t, `Non mi aspettavo ${tokStr(t)} qui`, 'Un programma Java è fatto di eventuali import e poi di una classe: public class Main { … }');
      }
      if (!classes.length) err(peek(), 'Manca la classe', 'Ogni programma Java vive dentro una classe: public class Main { public static void main(String[] args) { … } }');
      if (classes.length > 1) err({ line: classes[1].line, col: 1 }, 'Nel Corso 1 il programma ha una sola classe', 'Più classi insieme le vedrai nel corso di programmazione a oggetti.');
      return { cls: classes[0], imports, wildUtil, wildIo, warnings };
    }
    function parseMods() {
      const m = { line: peek().line };
      for (;;) {
        const t = peek();
        if (t.k !== 'id') break;
        if (['public', 'private', 'protected', 'static', 'final', 'abstract'].includes(t.v)) { if (m[t.v]) err(t, `«${t.v}» è scritto due volte`); m[t.v] = true; next(); continue; }
        if (['Public', 'Static', 'Final', 'PUBLIC', 'STATIC', 'Private'].includes(t.v)) err(t, `«${t.v}» va scritto tutto minuscolo: ${t.v.toLowerCase()}`, 'In Java le parole riservate sono minuscole.');
        break;
      }
      return m;
    }
    function parseClass(mods) {
      const ct = next();
      const nt = peek();
      if (nt.k !== 'id') err(nt, 'Dopo class serve il nome della classe', 'Per esempio: public class Main {');
      if (KEYWORDS.has(nt.v)) err(nt, `«${nt.v}» è una parola riservata e non può essere il nome della classe`);
      next();
      if (/^[a-z]/.test(nt.v)) warnings.push({ line: nt.line, msg: `Il nome della classe «${nt.v}» inizia con la minuscola`, tip: 'Non è un errore, ma per convenzione i nomi delle classi iniziano con la maiuscola: ' + nt.v[0].toUpperCase() + nt.v.slice(1) });
      if (isId('extends') || isId('implements')) err(peek(), `«${peek().v}» lo vedrai nel corso di programmazione a oggetti`);
      const open = expect('{', `Dopo il nome della classe serve la graffa aperta {`, `Scrivi: public class ${nt.v} {`);
      const methods = [], fields = [];
      while (!isOp('}')) {
        if (peek().k === 'eof') err({ line: prev().line, col: prev().col + 1 }, `Manca la graffa } che chiude la classe ${nt.v} (aperta alla riga ${open.line})`, 'Alla fine del file ci vogliono due graffe: una chiude main, l\'altra la classe.');
        const t = peek();
        if (isOp(';')) { next(); continue; }
        if (t.k === 'op' && t.v === '@') { next(); const a = next(); if (a.v !== 'Override' && a.v !== 'SuppressWarnings') err(a, 'Annotazione non conosciuta'); continue; }
        const m = parseMods();
        if (isId('class') || isId('interface') || isId('enum') || isId('record')) err(peek(), 'Classi dentro altre classi le vedrai più avanti');
        if (peek().k === 'id' && peek().v === nt.v && isOp('(', 1)) err(peek(), 'I costruttori li vedrai nel corso di programmazione a oggetti');
        if (peek().k === 'id' && !isTypeStart() && !isId('void')) {
          const w = peek();
          if (w.v === 'System' || w.v === 'if' || w.v === 'for' || w.v === 'while' || w.v === 'return')
            err(w, `L'istruzione «${w.v}» è fuori da un metodo`, 'Le istruzioni vanno scritte dentro le graffe di public static void main(String[] args) { … }. Controlla di non aver chiuso main troppo presto.');
          if (/^main$/i.test(w.v)) err(w, 'Prima di main serve public static void', 'Scrivi: public static void main(String[] args) {');
        }
        if (peek().k === 'op' && peek().v === '{') err(peek(), 'Questa graffa { non appartiene a nessun metodo', 'Le istruzioni vanno dentro public static void main(String[] args) { ... }.');
        const ty = parseType(true);
        const nameT = peek();
        if (nameT.k !== 'id') err(nameT, `Dopo il tipo ${ty.base} serve un nome`, 'Per esempio: static int contatore = 0; oppure public static void main(String[] args)');
        if (KEYWORDS.has(nameT.v)) err(nameT, `«${nameT.v}» è una parola riservata di Java e non può essere usata come nome`);
        next();
        if (isOp('(')) methods.push(parseMethod(m, ty, nameT));
        else {
          if (ty.base === 'void') err(ty, 'void non si può usare per una variabile');
          p--; fields.push(Object.assign(parseDeclRest(ty, m.final), { mods: m }));
        }
      }
      next();
      return { name: nt.v, line: ct.line, mods, methods, fields, endLine: prev().line };
    }
    function parseMethod(mods, ty, nameT) {
      expect('(');
      const params = [];
      while (!isOp(')')) {
        if (peek().k === 'eof') err(peek(), 'Manca la parentesi ) che chiude i parametri');
        let fin = false; if (isId('final')) { next(); fin = true; }
        const pt0 = peek();
        let pt;
        if (isId('String') && (isOp('[', 1) || isOp('.', 1))) {
          next();
          if (isOp('[')) { next(); expect(']'); } else { expect('.'); expect('.'); expect('.'); }
          pt = { base: 'String[]', line: pt0.line, col: pt0.col };
        } else {
          if (!isTypeStart() || isId('var')) err(peek(), `Mi aspettavo il tipo del parametro ma ho trovato ${tokStr(peek())}`, 'Ogni parametro ha tipo e nome, per esempio: int a, double b.');
          pt = parseType(false);
        }
        const pn = peek();
        if (pn.k !== 'id') err(pn, 'Al parametro manca il nome', 'Per esempio: int numero');
        next();
        if (isOp('[') && pt.base === 'String') { next(); expect(']'); pt.base = 'String[]'; }
        params.push({ type: pt, name: pn.v, line: pn.line, fin });
        if (isOp(',')) { next(); continue; }
        if (!isOp(')')) err(peek(), 'Tra i parametri serve una virgola , oppure la parentesi ) di chiusura');
      }
      next();
      const throwsList = [];
      if (isId('throws')) {
        next();
        while (peek().k === 'id') {
          const xt = next();
          if (!(xt.v in EXC)) err(xt, `«${xt.v}» non è un'eccezione conosciuta`, 'Dopo throws si scrivono nomi di eccezioni, per esempio throws IOException');
          throwsList.push({ name: xt.v, line: xt.line, col: xt.col });
          if (isOp(',')) next(); else break;
        }
        if (!throwsList.length) err(peek(), 'Dopo throws serve il nome di un\'eccezione', 'Per esempio: throws IOException');
      }
      if (isOp(';')) err(peek(), 'Un metodo senza corpo { … } non va bene qui', 'Dopo la parentesi ) scrivi le graffe con le istruzioni del metodo.');
      if (!isOp('{')) {
        if (nameT.v === 'main') err(peek(), 'Dopo main(String[] args) serve la graffa aperta {', 'Scrivi: public static void main(String[] args) {');
        err(peek(), `Dopo ${nameT.v}(...) serve la graffa aperta {`);
      }
      const body = parseBlock(nameT.v);
      return { k: 'method', mods, type: ty, name: nameT.v, params, body, throwsList, line: nameT.line, endLine: prev().line };
    }
    function parseBlock(fname) {
      const open = expect('{');
      const stmts = [];
      while (!isOp('}')) {
        if (peek().k === 'eof') err({ line: prev().line, col: prev().col + 1 }, `Manca la graffa } che chiude la { aperta alla riga ${open.line}`, fname ? `Alla fine di ${fname} ci vuole una }, e poi un'altra } per chiudere la classe.` : 'Ogni { deve avere la sua }.');
        stmts.push(parseStmt());
      }
      next();
      return { k: 'block', stmts, line: open.line, endLine: prev().line };
    }
    function parseStmt() {
      const t = peek();
      if (t.k === 'op') {
        if (t.v === '{') return parseBlock();
        if (t.v === ';') { next(); return { k: 'empty', line: t.line }; }
      }
      if (t.k === 'id') {
        switch (t.v) {
          case 'if': return parseIf();
          case 'while': return parseWhile();
          case 'do': return parseDo();
          case 'for': return parseFor();
          case 'switch': return Object.assign({ k: 'switch' }, parseSwitch(false));
          case 'break': next(); if (peek().k === 'id') err(peek(), 'break con etichetta non è trattato nel corso'); semi('break'); return { k: 'break', line: t.line };
          case 'continue': next(); semi('continue'); return { k: 'continue', line: t.line };
          case 'return': { next(); let e = null; if (!isOp(';')) e = parseExpr(); semi('return'); return { k: 'return', e, line: t.line }; }
          case 'else': err(t, 'Questo else non ha un if prima', "L'else deve venire subito dopo il blocco dell'if. Controlla di non aver messo un ; dopo la } o dopo la condizione.");
          case 'case': case 'default': err(t, `«${t.v}» si può usare solo dentro uno switch`);
          case 'import': err(t, 'Gli import vanno scritti in cima al file, prima della classe');
          case 'public': case 'private': case 'static':
            if (/^(public|static|private)$/.test(t.v)) err(t, `«${t.v}» non si usa per le variabili dentro un metodo`, isId('void', 1) || isId('static', 1) ? 'Sembra un metodo scritto dentro un altro metodo: probabilmente manca la } che chiude il metodo precedente (spesso main).' : 'Dentro un metodo scrivi solo tipo e nome: int x = 5;');
            break;
          case 'try': return parseTry();
          case 'throw': { next(); if (isOp(';')) err(peek(), 'Dopo throw serve l\'eccezione da lanciare', 'Per esempio: throw new IllegalArgumentException("valore non valido");'); const e = parseExpr(); semi('throw'); return { k: 'throw', e, line: t.line }; }
          case 'catch': err(t, 'Questo catch non ha un try prima', 'La forma è: try { … } catch (Exception e) { … }. Controlla le graffe.');
          case 'finally': err(t, 'Questo finally non ha un try prima');
          case 'class': err(t, 'Una classe non si scrive dentro un metodo');
          case 'final': {
            next();
            if (!isTypeStart()) err(peek(), 'Dopo final serve il tipo della costante', 'Per esempio: final double PI = 3.14;');
            const ty = parseType(false);
            const d = parseDeclRest(ty, true); return d;
          }
        }
        if (isTypeStart() && (peek(1).k === 'id')) { const ty = parseType(false); return parseDeclRest(ty, false); }
        if (t.v === 'void' && peek(1).k === 'id') err(t, 'Sembra un metodo scritto dentro un altro metodo', 'Probabilmente manca la } che chiude il metodo precedente (spesso main).');
        if (peek(1).k === 'id' && !KEYWORDS.has(t.v)) {
          const s = near(t.v, ['int', 'double', 'char', 'boolean', 'String', 'float', 'long', 'Scanner']);
          if (s || /^[A-Z]/.test(t.v) && !STATIC_CLASSES.includes(t.v)) err(t, `«${t.v}» non è un tipo conosciuto`, s ? `Forse intendevi «${s}»? In Java maiuscole e minuscole contano.` : 'I tipi più usati sono int, double, char, boolean e String.');
          const s2 = near(t.v, ['System', 'return', 'if', 'while', 'for']);
          if (s2) err(t, `«${t.v}» non esiste`, `Forse intendevi «${s2}»? In Java maiuscole e minuscole contano.`);
          err(peek(1), `Dopo ${tokStr(t)} non mi aspettavo ${tokStr(peek(1))}`, `Se volevi dichiarare una variabile, ${tokStr(t)} deve essere un tipo come int o String.`);
        }
      }
      const e = parseExpr();
      if (e.k === 'switchx') { if (isOp(';')) next(); return { k: 'switch', ...e.sw, line: e.line }; }
      semi();
      return { k: 'expr', e, line: t.line };
    }
    function parseDeclRest(ty, isFinal) {
      const decls = [];
      for (;;) {
        const nt = peek();
        if (nt.k !== 'id') err(nt, `Dopo il tipo ${ty.base} serve il nome della variabile`, 'Per esempio: int eta = 15;');
        if (KEYWORDS.has(nt.v)) err(nt, `«${nt.v}» è una parola riservata di Java e non può essere il nome di una variabile`);
        next();
        if (isOp('(')) err(nt, `«${ty.base} ${nt.v}(…)» sembra un metodo, non una variabile`, `Per una variabile scrivi ${ty.base} ${nt.v}; oppure ${ty.base} ${nt.v} = valore;`);
        if (isOp('[')) err(peek(), 'Gli array li vedrai nel Corso 2', 'Per ora usa variabili singole.');
        let init = null;
        if (isOp('=')) {
          next(); if (isOp(';') || isOp(',')) err(peek(), `Dopo = serve il valore da mettere in ${nt.v}`);
          init = parseAssign();
        } else if (ty.base === 'var') err(nt, 'Con var bisogna dare subito un valore', 'var capisce il tipo dal valore: var x = 5;');
        decls.push({ name: nt.v, init, line: nt.line, col: nt.col });
        if (isOp(',')) {
          next();
          if (isTypeStart()) err(peek(), 'Dopo la virgola non ripetere il tipo', `Scrivi per esempio: ${ty.base} a = 1, b = 2;`);
          continue;
        }
        break;
      }
      semi('dichiarazione');
      return { k: 'decl', type: ty, decls, fin: !!isFinal, line: ty.line };
    }
    function parseTry() {
      const t = next();
      if (isOp('(')) err(peek(), 'Il try con le risorse, try (…), lo vedrai nel corso su file e flussi', 'Qui usa la forma semplice: try { … } catch (Exception e) { … }');
      if (!isOp('{')) err(peek(), 'Dopo try serve un blocco tra graffe { }', 'Forma: try { istruzioni } catch (Exception e) { … }');
      const body = parseBlock();
      const catches = [];
      while (isId('catch')) {
        const ct = next();
        expect('(', 'Dopo catch servono le parentesi con il tipo di eccezione', 'Per esempio: catch (Exception e)');
        const types = [];
        for (;;) {
          const tt = peek();
          if (tt.k !== 'id') err(tt, 'Nel catch serve il tipo di eccezione', 'Per esempio: catch (NumberFormatException e)');
          next(); types.push({ name: tt.v, line: tt.line, col: tt.col });
          if (isOp('|')) { next(); continue; }
          break;
        }
        const nm = peek();
        if (nm.k !== 'id') err(nm, 'Nel catch, dopo il tipo, serve il nome della variabile', 'Per esempio: catch (Exception e)');
        next();
        expect(')', 'Manca la parentesi ) che chiude il catch');
        if (!isOp('{')) err(peek(), 'Dopo catch (…) serve un blocco tra graffe { }');
        catches.push({ types, name: nm.v, nline: nm.line, ncol: nm.col, body: parseBlock(), line: ct.line });
      }
      let fin = null;
      if (isId('finally')) { next(); if (!isOp('{')) err(peek(), 'Dopo finally serve un blocco tra graffe { }'); fin = parseBlock(); }
      if (!catches.length && !fin) err(peek(), 'Dopo il blocco try serve almeno un catch (oppure un finally)', 'Forma: try { … } catch (Exception e) { … }');
      return { k: 'try', body, catches, fin, line: t.line };
    }
    function parseCond(what) {
      if (!isOp('(')) err(peek(), `Dopo ${what} serve la condizione tra parentesi tonde ( )`, `Per esempio: ${what} (x > 0)`);
      next();
      if (isOp(')')) err(peek(), 'La condizione è vuota');
      const c = parseExpr();
      if (!isOp(')')) err(peek(), `Manca la parentesi ) che chiude la condizione del ${what}`, 'Conta le parentesi: ogni ( deve avere la sua ).');
      next();
      return c;
    }
    function parseIf() {
      const t = next();
      const c = parseCond('if');
      if (isOp(';')) { const s = peek(); warnings.push({ line: s.line, msg: 'Punto e virgola subito dopo la condizione dell\'if', tip: 'Il ; chiude l\'if: il blocco sotto verrebbe eseguito sempre. Togli il ;' }); }
      const a = parseStmt();
      let b = null;
      if (isId('else')) { next(); b = parseStmt(); }
      return { k: 'if', c, a, b, line: t.line };
    }
    function parseWhile() {
      const t = next(); const c = parseCond('while');
      if (isOp(';')) warnings.push({ line: peek().line, msg: 'Punto e virgola subito dopo la condizione del while', tip: 'Il ; diventa il corpo del ciclo: il blocco tra graffe sotto non viene ripetuto e il ciclo può non finire mai. Togli il ;' });
      return { k: 'while', c, body: parseStmt(), line: t.line };
    }
    function parseDo() {
      const t = next(); const body = parseStmt();
      if (!isId('while')) err(peek(), 'Dopo il blocco del do serve while (condizione);', 'Forma completa: do { … } while (condizione);');
      const wt = next(); const c = parseCond('while');
      if (!isOp(';')) err({ line: prev().line, col: prev().col + 1 }, 'Dopo while (condizione) del do-while serve il ;', 'Il do-while è l\'unico ciclo che finisce con ;');
      next();
      return { k: 'do', body, c, line: t.line, cline: wt.line };
    }
    function parseFor() {
      const t = next();
      expect('(', 'Dopo for serve la parentesi (');
      let init = null;
      if (!isOp(';')) {
        if (isTypeStart() && peek(1).k === 'id') {
          const ty = parseType(false);
          if (isOp(':', 1)) err(peek(1), 'Il for-each («for (x : elenco)») lo vedrai con gli array nel Corso 2');
          const decls = [];
          for (;;) {
            const nt = next(); if (nt.k !== 'id') err(nt, 'Serve il nome della variabile del ciclo');
            let init2 = null; if (isOp('=')) { next(); init2 = parseAssign(); }
            decls.push({ name: nt.v, init: init2, line: nt.line, col: nt.col });
            if (isOp(',')) { next(); continue; } break;
          }
          init = { k: 'decl', type: ty, decls, line: ty.line };
        } else {
          const es = [parseExpr()]; while (isOp(',')) { next(); es.push(parseExpr()); }
          init = { k: 'exprs', es, line: t.line };
        }
      }
      if (isOp(',') || isOp(')')) err(peek(), 'Nel for le tre parti si separano con il punto e virgola ;', 'Forma: for (int i = 0; i < 10; i++)');
      expect(';');
      let c = null; if (!isOp(';')) c = parseExpr();
      if (isOp(')')) err(peek(), 'Nel for servono due punti e virgola ; tra le tre parti', 'Forma: for (int i = 0; i < 10; i++)');
      expect(';', 'Nel for le tre parti si separano con il punto e virgola ;');
      const steps = []; if (!isOp(')')) { steps.push(parseExpr()); while (isOp(',')) { next(); steps.push(parseExpr()); } }
      expect(')', 'Manca la parentesi ) che chiude il for');
      if (isOp(';')) warnings.push({ line: peek().line, msg: 'Punto e virgola subito dopo il for', tip: 'Il ; diventa il corpo del ciclo: il blocco sotto viene eseguito una sola volta. Togli il ;' });
      return { k: 'for', init, c, steps, body: parseStmt(), line: t.line };
    }
    function parseSwitch(asExpr) {
      const t = next();
      const c = parseCond('switch');
      expect('{', 'Dopo switch (…) serve la graffa {');
      const labels = [], items = [], arms = [];
      let arrow = null;
      while (!isOp('}')) {
        if (peek().k === 'eof') err(peek(), 'Manca la graffa } che chiude lo switch');
        if (isId('case') || isId('default')) {
          const ct = next();
          const vals = [];
          if (ct.v === 'case') {
            for (;;) {
              const vt = peek();
              const ve = parseTernary();
              vals.push({ e: ve, line: vt.line, col: vt.col });
              if (isOp(',')) { next(); continue; }
              break;
            }
          }
          if (isOp('->')) {
            if (arrow === false) err(peek(), 'Non si possono mischiare case con : e case con -> nello stesso switch');
            arrow = true; next();
            let body;
            if (isOp('{')) body = parseBlock();
            else if (isId('throw')) err(peek(), 'throw lo vedrai nel corso sugli errori');
            else { const et = peek(); const e = parseExpr(); semi(); body = { k: 'arrowExpr', e, line: et.line }; }
            arms.push({ def: ct.v === 'default', vals, body, line: ct.line });
            continue;
          }
          if (!isOp(':')) err(peek(), `Dopo ${ct.v === 'case' ? 'case valore' : 'default'} servono i due punti : (oppure la freccia ->)`, "Per esempio: case 1:   oppure   case 'a':");
          if (arrow === true) err(peek(), 'Non si possono mischiare case con : e case con -> nello stesso switch');
          arrow = false; next();
          if (ct.v === 'default') labels.push({ def: true, idx: items.length, line: ct.line });
          else vals.forEach(v => labels.push({ e: v.e, idx: items.length, line: v.line, col: v.col }));
          continue;
        }
        if (arrow === null) err(peek(), 'Dentro lo switch ogni gruppo di istruzioni deve iniziare con case valore: oppure default:');
        if (arrow) err(peek(), 'Con la freccia -> ogni caso ha una sola istruzione o un blocco { }');
        items.push(parseStmt());
      }
      next();
      return { arrow: !!arrow, c, labels, items, arms, line: t.line, endLine: prev().line, asExpr };
    }

    /* espressioni (precedenze di Java) */
    function parseExpr() { return parseAssign(); }
    function parseAssign() {
      const left = parseTernary();
      const t = peek();
      if (t.k === 'op' && ['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>>='].includes(t.v)) {
        next();
        if (!(left.k === 'name' || left.k === 'field')) {
          if (t.v === '=' ) err(t, 'A sinistra di = ci deve essere una variabile', left.k === 'bin' && ['==', '<', '>'].includes(left.op) ? 'Sembra un confronto scritto male.' : 'Il valore si mette dentro una variabile: x = 5; e non 5 = x;');
          err(t, `A sinistra di ${t.v} ci deve essere una variabile`);
        }
        const right = parseAssign();
        return { k: 'asg', op: t.v, a: left, b: right, line: t.line, col: t.col };
      }
      return left;
    }
    function parseTernary() {
      const c = parseBin(0);
      if (isOp('?')) {
        const t = next(); const a = parseAssign();
        expect(':', 'Nell\'operatore ternario dopo ? serve :', 'Forma: condizione ? valoreSeVero : valoreSeFalso');
        const b = parseTernary();
        return { k: 'cond', c, a, b, line: t.line, col: t.col };
      }
      return c;
    }
    const BIN = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>=', 'instanceof'], ['<<', '>>', '>>>'], ['+', '-'], ['*', '/', '%']];
    function parseBin(lv) {
      if (lv >= BIN.length) return parseUnary();
      let a = parseBin(lv + 1);
      for (;;) {
        const t = peek();
        const isI = lv === 6 && t.k === 'id' && t.v === 'instanceof';
        if (!(t.k === 'op' && BIN[lv].includes(t.v)) && !isI) break;
        if (isI) err(t, 'instanceof lo vedrai nel corso di programmazione a oggetti');
        next();
        if (lv === 6 && (isOp('<') || isOp('>') || isOp('=') && false)) err(peek(), 'Due simboli di confronto di fila');
        const b = parseBin(lv + 1);
        if (lv === 6 && a.k === 'bin' && ['<', '>', '<=', '>='].includes(a.op)) err(t, 'In Java non si può scrivere una doppia disuguaglianza come 1 <= x <= 10', 'Scrivi due confronti uniti da &&: x >= 1 && x <= 10');
        a = { k: 'bin', op: t.v, a, b, line: t.line, col: t.col };
      }
      return a;
    }
    function parseUnary() {
      const t = peek();
      if (t.k === 'op' && ['-', '+', '!', '~'].includes(t.v)) { next(); const a = parseUnary(); if (t.v === '-' && a.k === 'num' && !a.neg) { const v = a.isL ? -a.v : -a.v; return Object.assign({}, a, { v: a.isF ? v : (a.isL ? v : v | 0), neg: true, raw: '-' + a.raw, line: t.line, col: t.col }); } return { k: 'un', op: t.v, a, line: t.line, col: t.col }; }
      if (t.k === 'op' && (t.v === '++' || t.v === '--')) { next(); const a = parseUnary(); if (a.k !== 'name' && a.k !== 'field') err(t, `${t.v} si può usare solo su una variabile`); return { k: 'pre', op: t.v, a, line: t.line, col: t.col }; }
      // cast: (tipo) espressione
      if (isOp('(') && peek(1).k === 'id' && PRIMS.includes(peek(1).v) && isOp(')', 2)) {
        next(); const tt = next(); next();
        const a = parseUnary();
        return { k: 'cast', to: tt.v, a, line: t.line, col: t.col };
      }
      if (isOp('(') && peek(1).k === 'id' && (peek(1).v === 'String' || peek(1).v === 'Integer' || peek(1).v === 'Double') && isOp(')', 2)) err(peek(1), `Il cast a ${peek(1).v} non funziona così`, peek(1).v === 'String' ? 'Per trasformare un numero in testo usa String.valueOf(x) oppure "" + x' : 'Usa i tipi primitivi: (int) oppure (double)');
      return parsePost();
    }
    function parsePost() {
      let e = parsePrimary();
      for (;;) {
        const t = peek();
        if (isOp('.')) {
          next(); const nm = peek();
          if (nm.k !== 'id') err(nm, 'Dopo il punto serve un nome', 'Per esempio: System.out.println(…) oppure testo.length()');
          next();
          if (isOp('(')) { const args = parseArgs(); e = { k: 'mcall', obj: e, m: nm.v, args, line: nm.line, col: nm.col }; }
          else e = { k: 'field', obj: e, name: nm.v, line: nm.line, col: nm.col };
          continue;
        }
        if (isOp('[')) err(t, 'Gli array li vedrai nel Corso 2');
        if (isOp('++') || isOp('--')) {
          next(); if (e.k !== 'name' && e.k !== 'field') err(t, `${t.v} si può usare solo su una variabile`);
          e = { k: 'post', op: t.v, a: e, line: t.line, col: t.col }; continue;
        }
        if (isOp('::')) err(t, 'I riferimenti a metodo (::) li vedrai più avanti');
        break;
      }
      return e;
    }
    function parseArgs() {
      const open = expect('(');
      const args = [];
      while (!isOp(')')) {
        if (peek().k === 'eof' || isOp(';')) err(isOp(';') ? peek() : { line: open.line, col: open.col }, 'Manca la parentesi ) di chiusura', 'Ogni ( deve avere la sua ). Controlla la fine della riga.');
        args.push(parseAssign());
        if (isOp(',')) { next(); if (isOp(')')) err(peek(), 'Dopo la virgola manca un valore'); continue; }
        if (!isOp(')')) {
          const t = peek();
          if (t.k === 'str' || t.k === 'id' || t.k === 'num') err(t, `Tra i valori dentro le parentesi manca qualcosa prima di ${tokStr(t)}`, 'Per unire testo e valori in println si usa il +: System.out.println("Anni: " + eta);');
          if (t.k === 'op' && t.v === '<<') err(t, '<< non si usa per stampare in Java', 'Per unire testo e valori si usa il +: System.out.println("Anni: " + eta);');
          err(t, 'Tra i valori serve una virgola , oppure la parentesi ) di chiusura');
        }
      }
      next();
      return args;
    }
    function parsePrimary() {
      const t = peek();
      if (t.k === 'num') { next(); return { k: 'num', v: t.v, isF: t.isF, isL: t.isL, isFl: t.isFl, raw: t.raw, line: t.line, col: t.col, commaNext: t.commaNext }; }
      if (t.k === 'str') { next(); return { k: 'str', v: t.v, line: t.line, col: t.col }; }
      if (t.k === 'chr') { next(); return { k: 'chr', v: t.v, line: t.line, col: t.col }; }
      if (t.k === 'id') {
        if (t.v === 'true' || t.v === 'false') { next(); return { k: 'bool', v: t.v === 'true', line: t.line, col: t.col }; }
        if (t.v === 'null') { next(); return { k: 'null', line: t.line, col: t.col }; }
        if (t.v === 'new') {
          next(); const ct = peek();
          if (ct.k !== 'id') err(ct, 'Dopo new serve il nome di una classe', 'Per esempio: new Scanner(System.in)');
          next();
          if (isOp('[') || PRIMS.includes(ct.v)) err(ct, 'Gli array li vedrai nel Corso 2');
          if (isOp('<')) err(peek(), 'I tipi generici <…> li vedrai più avanti');
          if (!isOp('(')) err(peek(), `Dopo new ${ct.v} servono le parentesi ( )`, 'Per esempio: new Scanner(System.in)');
          const args = parseArgs();
          return { k: 'new', cls: ct.v, args, line: ct.line, col: ct.col };
        }
        if (t.v === 'switch') { const sw = parseSwitch(true); return { k: 'switchx', sw, line: t.line, col: t.col }; }
        if (t.v === 'this' || t.v === 'super') err(t, `«${t.v}» lo vedrai nel corso di programmazione a oggetti`);
        if (KEYWORDS.has(t.v) && !PRIMS.includes(t.v) && t.v !== 'String') {
          if (t.v === 'else') err(t, 'Questo else non ha un if prima');
          err(t, `«${t.v}» è una parola riservata e qui non ha senso`);
        }
        if (PRIMS.includes(t.v)) {
          if (isOp('(', 1)) err(t, `In Java la conversione si scrive (${t.v}) valore, con il tipo tra parentesi`, `Per esempio: (${t.v}) x`);
          err(t, `Qui non mi aspettavo il tipo «${t.v}»`, 'Le dichiarazioni (tipo nome = valore;) vanno su una riga a parte.');
        }
        next();
        if (isOp('(')) { const args = parseArgs(); return { k: 'call', f: t.v, args, line: t.line, col: t.col }; }
        return { k: 'name', name: t.v, line: t.line, col: t.col };
      }
      if (t.k === 'op' && t.v === '(') {
        next();
        if (isOp(')')) err(peek(), 'Parentesi vuote: manca un valore');
        const e = parseExpr();
        if (!isOp(')')) err(peek(), 'Manca la parentesi ) di chiusura', 'Ogni ( deve avere la sua ).');
        next(); e.paren = true; return e;
      }
      if (t.k === 'op' && t.v === '<<') err(t, '<< non si usa per stampare in Java', 'In Java si stampa con System.out.println(valore); e i pezzi si uniscono con +.');
      if (t.k === 'op' && t.v === ';') err(t, 'Manca un valore prima del ;');
      if (t.k === 'eof') err(t, 'Il programma finisce a metà di un\'istruzione', 'Manca qualcosa alla fine: un valore, una parentesi o una graffa.');
      err(t, `Non mi aspettavo ${tokStr(t)} qui`, t.k === 'op' && t.v === ')' ? 'C\'è una parentesi ) di troppo, oppure manca qualcosa prima.' : t.k === 'op' && t.v === '}' ? 'Forse manca un ; o un valore prima della graffa.' : '');
    }
    const prog = parseProgram();
    return prog;
  }

  /* ---------- controlli semantici (come javac) ---------- */
  const STRING_M = {
    length: [[], 'int'], charAt: [['int'], 'char'], isEmpty: [[], 'boolean'], isBlank: [[], 'boolean'],
    substring: [['int'], 'String', ['int', 'int']], indexOf: [['S'], 'int', ['S', 'int']], lastIndexOf: [['S'], 'int', ['S', 'int']],
    contains: [['String'], 'boolean'], equals: [['any'], 'boolean'], equalsIgnoreCase: [['String'], 'boolean'], compareTo: [['String'], 'int'], compareToIgnoreCase: [['String'], 'int'],
    toUpperCase: [[], 'String'], toLowerCase: [[], 'String'], trim: [[], 'String'], strip: [[], 'String'], startsWith: [['String'], 'boolean'], endsWith: [['String'], 'boolean'],
    replace: [['S', 'S'], 'String'], repeat: [['int'], 'String'], concat: [['String'], 'String'],
  };
  const SCANNER_M = { nextInt: 'int', nextDouble: 'double', nextLong: 'long', nextFloat: 'float', nextBoolean: 'boolean', next: 'String', nextLine: 'String', hasNextInt: 'boolean', hasNextDouble: 'boolean', hasNext: 'boolean', hasNextLine: 'boolean', close: 'void' };
  const MATH_F = {
    sqrt: 1, cbrt: 1, pow: 2, abs: 1, max: 2, min: 2, round: 1, floor: 1, ceil: 1, random: 0, sin: 1, cos: 1, tan: 1, log: 1, log10: 1, exp: 1, hypot: 2,
    toRadians: 1, toDegrees: 1, signum: 1, floorDiv: 2, floorMod: 2, rint: 1, atan: 1, atan2: 2, asin: 1, acos: 1,
  };
  function check(prog) {
    const warnings = prog.warnings;
    const decls = [];
    const cls = prog.cls;
    const hasScanner = prog.imports.has('Scanner') || prog.wildUtil;
    const imported = name => { const pk = name in EXC ? (EXC_PKG[name] || 'java.lang') : IO_T.includes(name) ? 'java.io' : name === 'Scanner' ? 'java.util' : 'java.lang'; return pk === 'java.lang' || prog.imports.has(name) || (pk === 'java.util' && prog.wildUtil) || (pk === 'java.io' && prog.wildIo); };
    const needImport = (n, name) => { if (!imported(name)) { const pk = name in EXC ? EXC_PKG[name] : IO_T.includes(name) ? 'java.io' : 'java.util'; err(n, `${name} non è stato importato`, `Aggiungi in cima al file: import ${pk}.${name}; (oppure import ${pk}.*;)`); } };
    let tryStack = []; // per le eccezioni controllate: { catches: [nomi], thrown: Set }
    function raise(n, x) {
      if (!isChecked(x)) return;
      for (let i = tryStack.length - 1; i >= 0; i--) {
        const f = tryStack[i];
        f.thrown.add(x);
        if (f.catches.some(c => isSubExc(x, c))) return;
      }
      if ((curM.throwsList || []).some(d => isSubExc(x, d.name))) return;
      err(n, `L'eccezione ${x} va gestita: non è né catturata né dichiarata`, x === 'IOException' ? 'readLine() può lanciare IOException. Metti la lettura dentro try { … } catch (IOException e) { … } (oppure catch (Exception e)), o aggiungi throws IOException dopo main(String[] args).' : `Metti l'istruzione dentro try { … } catch (${x} e) { … }, oppure aggiungi throws ${x} alla dichiarazione del metodo.`);
    }
    const err = (n, msg, tip) => { throw new CErr(n.line, n.col || 1, msg, tip); };
    // campi static
    const fields = new Map();
    const methods = new Map();
    for (const m of cls.methods) {
      if (!methods.has(m.name)) methods.set(m.name, []);
      const list = methods.get(m.name);
      const sig = m.params.map(p => p.type.base).join(',');
      if (list.some(x => x.params.map(p => p.type.base).join(',') === sig)) err(m, `Il metodo ${m.name}(${sig}) è scritto due volte`, 'Ogni metodo si definisce una sola volta (con gli stessi parametri).');
      list.push(m);
    }
    const mains = methods.get('main') || [];
    const main = mains.find(m => m.params.length === 1 && m.params[0].type.base === 'String[]');
    if (!main) {
      if (mains.length) err(mains[0], 'main deve avere il parametro String[] args', 'Scrivi: public static void main(String[] args) {');
      err({ line: cls.line, col: 1 }, 'Manca il metodo main', 'Il programma parte da: public static void main(String[] args) { … } dentro la classe.');
    }
    if (!main.mods.static) err(main, 'main deve essere static', 'Scrivi: public static void main(String[] args) {');
    if (main.type.base !== 'void') err(main.type, 'main deve essere void (non restituisce nulla)', 'Scrivi: public static void main(String[] args) {');
    if (!main.mods.public) err(main, 'main deve essere public', 'Scrivi: public static void main(String[] args) {');

    let curM = null;
    function declare(scope, name, t, n, extra) {
      for (let s = scope; s && !s.isClass; s = s.parent) if (s.vars.has(name)) err(n, `La variabile «${name}» esiste già in questo metodo`, `Per cambiarle valore non ripetere il tipo: ${name} = …;`);
      scope.vars.set(name, Object.assign({ t, line: n.line }, extra || {}));
      decls.push({ name, type: t, line: n.line });
    }
    function lookup(scope, name) { for (let s = scope; s; s = s.parent) { const v = s.vars.get(name); if (v) return { v, scope: s }; } return null; }
    const allNames = scope => { const out = []; for (let s = scope; s; s = s.parent) out.push(...s.vars.keys()); return out; };

    const classScope = { vars: new Map(), parent: null, isClass: true };
    for (const f of cls.fields) {
      const t = f.type.base;
      for (const d of f.decls) {
        if (classScope.vars.has(d.name)) err(d, `Il campo «${d.name}» esiste già`);
        if (t === 'var') err(f.type, 'var non si può usare per i campi della classe', 'Scrivi il tipo esplicito, per esempio: static int contatore = 0;');
        classScope.vars.set(d.name, { t, line: d.line, isStatic: !!f.mods.static, fin: !!f.mods.final, field: true });
        decls.push({ name: d.name, type: t, line: d.line });
      }
    }

    /* tipizzazione delle espressioni */
    function constVal(n) {
      if (n.k === 'num' && !n.isF && !n.isL) return n.v;
      if (n.k === 'chr') return n.v;
      if (n.k === 'cast' && (n.to === 'int' || n.to === 'char' || n.to === 'short' || n.to === 'byte')) { const v = constVal(n.a); return v === null ? null : v; }
      if (n.k === 'name' && n.cval !== undefined) return n.cval;
      if (n.k === 'un' && n.op === '-' ) { const v = constVal(n.a); return v === null ? null : -v; }
      if (n.k === 'bin' && ['+', '-', '*'].includes(n.op) && isIntT(n.t) && n.t !== 'long') { const a = constVal(n.a), b = constVal(n.b); if (a === null || b === null) return null; return n.op === '+' ? (a + b) | 0 : n.op === '-' ? (a - b) | 0 : Math.imul(a, b); }
      return null;
    }
    function assignable(n, to, what) {
      const from = n.t;
      if (from === to) return;
      if (to === 'var') return;
      if (from === 'void') err(n, 'Questo metodo non restituisce nessun valore (è void): non puoi usarlo in un calcolo', 'Un metodo void si chiama da solo, su una riga a sé.');
      if (from === 'null' && isRef(to)) return;
      if (from.startsWith('exc:') && to.startsWith('exc:') && isSubExc(from.slice(4), to.slice(4))) return;
      if (widens(from, to)) return;
      // costanti intere che ci stanno in byte/short/char
      if ((to === 'byte' || to === 'short' || to === 'char') && (from === 'int' || from === 'char' || from === 'short' || from === 'byte')) {
        const cv = constVal(n);
        if (cv !== null && cv >= LIM[to][0] && cv <= LIM[to][1]) return;
      }
      if (isNum(from) && isNum(to)) {
        const tip = from === 'double' || from === 'float' ? `Per tenere solo la parte intera scrivi (${to}) davanti al valore. Se invece ti servono i decimali, usa una variabile double.` : `Se sei sicuro che il valore ci stia, converti con (${to}) davanti al valore.`;
        err(n, `Possibile perdita di dati: un valore ${tn(from)} non entra in un ${tn(to)}`, (n.k === 'num' && n.isF && to === 'float') ? 'I numeri con la virgola sono double: per un float aggiungi f in fondo, per esempio 3.5f (oppure usa double).' : (n.k === 'num' && n.isL) ? 'Questo numero ha la L finale, quindi è un long.' : tip);
      }
      if (to === 'String' && from !== 'String') err(n, `Un valore ${tn(from)} non si può mettere in una String`, isNum(from) || from === 'boolean' ? 'Per trasformarlo in testo usa String.valueOf(x) oppure "" + x' + (from === 'char' ? '. Per un solo carattere puoi anche usare il tipo char.' : '') : '');
      if (from === 'String' && isNum(to)) err(n, `Un testo (String) non si può mettere in un ${tn(to)}`, to === 'char' ? 'Per un carattere si usano gli apici singoli: \'A\'. Da un testo prendi un carattere con testo.charAt(0).' : n.k === 'str' ? `Togli le virgolette: ${n.v} è un numero solo senza virgolette.` : (to === 'int' || to === 'long' ? 'Per convertire un testo in numero usa Integer.parseInt(testo).' : 'Per convertire un testo in numero usa Double.parseDouble(testo).'));
      if (from === 'String' && to === 'boolean') err(n, 'Un testo non si può mettere in un boolean', 'I valori boolean sono true e false, senza virgolette.');
      if (to === 'boolean') err(n, `Serve un valore vero o falso (boolean), non un ${tn(from)}`, n.k === 'asg' ? 'Hai scritto = (che assegna) al posto di == (che confronta)?' : 'In Java un numero non vale come vero o falso: scrivi un confronto, per esempio x != 0.');
      if (from === 'boolean') err(n, `Un valore vero/falso (boolean) non si può mettere in un ${tn(to)}`);
      if (to === 'Scanner' || from === 'Scanner') err(n, `Tipi incompatibili: ${tn(from)} e ${tn(to)}`);
      err(n, `Tipi incompatibili: ${tn(from)} non si può convertire in ${tn(to)}${what ? ' (' + what + ')' : ''}`);
    }

    // analisi di «assegnazione definita»: insiemi di variabili sicuramente inizializzate
    const ALL = null; // segnaposto per «codice irraggiungibile»
    const inter = (a, b) => a === ALL ? b : b === ALL ? a : new Set([...a].filter(x => b.has(x)));
    let DA = new Set(); // stato corrente
    let loopStack = []; // {breaks: [set]}
    let switchStack = [];

    function ty(n, scope) {
      const t = tyE(n, scope); n.t = t; return t;
    }
    function tyE(n, scope) {
      switch (n.k) {
        case 'num':
          if (n.commaNext) err(n, 'I numeri con la virgola in Java si scrivono con il punto', 'Scrivi 3.14 e non 3,14.');
          return n.isL ? 'long' : n.isFl ? 'float' : n.isF ? 'double' : 'int';
        case 'str': return 'String';
        case 'chr': return 'char';
        case 'bool': return 'boolean';
        case 'null': return 'null';
        case 'name': {
          const r = lookup(scope, n.name);
          if (!r) {
            if (STATIC_CLASSES.includes(n.name) || n.name === 'Scanner') { n.cls = n.name; return 'class:' + n.name; }
            if (/^(system|SYSTEM)$/.test(n.name)) err(n, `«${n.name}» si scrive con la S maiuscola: System`, 'In Java le maiuscole contano.');
            if (/^(math|MATH)$/.test(n.name)) err(n, `«${n.name}» si scrive con la M maiuscola: Math`);
            if (/^(string)$/.test(n.name)) err(n, 'String si scrive con la S maiuscola');
            const s = near(n.name, allNames(scope));
            if (/^(cout|cin|endl|printf|print|println)$/.test(n.name)) err(n, `«${n.name}» non esiste in Java`, 'Per stampare si usa System.out.println(…); per leggere si usa uno Scanner.');
            err(n, `«${n.name}» non esiste: non è stato dichiarato`, s ? `Forse intendevi «${s}»? In Java maiuscole e minuscole contano.` : 'Una variabile va dichiarata con il suo tipo prima di usarla, per esempio: int ' + n.name + ' = 0;');
          }
          const v = r.v; n.ref = v;
          if (v.field) {
            if (!v.isStatic && curM && curM.mods.static) err(n, `«${n.name}» non è static e non si può usare dentro un metodo static`, `Aggiungi static alla dichiarazione: static ${v.t} ${n.name} …`);
            n.global = true;
          } else if (!n.lhs && DA !== ALL && !DA.has(v)) {
            err(n, `La variabile «${n.name}» potrebbe non avere ancora un valore`, `Java non permette di leggere una variabile prima di averle dato un valore. Inizializzala quando la dichiari, per esempio: ${v.t === 'var' ? 'int' : tn(v.t)} ${n.name} = ${v.t === 'String' ? '""' : v.t === 'boolean' ? 'false' : v.t === 'char' ? "' '" : '0'};`);
          }
          if (v.cval !== undefined) n.cval = v.cval;
          return v.t;
        }
        case 'field': {
          const ot = ty(n.obj, scope);
          if (ot === 'class:System') {
            if (n.name === 'out' || n.name === 'err') return 'out';
            if (n.name === 'in') return 'instream';
            const s = near(n.name, ['out', 'in', 'err']);
            err(n, `System.${n.name} non esiste`, s ? `Forse intendevi System.${s}? Tutto minuscolo.` : 'Per stampare si usa System.out');
          }
          if (ot === 'class:Math') { if (n.name === 'PI') return 'double'; if (n.name === 'E') return 'double'; err(n, `Math.${n.name} non esiste`, 'Le costanti di Math sono Math.PI e Math.E.'); }
          if (ot === 'class:Integer' || ot === 'class:Long' || ot === 'class:Double' || ot === 'class:Short' || ot === 'class:Byte' || ot === 'class:Float' || ot === 'class:Character') {
            const base = { 'class:Integer': 'int', 'class:Long': 'long', 'class:Double': 'double', 'class:Short': 'short', 'class:Byte': 'byte', 'class:Float': 'float', 'class:Character': 'char' }[ot];
            if (n.name === 'MAX_VALUE' || n.name === 'MIN_VALUE') return base;
            err(n, `${ot.slice(6)}.${n.name} non esiste`, 'Le costanti disponibili sono MAX_VALUE e MIN_VALUE.');
          }
          if (ot === 'String') {
            if (n.name === 'length') err(n, 'La lunghezza di una String si ottiene con il metodo length(), con le parentesi', 'Scrivi testo.length()');
            err(n, `Le String non hanno un campo «${n.name}»`);
          }
          if (ot === 'out' && /^(println|print|printf)$/.test(n.name)) err(n, `Dopo ${n.name} servono le parentesi ( )`, `Per esempio: System.out.${n.name}("Ciao");`);
          err(n, `«${n.name}» non esiste qui`);
        }
        case 'un': {
          const t = ty(n.a, scope);
          if (n.op === '!') { if (t !== 'boolean') err(n, `L'operatore ! si usa solo con valori vero/falso (boolean), non con ${tn(t)}`); return 'boolean'; }
          if (!isNum(t)) err(n, `L'operatore ${n.op} si usa solo con i numeri`);
          if (n.op === '~' && !isIntT(t)) err(n, '~ si usa solo con i numeri interi');
          return promote(t, 'int');
        }
        case 'pre': case 'post': {
          const t = ty(n.a, scope);
          lvalue(n.a, scope, n.op);
          if (!isNum(t)) err(n, `${n.op} si usa solo con le variabili numeriche, non con ${tn(t)}`);
          return t;
        }
        case 'cast': {
          const t = ty(n.a, scope);
          if (t === 'boolean' || n.to === 'boolean') err(n, `Non si può convertire ${tn(t)} in ${n.to}`, 'In Java i valori vero/falso non sono numeri.');
          if (!isNum(t)) err(n, `Non si può convertire un ${tn(t)} in ${n.to} con un cast`, t === 'String' ? (n.to === 'int' ? 'Per un testo usa Integer.parseInt(testo).' : 'Per un testo usa Double.parseDouble(testo).') : '');
          return n.to;
        }
        case 'cond': {
          const c = ty(n.c, scope); if (c !== 'boolean') { assignable(n.c, 'boolean'); }
          const a = ty(n.a, scope), b = ty(n.b, scope);
          if (a === b) return a;
          if (isNum(a) && isNum(b)) return promote(a, b);
          if ((a === 'null' && isRef(b)) || (b === 'null' && isRef(a))) return a === 'null' ? b : a;
          err(n, `I due risultati dell'operatore ? : hanno tipi diversi (${tn(a)} e ${tn(b)})`, 'I due valori dopo ? e dopo : devono essere dello stesso tipo.');
        }
        case 'asg': {
          if (n.op === '=' && n.a.k === 'name') n.a.lhs = true;
          const lt = ty(n.a, scope);
          if (n.op === '=') {
            // il lato sinistro di = non va letto: annulla il controllo di inizializzazione appena fatto
            const rt = ty(n.b, scope);
            lvalue(n.a, scope, '=');
            assignable(n.b, lt);
            if (n.a.ref && DA !== ALL) DA.add(n.a.ref);
            return lt;
          }
          const rt = ty(n.b, scope);
          lvalue(n.a, scope, n.op);
          if (n.op === '+=' && lt === 'String') return lt;
          if (!isNum(lt) || !isNum(rt)) {
            if (lt === 'String') err(n, `Con le String si può usare solo +=, non ${n.op}`);
            err(n, `${n.op} si usa con i numeri, non con ${tn(isNum(lt) ? rt : lt)}`);
          }
          if (['&=', '|=', '^=', '<<=', '>>=', '>>>=', '%='].includes(n.op) && n.op !== '%=' && (!isIntT(lt) || !isIntT(rt))) err(n, `${n.op} si usa solo con gli interi`);
          return lt;
        }
        case 'bin': return tyBin(n, scope);
        case 'call': return tyCall(n, scope);
        case 'mcall': return tyM(n, scope);
        case 'new': {
          if (n.cls === 'Scanner') {
            if (!hasScanner) err(n, 'Scanner non è stato importato', 'Aggiungi in cima al file, prima della classe: import java.util.Scanner;');
            if (n.args.length !== 1) err(n, 'Lo Scanner si crea così: new Scanner(System.in)');
            const t = ty(n.args[0], scope);
            if (t !== 'instream') err(n.args[0], 'Lo Scanner per la tastiera si crea con System.in', 'Scrivi: new Scanner(System.in)');
            return 'Scanner';
          }
          if (n.cls === 'String') { if (n.args.length) err(n, 'new String(…) non serve: scrivi direttamente il testo tra virgolette'); return 'String'; }
          if (n.cls === 'InputStreamReader') {
            needImport(n, 'InputStreamReader');
            if (n.args.length !== 1 || ty(n.args[0], scope) !== 'instream') err(n, 'InputStreamReader per la tastiera si crea così: new InputStreamReader(System.in)');
            return 'InputStreamReader';
          }
          if (n.cls === 'BufferedReader') {
            needImport(n, 'BufferedReader');
            if (n.args.length !== 1) err(n, 'BufferedReader si crea così: new BufferedReader(new InputStreamReader(System.in))');
            const t = ty(n.args[0], scope);
            if (t === 'instream') err(n.args[0], 'BufferedReader non legge direttamente System.in', 'Mettilo dentro un InputStreamReader: new BufferedReader(new InputStreamReader(System.in))');
            if (t !== 'InputStreamReader') err(n.args[0], 'BufferedReader vuole un InputStreamReader', 'Scrivi: new BufferedReader(new InputStreamReader(System.in))');
            return 'BufferedReader';
          }
          if (n.cls in EXC) {
            needImport(n, n.cls);
            if (n.args.length > 1) err(n, `new ${n.cls}(…) accetta al massimo un messaggio`, `Per esempio: new ${n.cls}("valore non valido")`);
            if (n.args.length && ty(n.args[0], scope) !== 'String') err(n.args[0], 'Il messaggio di un\'eccezione è un testo (String)');
            return 'exc:' + n.cls;
          }
          if (n.cls === 'scanner') err(n, 'Scanner si scrive con la S maiuscola');
          if (n.cls === 'Random' || n.cls === 'ArrayList' || n.cls === 'StringBuilder') err(n, `${n.cls} lo vedrai nei corsi successivi`);
          err(n, `Non conosco la classe «${n.cls}»`, near(n.cls, ['Scanner']) ? 'Forse intendevi Scanner?' : '');
        }
        case 'switchx': return tySwitch(n.sw, scope, true);
      }
      err(n, 'Espressione non valida');
    }
    function lvalue(a, scope, op) {
      if (a.k === 'field') err(a, `Non puoi modificare ${a.obj.cls ? a.obj.cls + '.' : ''}${a.name}`, 'È una costante.');
      const v = a.ref;
      if (!v) return;
      if (v.fin && (v.field || DA === ALL || DA.has(v) || op !== '=')) err(a, `«${a.name}» è una costante (final) e non si può modificare`, 'Una variabile final riceve il suo valore una volta sola.');
    }
    function tyBin(n, scope) {
      const op = n.op;
      if (op === '&&' || op === '||') {
        const a = ty(n.a, scope);
        if (a !== 'boolean') { if (isNum(a)) err(n.a, `${op} unisce due condizioni vero/falso, ma a sinistra c'è un numero`, 'Scrivi un confronto completo da entrambe le parti, per esempio: x > 0 && x < 10'); assignable(n.a, 'boolean'); }
        const save = DA === ALL ? ALL : new Set(DA);
        const b = ty(n.b, scope);
        DA = save; // le assegnazioni a destra di && e || potrebbero non avvenire
        if (b !== 'boolean') { if (isNum(b)) err(n.b, `${op} unisce due condizioni vero/falso, ma a destra c'è un numero`, 'Scrivi un confronto completo da entrambe le parti, per esempio: x > 0 && x < 10 (e non x > 0 && < 10).'); assignable(n.b, 'boolean'); }
        return 'boolean';
      }
      const a = ty(n.a, scope), b = ty(n.b, scope);
      if (op === '+' && (a === 'String' || b === 'String')) {
        const cst = x => ['str', 'num', 'chr', 'bool'].includes(x.k) || (x.k === 'bin' && x.cst);
        n.cst = cst(n.a) && cst(n.b);
        if (a === 'void' || b === 'void') err(n, 'Un metodo void non restituisce nulla: non si può unire a un testo');
        if (a === 'Scanner' || b === 'Scanner' || a.startsWith('class:') || b.startsWith('class:') || a === 'out' || b === 'out') err(n, 'Questo valore non si può unire a un testo');
        return 'String';
      }
      if (op === '==' || op === '!=') {
        if (isNum(a) && isNum(b)) return 'boolean';
        if (a === 'boolean' && b === 'boolean') return 'boolean';
        if (isRef(a) && isRef(b) && a !== b && a !== 'null' && b !== 'null') err(n, `Non si può confrontare ${tn(a)} con ${tn(b)}`);
        if (isRef(a) && isRef(b) && !(a === 'String' && b === 'String')) return 'boolean';
        if ((a === 'String' || a === 'null') && (b === 'String' || b === 'null')) {
          if (a === 'String' && b === 'String') warnings.push({ line: n.line, msg: `Stai confrontando due testi con ${op}`, tip: `In Java ${op} tra String controlla se sono lo stesso oggetto, non se hanno le stesse lettere: con testi letti dalla tastiera dà risultati sbagliati. Usa ${op === '!=' ? '!a.equals(b)' : 'a.equals(b)'}.` });
          return 'boolean';
        }
        if (a === 'Scanner' && b === 'null' || a === 'null' && b === 'Scanner') return 'boolean';
        if ((a === 'String' && b === 'char') || (a === 'char' && b === 'String')) err(n, 'Non si può confrontare un testo (String) con un carattere (char)', 'Il testo va tra virgolette doppie "a", il carattere tra apici singoli \'a\'. Per il primo carattere di un testo usa testo.charAt(0).');
        err(n, `Non si può confrontare ${tn(a)} con ${tn(b)}`, (a === 'String' && isNum(b)) || (b === 'String' && isNum(a)) ? 'Un testo e un numero sono tipi diversi. Se il numero è scritto tra virgolette, toglile.' : '');
      }
      if (['<', '>', '<=', '>='].includes(op)) {
        if (isNum(a) && isNum(b)) return 'boolean';
        if (a === 'String' && b === 'String') err(n, `Le String non si confrontano con ${op}`, 'Per l\'ordine alfabetico usa a.compareTo(b) < 0');
        if (a === 'boolean' || b === 'boolean') err(n, `Non si può usare ${op} con valori vero/falso`, 'Per controllare se un numero è in un intervallo scrivi due confronti: x >= 1 && x <= 10');
        err(n, `Non si può usare ${op} tra ${tn(a)} e ${tn(b)}`);
      }
      if (['&', '|', '^'].includes(op)) {
        if (a === 'boolean' && b === 'boolean') return 'boolean';
        if (isIntT(a) && isIntT(b)) return promote(a, b);
        err(n, `L'operatore ${op} non va bene qui`, op === '&' || op === '|' ? `Per unire due condizioni si usa ${op}${op} (doppio).` : '');
      }
      if (['<<', '>>', '>>>'].includes(op)) { if (!isIntT(a) || !isIntT(b)) err(n, `${op} si usa solo con gli interi`); return promote(a, 'int'); }
      if (!isNum(a) || !isNum(b)) {
        const other = isNum(a) ? b : a;
        if (op === '-' && (a === 'String' || b === 'String')) err(n, 'Non si può sottrarre da un testo', 'Se è un calcolo dentro una stampa, mettilo tra parentesi: "Totale: " + (a - b)');
        if ((op === '*' || op === '/') && (a === 'String' || b === 'String')) err(n, `Non si può usare ${op} con un testo`, 'Se il calcolo è dentro una stampa, mettilo tra parentesi: "Risultato: " + (a * b)');
        if (other === 'boolean') err(n, `Non si può usare ${op} con un valore vero/falso`);
        err(n, `L'operatore ${op} non funziona con ${tn(other)}`);
      }
      return promote(a, b);
    }
    function argTypes(n, scope) { return n.args.map(a => ty(a, scope)); }
    function tyCall(n, scope) {
      const list = methods.get(n.f);
      if (!list) {
        if (/^(println|print|printf)$/.test(n.f)) err(n, `${n.f} da solo non esiste: si scrive System.out.${n.f}(…)`);
        if (/^(sqrt|pow|abs|max|min|round)$/.test(n.f)) err(n, `${n.f} si scrive Math.${n.f}(…)`, 'Le funzioni matematiche stanno nella classe Math: Math.sqrt(x), Math.pow(a, b)…');
        const s = near(n.f, [...methods.keys()]);
        err(n, `Il metodo «${n.f}» non esiste`, s ? `Forse intendevi «${s}»?` : 'Controlla il nome: in Java maiuscole e minuscole contano.');
      }
      const ats = argTypes(n, scope);
      const ok = list.filter(m => m.params.length === ats.length && m.params.every((p, i) => widens(ats[i], p.type.base) || ats[i] === p.type.base || (ats[i] === 'null' && isRef(p.type.base))));
      if (!ok.length) {
        const m0 = list.find(m => m.params.length === ats.length) || list[0];
        if (m0.params.length !== ats.length) err(n, `${n.f} vuole ${m0.params.length} valor${m0.params.length === 1 ? 'e' : 'i'} tra parentesi, ma ne hai ${ats.length === 1 ? 'passato 1' : 'passati ' + ats.length}`, `La sua definizione è: ${n.f}(${m0.params.map(p => p.type.base + ' ' + p.name).join(', ')})`);
        const i = m0.params.findIndex((p, k) => !(widens(ats[k], p.type.base) || ats[k] === p.type.base));
        assignable(n.args[i], m0.params[i].type.base, 'parametro ' + m0.params[i].name + ' di ' + n.f);
      }
      // il più specifico: preferisce i tipi esatti
      ok.sort((x, y) => y.params.filter((p, i) => p.type.base === ats[i]).length - x.params.filter((p, i) => p.type.base === ats[i]).length);
      const m = ok[0];
      if (!m.mods.static && curM.mods.static) err(n, `Il metodo ${n.f} non è static e non si può chiamare da main`, `Aggiungi static: static ${m.type.base} ${n.f}(…)`);
      n.fn = m;
      return m.type.base;
    }
    function tyM(n, scope) {
      const ot = ty(n.obj, scope);
      const ats = () => argTypes(n, scope);
      const argc = (k, what) => { if (n.args.length !== k) err(n, `${what || n.m} vuole ${k} valor${k === 1 ? 'e' : 'i'} tra parentesi, ma ne ha ${n.args.length}`); };
      if (ot === 'out') {
        const a = ats();
        if (n.m === 'println') { if (a.length > 1) err(n.args[1], 'println stampa un solo valore', 'Per unire più pezzi usa il +: System.out.println("Anni: " + eta);'); if (a[0] === 'void') err(n.args[0], 'Questo metodo è void: non restituisce niente da stampare'); return 'void'; }
        if (n.m === 'print') { if (a.length !== 1) err(n, a.length ? 'print stampa un solo valore' : 'print vuole un valore tra parentesi', 'Per unire più pezzi usa il +. Per andare solo a capo usa System.out.println();'); if (a[0] === 'void') err(n.args[0], 'Questo metodo è void: non restituisce niente da stampare'); return 'void'; }
        if (n.m === 'printf' || n.m === 'format') { if (!a.length || a[0] !== 'String') err(n, 'printf vuole come primo valore il testo con i segnaposto', 'Per esempio: System.out.printf("Media: %.2f%n", media);'); checkFmt(n); return 'void'; }
        if (n.m === 'flush') return 'void';
        const s = near(n.m, ['println', 'print', 'printf']);
        err(n, `System.out.${n.m} non esiste`, s ? `Forse intendevi ${s}? Si scrive tutto minuscolo.` : 'I metodi per stampare sono print, println e printf.');
      }
      if (ot === 'BufferedReader') {
        if (n.m === 'readLine' || n.m === 'close' || n.m === 'read') {
          if (n.args.length) err(n, `${n.m}() non vuole valori tra parentesi`);
          raise(n, 'IOException');
          return n.m === 'readLine' ? 'String' : n.m === 'read' ? 'int' : 'void';
        }
        const s = near(n.m, ['readLine', 'close']);
        err(n, `BufferedReader non ha il metodo ${n.m}`, s ? `Forse intendevi ${s}? (readLine: L maiuscola)` : 'Per leggere una riga si usa readLine().');
      }
      if (ot === 'InputStreamReader') err(n, 'Per leggere le righe usa un BufferedReader', 'BufferedReader tastiera = new BufferedReader(input); poi tastiera.readLine()');
      if (typeof ot === 'string' && ot.startsWith('exc:')) {
        if (n.args.length) err(n, `${n.m}() non vuole valori tra parentesi`);
        if (n.m === 'getMessage' || n.m === 'toString' || n.m === 'getLocalizedMessage') return 'String';
        if (n.m === 'printStackTrace') return 'void';
        err(n, `Un'eccezione non ha il metodo ${n.m}`, 'I metodi più usati sono getMessage() e printStackTrace().');
      }
      if (ot === 'Scanner') {
        if (!(n.m in SCANNER_M)) { const s = near(n.m, Object.keys(SCANNER_M)); err(n, `Lo Scanner non ha il metodo ${n.m}`, s ? `Forse intendevi ${s}? Attenzione a maiuscole e minuscole (nextInt, nextLine).` : 'I metodi più usati sono nextInt(), nextDouble(), next() e nextLine().'); }
        if (n.args.length) err(n, `${n.m}() non vuole valori tra parentesi`);
        return SCANNER_M[n.m];
      }
      if (ot === 'String') {
        const a = ats();
        const spec = STRING_M[n.m];
        if (!spec) {
          if (n.m === 'size' || n.m === 'lenght' || n.m === 'Length') err(n, `Le String non hanno ${n.m}()`, 'La lunghezza si ottiene con length()');
          const s = near(n.m, Object.keys(STRING_M));
          err(n, `Le String non hanno il metodo ${n.m}`, s ? `Forse intendevi ${s}?` : '');
        }
        const forms = [spec[0], spec[2]].filter(Boolean);
        const okF = forms.find(f => f.length === a.length && f.every((pt, i) => pt === 'any' || (pt === 'S' ? (a[i] === 'String' || a[i] === 'char') : widens(a[i], pt))));
        if (!okF) {
          const f0 = forms.find(f => f.length === a.length) || forms[0];
          if (f0.length !== a.length) err(n, `${n.m} vuole ${forms.map(f => f.length).join(' o ')} valor${f0.length === 1 ? 'e' : 'i'} tra parentesi`);
          const i = f0.findIndex((pt, k) => !(pt === 'any' || (pt === 'S' ? (a[k] === 'String' || a[k] === 'char') : widens(a[k], pt))));
          err(n.args[i], `${n.m} non accetta un ${tn(a[i])} qui`, n.m === 'charAt' || n.m === 'substring' ? 'Le posizioni sono numeri interi (int).' : '');
        }
        if (n.m === 'replace' && a[0] !== a[1]) err(n, 'replace vuole due valori dello stesso tipo (due char o due String)');
        if (n.m === 'equals' && a[0] !== 'String' && a[0] !== 'null') warnings.push({ line: n.line, msg: `equals confronta un testo con un ${tn(a[0])}: il risultato sarà sempre false`, tip: 'Confronta testi con testi.' });
        return spec[1];
      }
      if (ot && ot.startsWith('class:')) return tyStatic(ot.slice(6), n, scope);
      if (isNum(ot) || ot === 'boolean') err(n, `Un ${tn(ot)} è un valore semplice e non ha metodi`, ot === 'int' && n.m === 'length' ? 'Per contare le cifre puoi trasformarlo in testo: String.valueOf(x).length()' : n.m === 'equals' ? 'Per confrontare numeri usa ==' : '');
      if (ot === 'instream') err(n, 'Per leggere dalla tastiera crea uno Scanner', 'Scanner in = new Scanner(System.in); e poi in.nextInt()');
      err(n, `Metodo ${n.m} non disponibile qui`);
    }
    function tyStatic(c, n, scope) {
      const a = argTypes(n, scope);
      const need = (k) => { if (a.length !== k) err(n, `${c}.${n.m} vuole ${k} valor${k === 1 ? 'e' : 'i'} tra parentesi`); };
      const num = i => { if (!isNum(a[i])) err(n.args[i], `${c}.${n.m} lavora con i numeri, ma gli hai passato ${a[i] === 'String' ? 'un testo' : 'un ' + tn(a[i])}`, a[i] === 'String' ? 'Prima trasforma il testo in numero con Integer.parseInt o Double.parseDouble.' : ''); };
      if (c === 'Math') {
        if (!(n.m in MATH_F)) { const s = near(n.m, Object.keys(MATH_F)); err(n, `Math.${n.m} non esiste`, s ? `Forse intendevi Math.${s}?` : ''); }
        need(MATH_F[n.m]); a.forEach((_, i) => num(i));
        switch (n.m) {
          case 'abs': return promote(a[0], 'int') === 'int' ? 'int' : promote(a[0], 'int');
          case 'max': case 'min': return promote(a[0], a[1]);
          case 'round': return a[0] === 'float' ? 'int' : 'long';
          case 'floorDiv': case 'floorMod': if (!isIntT(a[0]) || !isIntT(a[1])) err(n, `Math.${n.m} vuole numeri interi`); return promote(a[0], a[1]);
          default: return 'double';
        }
      }
      if (c === 'Integer' || c === 'Long' || c === 'Short' || c === 'Byte') {
        const base = { Integer: 'int', Long: 'long', Short: 'short', Byte: 'byte' }[c];
        if (n.m === 'parseInt' || n.m === 'parseLong' || n.m === 'valueOf' && a[0] === 'String') { need(1); if (a[0] !== 'String') err(n.args[0], `${c}.${n.m} trasforma un testo in numero, ma gli hai passato un ${tn(a[0])}`, 'Se hai già un numero non serve convertirlo.'); return base; }
        if (n.m === 'toString' || n.m === 'toBinaryString' || n.m === 'toHexString') { need(1); num(0); return 'String'; }
        if (n.m === 'max' || n.m === 'min' || n.m === 'sum') { need(2); num(0); num(1); return base; }
        err(n, `${c}.${n.m} non esiste`, c === 'Integer' ? 'Il metodo più usato è Integer.parseInt(testo).' : '');
      }
      if (c === 'Double' || c === 'Float') {
        if (n.m === 'parseDouble' || n.m === 'parseFloat') { need(1); if (a[0] !== 'String') err(n.args[0], `${c}.${n.m} trasforma un testo in numero`); return c === 'Double' ? 'double' : 'float'; }
        if (n.m === 'toString') { need(1); num(0); return 'String'; }
        if (n.m === 'isNaN' || n.m === 'isInfinite') { need(1); num(0); return 'boolean'; }
        err(n, `${c}.${n.m} non esiste`, 'Il metodo più usato è Double.parseDouble(testo).');
      }
      if (c === 'Boolean') { if (n.m === 'parseBoolean') { need(1); return 'boolean'; } err(n, `Boolean.${n.m} non esiste`); }
      if (c === 'Character') {
        const B = ['isDigit', 'isLetter', 'isLetterOrDigit', 'isUpperCase', 'isLowerCase', 'isWhitespace', 'isAlphabetic'];
        if (B.includes(n.m)) { need(1); if (a[0] !== 'char' && a[0] !== 'int') err(n.args[0], `Character.${n.m} vuole un carattere (char)`, a[0] === 'String' ? 'Per il carattere di un testo usa testo.charAt(i).' : ''); return 'boolean'; }
        if (n.m === 'toUpperCase' || n.m === 'toLowerCase') { need(1); if (a[0] !== 'char') err(n.args[0], `Character.${n.m} vuole un carattere (char)`); return 'char'; }
        if (n.m === 'getNumericValue') { need(1); return 'int'; }
        if (n.m === 'toString') { need(1); return 'String'; }
        err(n, `Character.${n.m} non esiste`);
      }
      if (c === 'String') {
        if (n.m === 'valueOf') { need(1); if (a[0] === 'void') err(n, 'Valore mancante'); return 'String'; }
        if (n.m === 'format') { if (!a.length || a[0] !== 'String') err(n, 'String.format vuole come primo valore il testo con i segnaposto'); checkFmt(n); return 'String'; }
        if (n.m === 'join') err(n, 'String.join lo vedrai nel Corso 2');
        err(n, `String.${n.m} non esiste`, 'I metodi static più usati sono String.valueOf(x) e String.format(…).');
      }
      if (c === 'System') {
        if (n.m === 'exit') { need(1); num(0); return 'void'; }
        if (n.m === 'currentTimeMillis' || n.m === 'nanoTime') { need(0); return 'long'; }
        err(n, `System.${n.m} non esiste`, n.m === 'println' ? 'Si scrive System.out.println(…)' : '');
      }
      if (c === 'Scanner') err(n, 'I metodi dello Scanner si chiamano sulla variabile, non sulla classe', 'Per esempio: Scanner in = new Scanner(System.in); poi in.nextInt()');
      err(n, `${c}.${n.m} non è disponibile nel Corso 1`);
    }
    function checkFmt(n) {
      const f = n.args[0];
      if (f.k !== 'str') return;
      const re = /%([-#+ 0,(]*)(\d+)?(\.\d+)?([a-zA-Z%])/g; let m, k = 1;
      while ((m = re.exec(f.v))) {
        const c = m[4];
        if (c === 'n' || c === '%') continue;
        if (!'dsfcbxeSXEo'.includes(c)) err(f, `%${c} non è un segnaposto valido`, 'I più usati: %d interi, %f decimali (%.2f con 2 decimali), %s testi, %c caratteri, %n a capo.');
        const a = n.args[k];
        if (!a) err(n, `Il segnaposto %${c} non ha un valore corrispondente`, 'Dopo il testo servono tanti valori quanti sono i segnaposto, separati da virgole.');
        const t = a.t;
        if (c === 'd' && !isIntT(t) || c === 'd' && t === 'char') err(a, `%d vuole un numero intero, ma qui c'è un ${tn(t)}`, t === 'double' || t === 'float' ? 'Per i decimali usa %f (per esempio %.2f).' : '');
        if ((c === 'f' || c === 'e' || c === 'E') && t !== 'double' && t !== 'float') err(a, `%${c} vuole un numero decimale (double), ma qui c'è un ${tn(t)}`, isIntT(t) ? 'Per gli interi usa %d.' : '');
        if (c === 'c' && t !== 'char' && t !== 'int') err(a, `%c vuole un carattere (char), non un ${tn(t)}`);
        k++;
      }
      if (k < n.args.length) warnings.push({ line: n.line, msg: 'printf ha più valori che segnaposto', tip: 'I valori in più vengono ignorati: forse manca un %d o un %s nel testo.' });
    }

    /* istruzioni: tipi + assegnazione definita + raggiungibilità */
    function block(stmts, scope) {
      const sc = { vars: new Map(), parent: scope };
      let reach = true;
      for (const s of stmts) {
        if (!reach) err(s, 'Istruzione irraggiungibile: non verrà mai eseguita', 'Le righe dopo break, continue o return (nello stesso blocco) non vengono mai eseguite: spostale o cancellale.');
        reach = stmt(s, sc);
      }
      return reach;
    }
    // restituisce true se l'istruzione può terminare normalmente
    function stmt(s, scope) {
      switch (s.k) {
        case 'block': return block(s.stmts, scope);
        case 'empty': return true;
        case 'decl': {
          let t = s.type.base;
          if (t in EXC || IO_T.includes(t)) needImport(s.type, t);
          if (t in EXC) t = 'exc:' + t;
          for (const d of s.decls) {
            let tt = t;
            if (d.init) {
              const it = ty(d.init, scope);
              if (t === 'var') { if (it === 'null') err(d.init, 'Con var non si può usare null', 'var deve capire il tipo dal valore.'); if (it === 'void') err(d.init, 'Questo metodo è void: non restituisce un valore'); tt = it; }
              else assignable(d.init, t);
            }
            const extra = { fin: !!s.fin };
            if (s.fin && d.init) { const cv = constVal(d.init); if (cv !== null && isIntT(tt)) extra.cval = cv; }
            declare(scope, d.name, tt, d, extra);
            d.t = tt;
            if (d.init && DA !== ALL) DA.add(scope.vars.get(d.name));
            d.cell = scope.vars.get(d.name);
          }
          s.t = t;
          return true;
        }
        case 'exprs': s.es.forEach(e => { ty(e, scope); exprStmt(e); }); return true;
        case 'expr': ty(s.e, scope); exprStmt(s.e); return true;
        case 'if': {
          condition(s.c, scope, 'if');
          const before = DA === ALL ? ALL : new Set(DA);
          const ra = stmt(s.a, scope); const afterA = ra ? DA : ALL;
          DA = before === ALL ? ALL : new Set(before);
          let rb = true, afterB = DA;
          if (s.b) { rb = stmt(s.b, scope); afterB = rb ? DA : ALL; }
          DA = inter(afterA, afterB);
          if (DA === ALL && (ra || rb)) DA = new Set();
          return ra || rb;
        }
        case 'while': case 'for': case 'do': return loop(s, scope);
        case 'switch': return swStmt(s, scope);
        case 'break': {
          if (!loopStack.length && !switchStack.length) err(s, 'break si può usare solo dentro un ciclo o uno switch');
          const tgt = switchStack.length && (!loopStack.length || switchStack[switchStack.length - 1].depth >= loopStack.length) ? switchStack[switchStack.length - 1] : loopStack[loopStack.length - 1];
          tgt.breaks.push(DA === ALL ? ALL : new Set(DA)); tgt.hasBreak = true;
          DA = ALL; return false;
        }
        case 'continue': if (!loopStack.length) err(s, 'continue si può usare solo dentro un ciclo'); DA = ALL; return false;
        case 'throw': {
          const t = ty(s.e, scope);
          if (t === 'null') err(s.e, 'Non si può lanciare null');
          if (!(typeof t === 'string' && t.startsWith('exc:'))) err(s.e, 'Con throw si lancia un\'eccezione', 'Per esempio: throw new IllegalArgumentException("età non valida");');
          raise(s, t.slice(4));
          DA = ALL; return false;
        }
        case 'try': {
          const before = DA === ALL ? ALL : new Set(DA);
          const names = [];
          s.catches.forEach(c => c.types.forEach(tp => {
            if (!(tp.name in EXC)) { const sg = near(tp.name, Object.keys(EXC)); err(tp, `«${tp.name}» non è un'eccezione conosciuta`, sg ? `Forse intendevi ${sg}?` : 'L\'eccezione più generale è Exception: catch (Exception e)'); }
            needImport(tp, tp.name);
            const prevC = names.find(x => isSubExc(tp.name, x));
            if (prevC) err(tp, `${tp.name} è già catturata dal catch di ${prevC} più sopra`, 'Metti prima i catch delle eccezioni più specifiche e per ultimo quello di Exception.');
            names.push(tp.name);
          }));
          const frame = { catches: names, thrown: new Set() };
          tryStack.push(frame);
          const rTry = stmt(s.body, scope);
          tryStack.pop();
          const ends = [rTry ? DA : ALL];
          let anyNormal = rTry;
          s.catches.forEach(c => {
            c.types.forEach(tp => {
              if (isChecked(tp.name) && tp.name !== 'Exception' && tp.name !== 'Throwable' && ![...frame.thrown].some(x => isSubExc(x, tp.name) || isSubExc(tp.name, x)))
                err(tp, `Nel try non c'è niente che possa lanciare ${tp.name}`, 'javac lo considera un errore: togli questo catch oppure usa catch (Exception e).');
            });
            DA = before === ALL ? ALL : new Set(before);
            const cs = { vars: new Map(), parent: scope };
            const ct = c.types.length === 1 ? c.types[0].name : 'Exception';
            declare(cs, c.name, 'exc:' + ct, { line: c.nline, col: c.ncol });
            if (DA !== ALL) DA.add(cs.vars.get(c.name));
            c.cell = cs.vars.get(c.name); c.ct = ct;
            const r = block(c.body.stmts, cs);
            if (r) anyNormal = true;
            ends.push(r ? DA : ALL);
          });
          let after = ends.reduce((a, b) => inter(a, b), ALL);
          if (s.fin) {
            DA = before === ALL ? ALL : new Set(before);
            const rf = stmt(s.fin, scope);
            if (!rf) { DA = ALL; return false; }
            if (after !== ALL && DA !== ALL) DA.forEach(v => after.add(v));
          }
          DA = after === ALL ? (anyNormal ? new Set() : ALL) : after;
          return anyNormal;
        }
        case 'return': {
          const rt = curM.type.base;
          if (!s.e) { if (rt !== 'void') err(s, `Il metodo ${curM.name} deve restituire un valore ${tn(rt)}`, `Scrivi return seguito da un valore, per esempio: return 0;`); }
          else {
            if (rt === 'void') err(s.e, `Il metodo ${curM.name} è void: non può restituire un valore`, curM.name === 'main' ? 'In Java main non restituisce niente: per terminare basta return; senza valore (o arrivare alla fine).' : 'Togli il valore dopo return, oppure cambia void nel tipo giusto.');
            ty(s.e, scope); assignable(s.e, rt);
          }
          DA = ALL; return false;
        }
      }
      err(s, 'Istruzione non valida');
    }
    function exprStmt(e) {
      if (e.paren && e.k !== 'asg') err(e, 'Questa riga calcola un valore ma non lo usa: non è un\'istruzione valida in Java');
      if (!['asg', 'pre', 'post', 'call', 'mcall', 'new', 'switchx'].includes(e.k)) {
        if (e.k === 'bin' && e.op === '==') err(e, 'Questa riga confronta due valori ma non usa il risultato', 'Per mettere un valore in una variabile si usa = (uno solo).');
        if (e.k === 'str') err(e, 'Un testo da solo non è un\'istruzione', 'Per stamparlo scrivi: System.out.println("…");');
        if (e.k === 'field' && e.obj && e.obj.t === 'out') err(e, `Dopo ${e.name} servono le parentesi`, `System.out.${e.name}(…);`);
        err(e, 'Questa riga calcola un valore ma non lo usa: non è un\'istruzione valida in Java', 'Forse volevi salvarlo in una variabile (x = …;) o stamparlo (System.out.println(…);).');
      }
      if (e.k === 'mcall' && e.obj.t === 'String' && /^(toUpperCase|toLowerCase|trim|replace|substring|concat|strip|repeat)$/.test(e.m)) warnings.push({ line: e.line, msg: `${e.m}() non modifica il testo: ne crea uno nuovo`, tip: `Le String in Java non cambiano mai. Salva il risultato: testo = testo.${e.m}(…);` });
    }
    function condition(c, scope, what) {
      const t = ty(c, scope);
      if (t !== 'boolean') {
        if (c.k === 'asg' && c.op === '=') err(c, `Nella condizione del ${what} hai scritto = (che assegna) al posto di == (che confronta)`, 'Per confrontare si usa ==, per esempio: if (x == 7)');
        if (isNum(t)) err(c, `La condizione del ${what} deve essere vera o falsa, ma qui c'è un numero`, 'In Java serve un confronto, per esempio x != 0 oppure x > 5.');
        if (t === 'String') err(c, `La condizione del ${what} deve essere vera o falsa, ma qui c'è un testo`, 'Per confrontare testi usa .equals(): if (risposta.equals("si"))');
        assignable(c, 'boolean');
      }
    }
    const isTrue = c => c && c.k === 'bool' && c.v === true && !c.paren || (c && c.k === 'bool' && c.v);
    function loop(s, scope) {
      const fe = { vars: new Map(), parent: scope };
      const L = { breaks: [], hasBreak: false };
      if (s.k === 'for' && s.init) stmt(s.init, fe);
      if (s.k === 'do') {
        loopStack.push(L);
        stmt(s.body, fe);
        loopStack.pop();
        if (DA === ALL) DA = new Set(); // continue alla fine: approssimazione prudente
        condition(s.c, fe, 'while');
        const inf = isTrue(s.c);
        DA = L.breaks.reduce((acc, b) => inter(acc, b), inf ? ALL : DA);
        if (DA === ALL) DA = new Set();
        return !inf || L.hasBreak;
      }
      if (s.c) condition(s.c, fe, s.k);
      const inf = !s.c || isTrue(s.c);
      if (s.c && s.c.k === 'bool' && !s.c.v) err(s.body, 'Istruzione irraggiungibile: la condizione è sempre falsa', 'Il corpo di questo ciclo non verrà mai eseguito.');
      const before = DA === ALL ? ALL : new Set(DA);
      loopStack.push(L);
      stmt(s.body, fe);
      if (s.k === 'for') { DA = before === ALL ? ALL : new Set(before); s.steps.forEach(e => { ty(e, fe); exprStmt(e); }); }
      loopStack.pop();
      DA = L.breaks.reduce((acc, b) => inter(acc, b), inf ? ALL : before);
      if (DA === ALL) DA = new Set();
      return !inf || L.hasBreak;
    }
    function caseVal(lb, ct, scope, seen) {
      const t = ty(lb.e, scope);
      if (ct === 'String') { if (lb.e.k !== 'str') err(lb.e, 'Con uno switch su String i casi sono testi tra virgolette', 'Per esempio: case "si":'); lb.val = lb.e.v; }
      else {
        if (t === 'String') err(lb.e, `Questo case è un testo, ma lo switch lavora con ${tn(ct)}`, ct === 'char' ? "I caratteri vanno tra apici singoli: case 'a':" : 'Togli le virgolette.');
        const cv = constVal(lb.e);
        if (cv === null) err(lb.e, 'Il valore di un case deve essere una costante', 'Per esempio: case 3: oppure case \'a\':');
        assignable(lb.e, ct);
        lb.val = cv;
      }
      const key = String(lb.val);
      if (seen.has(key)) err(lb.e, `Il caso ${lb.e.k === 'str' ? '"' + lb.val + '"' : lb.e.k === 'chr' ? "'" + String.fromCharCode(lb.val) + "'" : lb.val} è ripetuto due volte`);
      seen.add(key);
    }
    function swHead(s, scope) {
      const ct = ty(s.c, scope);
      if (ct === 'double' || ct === 'float' || ct === 'long' || ct === 'boolean') err(s.c, `switch non funziona con ${tn(ct)}`, ct === 'boolean' ? 'Per vero/falso usa if … else.' : 'switch funziona con int, char e String. Per i decimali usa una catena di if / else if.');
      if (!(isIntT(ct) || ct === 'String')) err(s.c, `switch non funziona con ${tn(ct)}`);
      return ct;
    }
    function swStmt(s, scope) {
      const ct = swHead(s, scope);
      const seen = new Set();
      const before = DA === ALL ? ALL : new Set(DA);
      const SW = { breaks: [], hasBreak: false, depth: loopStack.length };
      if (s.arrow) {
        const ends = []; let anyNormal = false; let hasDef = false;
        for (const arm of s.arms) {
          if (arm.def) { if (hasDef) err(arm, 'default è scritto due volte'); hasDef = true; }
          arm.vals.forEach(v => caseVal(v, ct, scope, seen));
          DA = before === ALL ? ALL : new Set(before);
          switchStack.push(SW);
          let r;
          if (arm.body.k === 'arrowExpr') { ty(arm.body.e, scope); exprStmt(arm.body.e); r = true; }
          else r = stmt(arm.body, { vars: new Map(), parent: scope });
          switchStack.pop();
          if (r) { anyNormal = true; ends.push(DA); }
        }
        SW.breaks.forEach(b => ends.push(b));
        DA = hasDef ? ends.reduce((a, b) => inter(a, b), ALL) : before;
        if (DA === ALL) DA = new Set();
        return !hasDef || anyNormal || SW.hasBreak;
      }
      let hasDef = false;
      for (const lb of s.labels) { if (lb.def) { if (hasDef) err(lb, 'default è scritto due volte'); hasDef = true; } else caseVal(lb, ct, scope, seen); }
      const se = { vars: new Map(), parent: scope };
      switchStack.push(SW);
      let reach = true;
      const labelAt = new Set(s.labels.map(l => l.idx));
      DA = before === ALL ? ALL : new Set(before);
      s.items.forEach((it, i) => {
        if (labelAt.has(i)) { DA = before === ALL ? ALL : new Set(before); reach = true; }
        if (!reach) err(it, 'Istruzione irraggiungibile', 'Dopo break il codice dello stesso case non viene eseguito: forse manca un case prima di questa riga.');
        reach = stmt(it, se);
      });
      switchStack.pop();
      const ends = SW.breaks.slice(); if (reach) ends.push(DA);
      DA = hasDef ? ends.reduce((a, b) => inter(a, b), ALL) : before;
      if (DA === ALL) DA = new Set();
      return !hasDef || reach || SW.hasBreak;
    }
    function tySwitch(s, scope) {
      const ct = swHead(s, scope);
      if (!s.arrow) err(s, 'Uno switch usato come valore deve usare la freccia ->', 'Per esempio: String nome = switch (g) { case 1 -> "Lunedì"; default -> "?"; };');
      const seen = new Set(); let rt = null, hasDef = false;
      const before = DA === ALL ? ALL : new Set(DA);
      for (const arm of s.arms) {
        if (arm.def) hasDef = true;
        arm.vals.forEach(v => caseVal(v, ct, scope, seen));
        if (arm.body.k !== 'arrowExpr') err(arm.body, 'In uno switch usato come valore, ogni caso dopo -> deve dare un valore', 'Per esempio: case 1 -> "uno";');
        DA = before === ALL ? ALL : new Set(before);
        const t = ty(arm.body.e, scope);
        if (t === 'void') err(arm.body.e, 'Questo caso non produce un valore');
        rt = rt === null ? t : rt === t ? t : isNum(rt) && isNum(t) ? promote(rt, t) : err(arm.body.e, `I casi dello switch danno valori di tipo diverso (${tn(rt)} e ${tn(t)})`);
      }
      DA = before;
      if (!hasDef) err(s, 'Uno switch usato come valore deve avere il caso default', 'Aggiungi: default -> valore;');
      s.t = rt; return rt;
    }

    // corpo dei metodi
    for (const m of cls.methods) {
      curM = m;
      const ms = { vars: new Map(), parent: classScope };
      DA = new Set(); loopStack = []; switchStack = []; tryStack = [];
      (m.throwsList || []).forEach(d => needImport(d, d.name));
      for (const p of m.params) { declare(ms, p.name, p.type.base, p, { fin: p.fin }); DA.add(ms.vars.get(p.name)); }
      const reach = block(m.body.stmts, ms);
      if (reach && m.type.base !== 'void') err({ line: m.endLine, col: 1 }, `Manca il return alla fine del metodo ${m.name}`, `Un metodo ${tn(m.type.base)} deve restituire un valore in ogni caso: aggiungi return …; prima della }`);
    }
    // inizializzazione dei campi (dopo i metodi, così i nomi sono tutti noti)
    curM = { mods: { static: true }, type: { base: 'void' }, name: '<campo>' };
    for (const f of cls.fields) for (const d of f.decls) {
      DA = ALL;
      if (d.init) { ty(d.init, classScope); assignable(d.init, f.type.base); }
      else if (f.mods.final) err(d, `La costante «${d.name}» non ha un valore`, `Scrivi per esempio: static final ${f.type.base} ${d.name} = …;`);
      d.cell = classScope.vars.get(d.name);
    }
    return { decls, main, methods, classScope };
  }

  /* ---------- esecuzione ---------- */
  class Sig { constructor(k, v) { this.k = k; this.v = v; } }
  const BRK = new Sig('b'), CNT = new Sig('c');
  const chrS = v => String.fromCharCode(v);
  function conv(v, from, to) {
    if (from === to || to === 'var') return v;
    switch (to) {
      case 'double': return typeof v === 'bigint' ? Number(v) : v;
      case 'float': return Math.fround(typeof v === 'bigint' ? Number(v) : v);
      case 'long':
        if (typeof v === 'bigint') return v;
        if (from === 'double' || from === 'float') { if (Number.isNaN(v)) return 0n; if (v >= 9223372036854775807) return 9223372036854775807n; if (v <= -9223372036854775808) return -9223372036854775808n; return BigInt(Math.trunc(v)); }
        return BigInt(v);
      case 'int': case 'short': case 'byte': case 'char': {
        let x;
        if (typeof v === 'bigint') x = Number(BigInt.asIntN(32, v));
        else if (from === 'double' || from === 'float') { x = Number.isNaN(v) ? 0 : v >= 2147483647 ? 2147483647 : v <= -2147483648 ? -2147483648 : Math.trunc(v); }
        else x = v;
        if (to === 'int') return x | 0;
        if (to === 'char') return x & 0xFFFF;
        if (to === 'short') return (x << 16) >> 16;
        return (x << 24) >> 24;
      }
    }
    return v;
  }
  function jstr(v, t) {
    switch (t) {
      case 'double': return fmtD(v);
      case 'float': return fmtF(v);
      case 'char': return chrS(v);
      case 'boolean': return v ? 'true' : 'false';
      case 'long': return v.toString();
      case 'String': case 'null': return v === null ? 'null' : String(v);
      case 'Scanner': return v === null ? 'null' : 'java.util.Scanner';
      case 'BufferedReader': return v === null ? 'null' : 'java.io.BufferedReader@1b6d3586';
      case 'InputStreamReader': return v === null ? 'null' : 'java.io.InputStreamReader@4554617c';
      default:
        if (typeof t === 'string' && t.startsWith('exc:')) return v === null ? 'null' : excStr(v);
        return String(v);
    }
  }
  const excStr = v => fqn(v.exc) + (v.msg !== null && v.msg !== undefined ? ': ' + v.msg : '');
  // printf / String.format
  function jformat(fmt, args, types, line) {
    let k = 0;
    return fmt.replace(/%([-#+ 0,(]*)(\d+)?(\.\d+)?([a-zA-Z%])/g, (all, flags, width, prec, c) => {
      if (c === 'n') return '\n';
      if (c === '%') return '%';
      const v = args[k], t = types[k]; k++;
      if (k > args.length) throw new RErr(line, `Al segnaposto %${c} manca il valore (MissingFormatArgumentException)`, 'Dopo il testo servono tanti valori quanti sono i segnaposto.', 'java.util.MissingFormatArgumentException');
      let s;
      const p = prec ? +prec.slice(1) : null;
      switch (c) {
        case 'd': {
          if (!isIntT(t) || t === 'char') throw new RErr(line, `%d non va bene per un valore ${tn(t)} (IllegalFormatConversionException)`, t === 'double' ? 'Per i decimali usa %f.' : '', 'java.util.IllegalFormatConversionException');
          const neg = typeof v === 'bigint' ? v < 0n : v < 0;
          let a = (typeof v === 'bigint' ? (neg ? -v : v) : Math.abs(v)).toString();
          if (flags.includes(',')) a = a.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          s = (neg ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '') + a;
          if (flags.includes('0') && width && s.length < +width) { const sg = /^[-+ ]/.test(s) ? s[0] : ''; s = sg + s.slice(sg.length).padStart(+width - sg.length, '0'); }
          break;
        }
        case 'f': case 'e': case 'E': {
          if (t !== 'double' && t !== 'float') throw new RErr(line, `%${c} non va bene per un valore ${tn(t)} (IllegalFormatConversionException)`, isIntT(t) ? 'Per gli interi usa %d, oppure converti con (double).' : '', 'java.util.IllegalFormatConversionException');
          const x = v;
          if (c === 'f') {
            s = fixedJ(x, p === null ? 6 : p);
            if (flags.includes(',')) { const [ip, fp] = s.split('.'); s = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fp !== undefined ? '.' + fp : ''); }
          } else {
            let e = x.toExponential(p === null ? 6 : p).replace(/e([+-])(\d)$/, 'e$10$2');
            s = c === 'E' ? e.toUpperCase() : e;
          }
          if (flags.includes('+') && x >= 0) s = '+' + s;
          if (flags.includes('0') && width && s.length < +width) { const sg = /^[-+]/.test(s) ? s[0] : ''; s = sg + s.slice(sg.length).padStart(+width - sg.length, '0'); }
          break;
        }
        case 's': case 'S': s = jstr(v, t); if (p !== null) s = s.slice(0, p); if (c === 'S') s = s.toUpperCase(); break;
        case 'c': s = chrS(v); break;
        case 'b': s = t === 'boolean' ? (v ? 'true' : 'false') : (v === null ? 'false' : 'true'); break;
        case 'x': case 'X': s = (typeof v === 'bigint' ? BigInt.asUintN(64, v) : v >>> 0).toString(16); if (c === 'X') s = s.toUpperCase(); break;
        case 'o': s = (v >>> 0).toString(8); break;
        default: s = String(v);
      }
      if (width && s.length < +width) s = flags.includes('-') ? s.padEnd(+width) : s.padStart(+width);
      return s;
    });
  }

  function* execProgram(prog, info, io) {
    /* Modalità «passo passo»: prima di ogni istruzione il generatore si ferma e consegna
       la riga e una fotografia delle variabili visibili (la «memoria»). */
    const TR = !!io.trace;
    const callStack = ['main'];
    const showV = c => {
      if (!c.init) return '?';
      switch (c.t) {
        case 'double': return fmtD(c.v);
        case 'float': return fmtF(c.v) + 'f';
        case 'long': return c.v.toString() + 'L';
        case 'char': return "'" + (c.v === 10 ? '\\n' : c.v === 9 ? '\\t' : chrS(c.v)) + "'";
        case 'boolean': return c.v ? 'true' : 'false';
        case 'String': { if (c.v === null) return 'null'; const t = JSON.stringify(String(c.v)); return t.length > 60 ? t.slice(0, 57) + '…"' : t; }
        case 'Scanner': return c.v === null ? 'null' : 'tastiera';
        case 'BufferedReader': return c.v === null ? 'null' : 'tastiera';
        case 'InputStreamReader': return c.v === null ? 'null' : 'System.in';
        case 'String[]': return '[]';
        default:
          if (c.t.startsWith('exc:')) return c.v === null ? 'null' : c.v.exc + (c.v.msg !== null ? ': ' + c.v.msg : '');
          return String(c.v);
      }
    };
    function snap(env) {
      const chain = []; for (let e = env; e; e = e.parent) chain.unshift(e);
      const byName = new Map();
      chain.forEach((e, depth) => { for (const [name, c] of e.vars) { if (c.t === 'String[]') continue; byName.set(name, { name, t: c.t, v: showV(c), init: !!c.init, g: e === globals, d: depth }); } });
      return [...byName.values()];
    }
    const trace = (line, env, extra) => Object.assign({ trace: true, line, vars: snap(env), fn: callStack[callStack.length - 1], depth: callStack.length }, extra || {});
    let ops = 0;
    const LIMIT = io.limit || 3e6;
    let depth = 0;
    const inp = { buf: '', pos: 0, eof: false };
    const out = s => io.out(s);
    function* needInput() {
      if (inp.eof) return false;
      if (io.interactive) {
        const got = yield { need: 'input' };
        if (got === null || got === undefined) { inp.eof = true; return false; }
        inp.buf = inp.buf.slice(inp.pos) + got; inp.pos = 0; return true;
      }
      if (io.inputs && io.inputs.length) { inp.buf = inp.buf.slice(inp.pos) + io.inputs.shift() + '\n'; inp.pos = 0; return true; }
      inp.eof = true; return false;
    }
    // prossimo «token» (parola separata da spazi o a capo), senza consumarlo
    function* peekTok(line, what) {
      for (;;) {
        let i = inp.pos;
        while (i < inp.buf.length && /\s/.test(inp.buf[i])) i++;
        if (i < inp.buf.length) {
          let j = i; while (j < inp.buf.length && !/\s/.test(inp.buf[j])) j++;
          if (j < inp.buf.length || inp.eof) return { s: inp.buf.slice(i, j), i, j };
          // il token arriva fino alla fine del buffer: in Java lo Scanner aspetta la fine della riga
          if (!(yield* needInput())) return { s: inp.buf.slice(i, j), i, j };
          continue;
        }
        if (!(yield* needInput())) return null;
      }
    }
    const NOINPUT = (line, m) => new RErr(line, `${m}(): non c'è più niente da leggere (NoSuchElementException)`, 'Il programma ha chiesto un dato, ma l\'input è finito. Controlla quante volte leggi rispetto ai dati che servono.', 'java.util.NoSuchElementException');
    function* scan(m, line) {
      if (m === 'close') return;
      if (m === 'nextLine') {
        if (inp.pos >= inp.buf.length && !(yield* needInput())) throw new RErr(line, 'nextLine(): non c\'è più nessuna riga da leggere (NoSuchElementException)', 'L\'input è finito prima che il programma smettesse di leggere.', 'java.util.NoSuchElementException', 'No line found');
        const k = inp.buf.indexOf('\n', inp.pos);
        if (k >= 0) { const s = inp.buf.slice(inp.pos, k); inp.pos = k + 1; return new String(s.replace(/\r$/, '')); }
        const s = inp.buf.slice(inp.pos); inp.pos = inp.buf.length; return new String(s);
      }
      if (m === 'hasNextLine') { if (inp.pos < inp.buf.length) return true; return yield* needInput(); }
      const tk = yield* peekTok(line, m);
      if (m === 'hasNext') return !!tk;
      if (m === 'hasNextInt') return !!tk && /^[+-]?\d+$/.test(tk.s) && Math.abs(+tk.s) <= 2147483648 && +tk.s <= 2147483647;
      if (m === 'hasNextDouble') return !!tk && /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(tk.s);
      if (!tk) throw NOINPUT(line, m);
      const take = () => { inp.pos = tk.j; };
      const mism = (what, tip) => { throw new RErr(line, `${m}() aspettava ${what} ma ha ricevuto «${tk.s}» (InputMismatchException)`, tip || 'Il programma si interrompe quando lo Scanner riceve un dato del tipo sbagliato.', 'java.util.InputMismatchException'); };
      switch (m) {
        case 'next': take(); return new String(tk.s);
        case 'nextInt': case 'nextLong': {
          if (!/^[+-]?\d+$/.test(tk.s)) mism('un numero intero', /^[+-]?\d*[.,]\d+$/.test(tk.s) ? 'nextInt legge solo numeri interi: per i decimali usa nextDouble().' : 'Scrivi un numero intero, senza lettere né spazi.');
          if (m === 'nextInt') { const v = +tk.s; if (v > 2147483647 || v < -2147483648) mism('un int (fino a 2147483647)', 'Il numero è troppo grande per un int: usa nextLong() e una variabile long.'); take(); return v | 0; }
          take(); return BigInt(tk.s);
        }
        case 'nextDouble': case 'nextFloat': {
          if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(tk.s)) mism('un numero', /^[+-]?\d+,\d+$/.test(tk.s) ? 'Qui i decimali si scrivono con il punto: 3.5 (su un computer configurato in italiano lo Scanner potrebbe invece volere la virgola).' : 'Scrivi un numero, per esempio 3.5');
          take(); const v = parseFloat(tk.s); return m === 'nextFloat' ? Math.fround(v) : v;
        }
        case 'nextBoolean': { if (!/^(true|false)$/i.test(tk.s)) mism('true o false'); take(); return /^true$/i.test(tk.s); }
      }
      throw new RErr(line, 'Metodo dello Scanner non disponibile');
    }

    const globals = { vars: new Map(), parent: null };
    const mk = (t, v, init) => ({ t, v, init });
    const defVal = t => t === 'long' ? 0n : t === 'boolean' ? false : (t === 'String' || t === 'Scanner') ? null : 0;
    function find(env, name) { for (let e = env; e; e = e.parent) { const c = e.vars.get(name); if (c) return c; } return null; }

    const tick = function* (line) {
      ops++;
      if (ops > LIMIT) throw new RErr(line, 'Il programma sta lavorando da troppo tempo e l\'ho fermato', 'Probabilmente c\'è un ciclo infinito: controlla che la condizione del ciclo prima o poi diventi falsa (per esempio che la variabile venga aumentata o diminuita).');
      if ((ops & 4095) === 0) yield { tick: true };
    };
    const NPE = (line, what) => new RErr(line, `${what} su un valore null (NullPointerException)`, 'La variabile non contiene nessun oggetto: dalle un valore prima di usarla.', 'java.lang.NullPointerException');
    function cellOf(n, env) { return n.global ? globals.vars.get(n.name) : find(env, n.name); }

    function arith(op, a, b, t, n) {
      if (t === 'long') {
        let r;
        switch (op) {
          case '+': r = a + b; break; case '-': r = a - b; break; case '*': r = a * b; break;
          case '/': if (b === 0n) throw new RErr(n.line, 'Divisione per zero (ArithmeticException: / by zero)', 'Non si può dividere un intero per 0: il programma si blocca. Controlla il divisore con un if prima di dividere.', 'java.lang.ArithmeticException', '/ by zero'); r = a / b; break;
          case '%': if (b === 0n) throw new RErr(n.line, 'Resto di una divisione per zero (ArithmeticException: / by zero)', 'Con % il secondo numero non può essere 0.', 'java.lang.ArithmeticException', '/ by zero'); r = a % b; break;
          case '&': r = a & b; break; case '|': r = a | b; break; case '^': r = a ^ b; break;
          case '<<': r = a << (b & 63n); break; case '>>': r = a >> (b & 63n); break; case '>>>': r = BigInt.asIntN(64, BigInt.asUintN(64, a) >> (b & 63n)); break;
        }
        return BigInt.asIntN(64, r);
      }
      if (t === 'double' || t === 'float') {
        let r;
        switch (op) { case '+': r = a + b; break; case '-': r = a - b; break; case '*': r = a * b; break; case '/': r = a / b; break; case '%': r = a % b; break; }
        return t === 'float' ? Math.fround(r) : r;
      }
      switch (op) {
        case '+': return (a + b) | 0;
        case '-': return (a - b) | 0;
        case '*': return Math.imul(a, b);
        case '/': if (b === 0) throw new RErr(n.line, 'Divisione per zero (ArithmeticException: / by zero)', 'Non si può dividere un intero per 0: il programma si blocca. Controlla il divisore con un if prima di dividere.', 'java.lang.ArithmeticException', '/ by zero'); return (a / b) | 0;
        case '%': if (b === 0) throw new RErr(n.line, 'Resto di una divisione per zero (ArithmeticException: / by zero)', 'Con % il secondo numero non può essere 0.', 'java.lang.ArithmeticException', '/ by zero'); return (a % b) | 0;
        case '&': return a & b; case '|': return a | b; case '^': return a ^ b;
        case '<<': return a << (b & 31); case '>>': return a >> (b & 31); case '>>>': return (a >>> (b & 31)) | 0;
      }
    }
    function* ev(n, env) {
      switch (n.k) {
        case 'num': case 'str': case 'chr': case 'bool': return n.v;
        case 'null': return null;
        case 'name': { if (n.cls) return n.cls; const c = cellOf(n, env); return c.v; }
        case 'field': {
          const ot = n.obj.t;
          if (ot === 'class:System') return n.name === 'in' ? 'IN' : 'OUT';
          if (ot === 'class:Math') return n.name === 'PI' ? Math.PI : Math.E;
          const MV = { int: [2147483647, -2147483648], long: [9223372036854775807n, -9223372036854775808n], double: [Number.MAX_VALUE, Number.MIN_VALUE], float: [3.4028234663852886e38, 1.401298464324817e-45], short: [32767, -32768], byte: [127, -128], char: [65535, 0] }[n.t];
          return n.name === 'MAX_VALUE' ? MV[0] : MV[1];
        }
        case 'un': {
          const v = yield* ev(n.a, env);
          if (n.op === '!') return !v;
          const t = n.t;
          const x = conv(v, n.a.t, t);
          if (n.op === '-') return t === 'long' ? BigInt.asIntN(64, -x) : t === 'int' ? (-x) | 0 : -x;
          if (n.op === '~') return t === 'long' ? ~x : ~x;
          return x;
        }
        case 'pre': case 'post': {
          const c = cellOf(n.a, env);
          const old = c.v; const t = c.t;
          let nv;
          if (t === 'long') nv = BigInt.asIntN(64, n.op === '++' ? old + 1n : old - 1n);
          else if (t === 'double') nv = n.op === '++' ? old + 1 : old - 1;
          else if (t === 'float') nv = Math.fround(n.op === '++' ? old + 1 : old - 1);
          else { const w = (n.op === '++' ? old + 1 : old - 1) | 0; nv = t === 'int' ? w : conv(w, 'int', t); }
          c.v = nv;
          return n.k === 'pre' ? nv : old;
        }
        case 'cast': { const v = yield* ev(n.a, env); return conv(v, n.a.t, n.to); }
        case 'cond': { const c = yield* ev(n.c, env); return c ? conv(yield* ev(n.a, env), n.a.t, n.t) : conv(yield* ev(n.b, env), n.b.t, n.t); }
        case 'asg': {
          const c = cellOf(n.a, env);
          const lt = c.t;
          const rv = yield* ev(n.b, env);
          if (n.op === '=') { c.v = conv(rv, n.b.t, lt); c.init = true; return c.v; }
          const cur = c.v;
          if (lt === 'String') { c.v = new String(jstr(cur, 'String') + jstr(rv, n.b.t)); return c.v; }
          const op = n.op.slice(0, -1);
          const ct = ['<<', '>>', '>>>'].includes(op) ? promote(lt, 'int') : promote(lt, n.b.t);
          const res = arith(op, conv(cur, lt, ct), conv(rv, n.b.t, ct), ct, n);
          c.v = conv(res, ct, lt); return c.v;
        }
        case 'bin': return yield* evBin(n, env);
        case 'call': return yield* evCall(n, env);
        case 'mcall': return yield* evM(n, env);
        case 'new':
          if (n.cls === 'Scanner') { yield* ev(n.args[0], env); return { scanner: true }; }
          if (n.cls === 'InputStreamReader') { yield* ev(n.args[0], env); return { isr: true }; }
          if (n.cls === 'BufferedReader') { const r = yield* ev(n.args[0], env); if (r === null) throw NPE(n.line, 'new BufferedReader'); return { br: true }; }
          if (n.cls in EXC) { let m = null; if (n.args.length) { const a = yield* ev(n.args[0], env); m = a === null ? null : String(a); } return { exc: n.cls, msg: m }; }
          return '';
        case 'switchx': {
          const r = yield* execSwitch(n.sw, env, true);
          return conv(r.v, r.t, n.t);
        }
      }
      throw new RErr(n.line, 'Espressione non eseguibile');
    }
    function* evBin(n, env) {
      const op = n.op;
      if (op === '&&') { if (!(yield* ev(n.a, env))) return false; return !!(yield* ev(n.b, env)); }
      if (op === '||') { if (yield* ev(n.a, env)) return true; return !!(yield* ev(n.b, env)); }
      const a = yield* ev(n.a, env), b = yield* ev(n.b, env);
      const at = n.a.t, bt = n.b.t;
      if (n.t === 'String') { const r = jstr(a, at) + jstr(b, bt); return n.cst ? r : new String(r); }
      if (n.t === 'boolean') {
        if (at === 'boolean' && bt === 'boolean') {
          switch (op) { case '==': return a === b; case '!=': return a !== b; case '&': return a && b; case '|': return a || b; case '^': return a !== b; }
        }
        if (isNum(at) && isNum(bt)) {
          const ct = promote(at, bt); const x = conv(a, at, ct), y = conv(b, bt, ct);
          switch (op) { case '==': return x === y; case '!=': return x !== y; case '<': return x < y; case '>': return x > y; case '<=': return x <= y; case '>=': return x >= y; }
        }
        // riferimenti (String, null): uguaglianza di contenuto, con avviso già dato in compilazione
        if (op === '==') return a === b;
        if (op === '!=') return a !== b;
      }
      const ct = n.t;
      const sh = ['<<', '>>', '>>>'].includes(op);
      return arith(op, conv(a, at, ct), sh ? (ct === 'long' ? BigInt(conv(b, bt, 'int')) : conv(b, bt, 'int')) : conv(b, bt, ct), ct, n);
    }
    function* evCall(n, env) {
      const f = n.fn;
      const env2 = { vars: new Map(), parent: globals };
      for (let i = 0; i < f.params.length; i++) {
        const p = f.params[i];
        const v = yield* ev(n.args[i], env);
        env2.vars.set(p.name, mk(p.type.base, conv(v, n.args[i].t, p.type.base), true));
      }
      if (depth >= 2500) throw new RErr(n.line, 'Troppe chiamate di metodo una dentro l\'altra (StackOverflowError)', 'Se il metodo chiama sé stesso (ricorsione), controlla che ci sia un caso in cui si ferma.', 'java.lang.StackOverflowError');
      depth++; callStack.push(f.name);
      let r;
      try { r = yield* execBlock(f.body.stmts, env2); }
      finally { depth--; callStack.pop(); }
      if (r instanceof Sig && r.k === 'r') return conv(r.v, r.t, f.type.base);
      return undefined;
    }
    function* evM(n, env) {
      const ot = n.obj.t;
      if (ot === 'out') {
        const A = []; for (const a of n.args) A.push(yield* ev(a, env));
        if (n.m === 'println') { out((A.length ? jstr(A[0], n.args[0].t) : '') + '\n'); return; }
        if (n.m === 'print') { out(jstr(A[0], n.args[0].t)); return; }
        if (n.m === 'printf' || n.m === 'format') { if (A[0] === null) throw NPE(n.line, 'printf'); out(jformat(String(A[0]), A.slice(1), n.args.slice(1).map(a => a.t), n.line)); return; }
        return;
      }
      if (ot === 'BufferedReader') {
        const br = yield* ev(n.obj, env);
        if (br === null) throw NPE(n.line, n.m + '()');
        if (n.m === 'close') return;
        if (n.m === 'read') { if (inp.pos >= inp.buf.length && !(yield* needInput())) return -1; return inp.buf.charCodeAt(inp.pos++); }
        // readLine: una riga intera, null quando l'input è finito (non lancia eccezioni come lo Scanner)
        if (inp.pos >= inp.buf.length && !(yield* needInput())) return null;
        const k = inp.buf.indexOf('\n', inp.pos);
        if (k >= 0) { const s = inp.buf.slice(inp.pos, k); inp.pos = k + 1; return new String(s.replace(/\r$/, '')); }
        const s = inp.buf.slice(inp.pos); inp.pos = inp.buf.length; return new String(s);
      }
      if (typeof ot === 'string' && ot.startsWith('exc:')) {
        const x = yield* ev(n.obj, env);
        if (x === null) throw NPE(n.line, n.m + '()');
        if (n.m === 'getMessage' || n.m === 'getLocalizedMessage') return x.msg === null ? null : new String(x.msg);
        if (n.m === 'toString') return new String(excStr(x));
        if (n.m === 'printStackTrace') { if (io.err) io.err(excStr(x) + '\n\tat Main.main(Main.java)\n'); return; }
      }
      if (ot === 'Scanner') {
        const sc = yield* ev(n.obj, env);
        if (sc === null) throw NPE(n.line, n.m + '()');
        return yield* scan(n.m, n.line);
      }
      if (ot && ot.startsWith('class:')) return yield* evStatic(ot.slice(6), n, env);
      // metodi delle String
      const s0 = yield* ev(n.obj, env);
      const A0 = []; for (const a of n.args) A0.push(yield* ev(a, env));
      if (s0 === null) throw NPE(n.line, `${n.m}()`);
      const s = String(s0), A = A0.map(x => x instanceof String ? String(x) : x);
      const r = strMethod(n, s, A);
      return n.t === 'String' ? new String(r) : r;
    }
    function strMethod(n, s, A) {
      const L = s.length;
      const oob = (i, what) => { throw new RErr(n.line, `${what}: la posizione ${i} è fuori dal testo, che ha ${L} caratter${L === 1 ? 'e' : 'i'} (StringIndexOutOfBoundsException)`, L ? `Le posizioni di una String vanno da 0 a ${L - 1} (cioè length() - 1).` : 'Il testo è vuoto: non ha nessuna posizione.', 'java.lang.StringIndexOutOfBoundsException', `Index ${i} out of bounds for length ${L}`); };
      const S = i => n.args[i].t === 'char' ? chrS(A[i]) : A[i];
      switch (n.m) {
        case 'length': return L;
        case 'isEmpty': return L === 0;
        case 'isBlank': return s.trim() === '';
        case 'charAt': if (A[0] < 0 || A[0] >= L) oob(A[0], 'charAt'); return s.charCodeAt(A[0]);
        case 'substring': {
          const a = A[0], b = A.length > 1 ? A[1] : L;
          if (a < 0 || b > L || a > b) throw new RErr(n.line, `substring(${a}${A.length > 1 ? ', ' + b : ''}): posizioni non valide per un testo di ${L} caratteri (StringIndexOutOfBoundsException)`, 'substring(inizio, fine) prende i caratteri da inizio (compreso) a fine (escluso): 0 ≤ inizio ≤ fine ≤ length().', 'java.lang.StringIndexOutOfBoundsException', `Range [${a}, ${b}) out of bounds for length ${L}`);
          return s.slice(a, b);
        }
        case 'indexOf': return s.indexOf(S(0), A.length > 1 ? Math.max(0, A[1]) : 0);
        case 'lastIndexOf': return A.length > 1 ? s.lastIndexOf(S(0), A[1]) : s.lastIndexOf(S(0));
        case 'contains': if (A[0] === null) throw NPE(n.line, 'contains'); return s.includes(A[0]);
        case 'equals': return n.args[0].t === 'String' && A[0] !== null ? s === A[0] : false;
        case 'equalsIgnoreCase': return A[0] !== null && s.toLowerCase() === A[0].toLowerCase();
        case 'compareTo': case 'compareToIgnoreCase': {
          if (A[0] === null) throw NPE(n.line, n.m);
          let x = s, y = A[0]; if (n.m === 'compareToIgnoreCase') { x = x.toLowerCase(); y = y.toLowerCase(); }
          const m = Math.min(x.length, y.length);
          for (let i = 0; i < m; i++) if (x.charCodeAt(i) !== y.charCodeAt(i)) return x.charCodeAt(i) - y.charCodeAt(i);
          return x.length - y.length;
        }
        case 'toUpperCase': return s.toUpperCase();
        case 'toLowerCase': return s.toLowerCase();
        case 'trim': return s.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, '');
        case 'strip': return s.trim();
        case 'startsWith': return s.startsWith(A[0]);
        case 'endsWith': return s.endsWith(A[0]);
        case 'replace': return s.split(S(0)).join(S(1));
        case 'repeat': if (A[0] < 0) throw new RErr(n.line, 'repeat con un numero negativo (IllegalArgumentException)', '', 'java.lang.IllegalArgumentException', 'count is negative: ' + A[0]); return s.repeat(A[0]);
        case 'concat': return s + A[0];
      }
      throw new RErr(n.line, 'Metodo non disponibile');
    }
    function* evStatic(c, n, env) {
      const A = []; for (const a of n.args) { const v = yield* ev(a, env); A.push(v instanceof String ? String(v) : v); }
      const T = n.args.map(a => a.t);
      const D = i => conv(A[i], T[i], 'double');
      if (c === 'Math') {
        const x = A.length ? D(0) : 0;
        switch (n.m) {
          case 'sqrt': return Math.sqrt(x); case 'cbrt': return Math.cbrt(x);
          case 'pow': return Math.pow(x, D(1)); case 'hypot': return Math.hypot(x, D(1));
          case 'sin': return Math.sin(x); case 'cos': return Math.cos(x); case 'tan': return Math.tan(x);
          case 'asin': return Math.asin(x); case 'acos': return Math.acos(x); case 'atan': return Math.atan(x); case 'atan2': return Math.atan2(x, D(1));
          case 'log': return Math.log(x); case 'log10': return Math.log10(x); case 'exp': return Math.exp(x);
          case 'floor': return Math.floor(x); case 'ceil': return Math.ceil(x); case 'rint': { const r = Math.round(x); return (Math.abs(x % 1) === 0.5 && r % 2 !== 0) ? r - 1 : r; }
          case 'toRadians': return x * Math.PI / 180; case 'toDegrees': return x * 180 / Math.PI;
          case 'signum': return Math.sign(x);
          case 'random': return Math.random();
          case 'round': { if (T[0] === 'float') return conv(jRound(x), 'double', 'int'); return conv(Number.isNaN(x) ? 0 : jRound(x), 'double', 'long'); }
          case 'abs': { const t = n.t; const v = conv(A[0], T[0], t); return t === 'long' ? (v < 0n ? BigInt.asIntN(64, -v) : v) : t === 'int' ? (v < 0 ? (-v) | 0 : v) : Math.abs(v); }
          case 'max': case 'min': {
            const t = n.t; const a = conv(A[0], T[0], t), b = conv(A[1], T[1], t);
            if ((t === 'double' || t === 'float') && (Number.isNaN(a) || Number.isNaN(b))) return NaN;
            return n.m === 'max' ? (a > b ? a : b) : (a < b ? a : b);
          }
          case 'floorDiv': case 'floorMod': {
            const t = n.t; const a = conv(A[0], T[0], t), b = conv(A[1], T[1], t);
            if (t === 'long') { if (b === 0n) throw new RErr(n.line, 'Divisione per zero (ArithmeticException)', '', 'java.lang.ArithmeticException', '/ by zero'); let q = a / b; if ((a % b !== 0n) && ((a < 0n) !== (b < 0n))) q -= 1n; return n.m === 'floorDiv' ? q : a - q * b; }
            if (b === 0) throw new RErr(n.line, 'Divisione per zero (ArithmeticException)', '', 'java.lang.ArithmeticException', '/ by zero');
            const q = Math.floor(a / b); return n.m === 'floorDiv' ? q | 0 : (a - q * b) | 0;
          }
        }
      }
      if (c === 'Integer' || c === 'Long' || c === 'Short' || c === 'Byte') {
        switch (n.m) {
          case 'parseInt': case 'parseLong': case 'valueOf': {
            const s = A[0];
            if (s === null || !/^[+-]?\d+$/.test(s)) throw new RErr(n.line, `${c}.${n.m}: il testo ${s === null ? 'null' : '«' + s + '»'} non è un numero intero (NumberFormatException)`, /\s/.test(s || '') ? 'Il testo contiene degli spazi: toglili con trim().' : 'Funziona solo con testi fatti di cifre, per esempio "42" (niente spazi, lettere o virgole).', 'java.lang.NumberFormatException', s === null ? 'Cannot parse null string' : `For input string: "${s}"`);
            if (n.t === 'long') return BigInt.asIntN(64, BigInt(s));
            const v = +s; const [lo, hi] = LIM[n.t] || LIM.int;
            if (v < lo || v > hi) throw new RErr(n.line, `${c}.${n.m}: il numero ${s} è fuori dall'intervallo di un ${n.t} (NumberFormatException)`, '', 'java.lang.NumberFormatException', `For input string: "${s}"`);
            return v;
          }
          case 'toString': return new String(jstr(A[0], T[0]));
          case 'toBinaryString': return (typeof A[0] === 'bigint' ? BigInt.asUintN(64, A[0]) : A[0] >>> 0).toString(2);
          case 'toHexString': return (typeof A[0] === 'bigint' ? BigInt.asUintN(64, A[0]) : A[0] >>> 0).toString(16);
          case 'max': case 'min': case 'sum': { const t = n.t; const a = conv(A[0], T[0], t), b = conv(A[1], T[1], t); return n.m === 'sum' ? arith('+', a, b, t, n) : n.m === 'max' ? (a > b ? a : b) : (a < b ? a : b); }
        }
      }
      if (c === 'Double' || c === 'Float') {
        switch (n.m) {
          case 'parseDouble': case 'parseFloat': {
            const s = A[0] === null ? null : A[0].trim();
            if (s === null || !/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[dDfF]?$/.test(s) && !/^[+-]?(NaN|Infinity)$/.test(s)) throw new RErr(n.line, `${c}.${n.m}: il testo ${A[0] === null ? 'null' : '«' + A[0] + '»'} non è un numero (NumberFormatException)`, /,/.test(s || '') ? 'I decimali si scrivono con il punto: "3.5"' : 'Funziona con testi come "3.5" o "42".', 'java.lang.NumberFormatException', A[0] === null ? null : s === '' ? 'empty String' : `For input string: "${s}"`);
            const v = parseFloat(s.replace(/[dDfF]$/, '')); return c === 'Float' ? Math.fround(v) : v;
          }
          case 'toString': return jstr(A[0], T[0] === 'float' ? 'float' : 'double');
          case 'isNaN': return Number.isNaN(D(0));
          case 'isInfinite': return Math.abs(D(0)) === Infinity;
        }
      }
      if (c === 'Boolean') return /^true$/i.test(A[0] || '');
      if (c === 'Character') {
        const ch = chrS(A[0]);
        switch (n.m) {
          case 'isDigit': return /\p{Nd}/u.test(ch);
          case 'isLetter': case 'isAlphabetic': return /\p{L}/u.test(ch);
          case 'isLetterOrDigit': return /[\p{L}\p{Nd}]/u.test(ch);
          case 'isUpperCase': return /\p{Lu}/u.test(ch);
          case 'isLowerCase': return /\p{Ll}/u.test(ch);
          case 'isWhitespace': return /\s/.test(ch) && ch !== ' ';
          case 'toUpperCase': return ch.toUpperCase().length === 1 ? ch.toUpperCase().charCodeAt(0) : A[0];
          case 'toLowerCase': return ch.toLowerCase().length === 1 ? ch.toLowerCase().charCodeAt(0) : A[0];
          case 'getNumericValue': { if (/\d/.test(ch)) return +ch; if (/[a-z]/i.test(ch)) return ch.toLowerCase().charCodeAt(0) - 87; return -1; }
          case 'toString': return ch;
        }
      }
      if (c === 'String') {
        if (n.m === 'valueOf') return new String(jstr(A[0], T[0]));
        if (n.m === 'format') { if (A[0] === null) throw NPE(n.line, 'format'); return new String(jformat(String(A[0]), A.slice(1), T.slice(1), n.line)); }
      }
      if (c === 'System') {
        if (n.m === 'exit') throw new Exit(conv(A[0], T[0], 'int'));
        if (n.m === 'currentTimeMillis') return BigInt(Date.now());
        if (n.m === 'nanoTime') return BigInt(Math.round(performance.now() * 1e6));
      }
      throw new RErr(n.line, `${c}.${n.m} non disponibile`);
    }

    function* execBlock(stmts, env) {
      for (const s of stmts) {
        const r = yield* exec(s, env);
        if (r) return r;
      }
      return null;
    }
    function* execSwitch(s, env, asExpr) {
      const v0 = yield* ev(s.c, env);
      if (v0 === null) throw NPE(s.line, 'switch');
      const v = v0 instanceof String ? String(v0) : v0;
      if (s.arrow) {
        let arm = s.arms.find(a => !a.def && a.vals.some(x => x.val === v));
        if (!arm) arm = s.arms.find(a => a.def);
        if (!arm) return null;
        if (TR && arm.body.k === 'arrowExpr') yield trace(arm.body.line, env);
        if (arm.body.k === 'arrowExpr') {
          const r = yield* ev(arm.body.e, env);
          if (asExpr) return { v: r, t: arm.body.e.t };
          return null;
        }
        const r = yield* exec(arm.body, env);
        if (r === BRK) return null;
        return r;
      }
      let start = -1;
      for (const lb of s.labels) if (!lb.def && lb.val === v) { start = lb.idx; break; }
      if (start < 0) { const d = s.labels.find(l => l.def); if (!d) return null; start = d.idx; }
      const se = { vars: new Map(), parent: env };
      for (let i = start; i < s.items.length; i++) {
        const r = yield* exec(s.items[i], se);
        if (r === BRK) return null;
        if (r) return r;
      }
      return null;
    }
    function* exec(s, env, quiet) {
      yield* tick(s.line);
      if (TR && !quiet && s.k !== 'block' && s.k !== 'empty' && s.k !== 'while' && s.k !== 'for' && s.k !== 'do') yield trace(s.line, env);
      switch (s.k) {
        case 'block': return yield* execBlock(s.stmts, { vars: new Map(), parent: env });
        case 'empty': return null;
        case 'decl': {
          for (const d of s.decls) {
            const t = d.t;
            if (d.init) { const v = conv(yield* ev(d.init, env), d.init.t, t); env.vars.set(d.name, mk(t, v, true)); }
            else env.vars.set(d.name, mk(t, defVal(t), false));
          }
          return null;
        }
        case 'exprs': for (const e of s.es) yield* ev(e, env); return null;
        case 'expr': yield* ev(s.e, env); return null;
        case 'if': {
          const c = yield* ev(s.c, env);
          if (c) return yield* exec(s.a, { vars: new Map(), parent: env });
          if (s.b) return yield* exec(s.b, { vars: new Map(), parent: env });
          return null;
        }
        case 'while':
          for (;;) {
            yield* tick(s.line);
            if (TR) yield trace(s.line, env, { loop: 'while' });
            if (!(yield* ev(s.c, env))) return null;
            const r = yield* exec(s.body, { vars: new Map(), parent: env });
            if (r === BRK) return null;
            if (r && r !== CNT) return r;
          }
        case 'do':
          for (;;) {
            yield* tick(s.line);
            const r = yield* exec(s.body, { vars: new Map(), parent: env });
            if (r === BRK) return null;
            if (r && r !== CNT) return r;
            if (TR) yield trace(s.cline || s.line, env, { loop: 'do' });
            if (!(yield* ev(s.c, env))) return null;
          }
        case 'for': {
          const fe = { vars: new Map(), parent: env };
          if (s.init) yield* exec(s.init, fe, true);
          for (;;) {
            yield* tick(s.line);
            if (TR) yield trace(s.line, fe, { loop: 'for' });
            if (s.c && !(yield* ev(s.c, fe))) return null;
            const r = yield* exec(s.body, { vars: new Map(), parent: fe });
            if (r === BRK) return null;
            if (r && r !== CNT) return r;
            for (const e of s.steps) yield* ev(e, fe);
          }
        }
        case 'switch': return yield* execSwitch(s, env, false);
        case 'throw': {
          const x = yield* ev(s.e, env);
          if (x === null) throw NPE(s.line, 'throw');
          const e = new RErr(s.line, `Eccezione ${x.exc}${x.msg !== null ? ': ' + x.msg : ''} (lanciata con throw e non gestita)`, 'Nessun catch l\'ha gestita, quindi il programma si ferma. Per gestirla metti la chiamata dentro try { … } catch.', fqn(x.exc), x.msg);
          e.val = x; throw e;
        }
        case 'try': {
          let res = null, pending = null;
          try {
            res = yield* exec(s.body, env);
          } catch (e) {
            if (!(e instanceof RErr) || !e.exc) throw e;  // System.exit, limiti del tutor, errori interni: non catturabili
            const simple = e.exc.split('.').pop();
            const c = s.catches.find(cc => cc.types.some(tp => isSubExc(simple, tp.name)));
            if (!c) pending = e;
            else {
              const ce = { vars: new Map(), parent: env };
              ce.vars.set(c.name, mk('exc:' + c.ct, e.val || { exc: simple, msg: e.jmsg }, true));
              try { res = yield* execBlock(c.body.stmts, ce); }
              catch (e2) { if (!(e2 instanceof RErr) || !s.fin) throw e2; pending = e2; }
            }
          }
          if (s.fin) {
            const rf = yield* exec(s.fin, env);
            if (rf) return rf;   // un return/break nel finally vince su tutto
          }
          if (pending) throw pending;
          return res;
        }
        case 'break': return BRK;
        case 'continue': return CNT;
        case 'return': {
          if (!s.e) return new Sig('r', undefined);
          const v = yield* ev(s.e, env);
          const sg = new Sig('r', v); sg.t = s.e.t; return sg;
        }
      }
      throw new RErr(s.line, 'Istruzione non eseguibile');
    }

    // inizializza i campi static
    for (const f of prog.cls.fields) for (const d of f.decls) {
      let v = defVal(f.type.base);
      if (d.init) v = conv(yield* ev(d.init, globals), d.init.t, f.type.base);
      globals.vars.set(d.name, mk(f.type.base, v, true));
    }
    const main = info.main;
    const menv = { vars: new Map([[main.params[0].name, mk('String[]', [], true)]]), parent: globals };
    try {
      yield* execBlock(main.body.stmts, menv);
    } catch (e) {
      if (e instanceof Exit) return e.code;
      throw e;
    }
    if (TR) yield trace(main.endLine, menv, { end: true });
    return 0;
  }

  /* ---------- API ---------- */
  function compile(src) {
    try {
      const prog = parse(src);
      const info = check(prog);
      return { ok: true, prog, info, warnings: prog.warnings };
    } catch (e) {
      if (e instanceof CErr) return { ok: false, error: { line: e.line, col: e.col, msg: e.message, tip: e.tip } };
      return { ok: false, error: { line: 1, col: 1, msg: 'Errore interno del compilatore: ' + e.message, tip: '' }, internal: e };
    }
  }
  function start(c, opts) {
    return execProgram(c.prog, c.info, opts);
  }
  // esecuzione sincrona (per i controlli del tutor)
  function runSync(src, inputs, limit) {
    const c = typeof src === 'string' ? compile(src) : src;
    if (!c.ok) return { ok: false, compileError: c.error, out: '' };
    let out = ''; const warns = [];
    const gen = execProgram(c.prog, c.info, { out: s => { out += s; }, warn: w => warns.push(w), interactive: false, inputs: (inputs || []).slice(), limit: limit || 2e5 });
    try {
      let r = gen.next();
      while (!r.done) r = gen.next();
      return { ok: true, out, exit: r.value, warns };
    } catch (e) {
      if (e instanceof RErr) return { ok: false, runError: { line: e.line, msg: e.message, tip: e.tip }, out, warns };
      return { ok: false, runError: { line: 0, msg: 'Errore interno: ' + e.message, tip: '' }, out, warns, internal: e };
    }
  }
  function tokens(src) { try { return lex(src); } catch (e) { return null; } }
  return { compile, start, runSync, tokens, RErr, CErr, fmtD, fixedJ };
})();
if (typeof module !== 'undefined') module.exports = JAVA;
