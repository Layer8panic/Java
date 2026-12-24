/* ===== Java Academy – app e tutor =====
   Corso 1: interprete Java didattico locale (js/interpreter.js, js/content/c1.js).
   Corsi 2+: lezioni generate da content/*.md (tools/build.mjs), compilate ed eseguite da un vero JDK (js/remote.js). */
(() => {
'use strict';
const COURSES = {};
let LESSONS = [], MODULES = [], COURSE = null;
window.JAVAA = { addCourse(c) { COURSES[c.id] = c; } };
const catOf = id => CATALOG.find(c => c.id === id);
const isRemote = () => !!(COURSE && COURSE.engine === 'remote');
/* Si scarica solo quello che serve: le lezioni di un corso e il suo motore (interprete per il Corso 1, compilatore
   online per gli altri) arrivano quando il corso si apre, il dizionario quando si consulta. */
const scripts = {};
function loadScript(src) {
  return scripts[src] = scripts[src] || new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = src; sc.async = true; sc.onload = res;
    sc.onerror = () => { delete scripts[src]; sc.remove(); rej(new Error('rete')); };
    document.head.appendChild(sc);
  });
}
async function loadCourse(id) {
  const cat = catOf(id); if (!cat) throw new Error('corso inesistente');
  const remote = cat.engine === 'remote';
  await Promise.all([loadScript(remote ? 'js/remote.js' : 'js/interpreter.js'), loadScript(cat.file)]);
  if (!COURSES[id]) throw new Error('corso non valido');
  if (remote) JavaRemote.warm(cat.lang);
  return COURSES[id];
}
function useCourse(id) {
  const c = COURSES[id]; COURSE = c; LESSONS = c.lessons; MODULES = c.modules; pool = null;
  $('.brand small').textContent = `Corso ${CATALOG.indexOf(catOf(id)) + 1} · ${c.title}`;
  document.body.dataset.engine = c.engine;
  // corso in Kotlin: file Main.kt, colori e compilatore di Kotlin
  const kt = isKotlin();
  $('#fileName').textContent = kt ? 'Main.kt' : 'Main.java';
  $('#code').setAttribute('aria-label', `Editor del codice ${kt ? 'Kotlin' : 'Java'}, file ${kt ? 'Main.kt' : 'Main.java'}`);
  $('#keys').setAttribute('aria-label', `Simboli di ${kt ? 'Kotlin' : 'Java'}`);
}
const isKotlin = () => !!(COURSE && COURSE.lang === 'kotlin');
const compilerName = () => isKotlin() ? 'kotlinc' : 'javac';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'javaacademy.l1.v1';
const isMobile = () => matchMedia('(max-width:1000px)').matches;
const reduced = () => P.set.motion === 'reduce' || (P.set.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- stato e salvataggio ---------- */
const DEF = { xp: 0, done: {}, les: {}, xpGot: {}, badges: {}, stats: { runs: 0, fixes: 0, sfide: 0 }, cur: null, name: '', set: { theme: 'auto', contrast: 'normal', fs: 1, efs: 1, readable: false, motion: 'auto', unlock: false, focus: true } };
let P;
function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) d = null;
  P = Object.assign(JSON.parse(JSON.stringify(DEF)), d || {});
  // dati salvati incompleti o rovinati: si ripristinano i campi mancanti senza perdere il resto
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  ['done', 'les', 'xpGot', 'badges'].forEach(k => { if (!obj(P[k])) P[k] = {}; });
  if (typeof P.xp !== 'number' || !isFinite(P.xp) || P.xp < 0) P.xp = 0;
  if (typeof P.name !== 'string') P.name = '';
  P.set = Object.assign({}, DEF.set, obj(d && d.set) ? d.set : {});
  P.set.fs = Math.min(1.5, Math.max(.85, +P.set.fs || 1)); P.set.efs = Math.min(1.8, Math.max(.7, +P.set.efs || 1));
  P.stats = Object.assign({}, DEF.stats, obj(d && d.stats) ? d.stats : {});
  if (typeof P.cur === 'number') P.cur = { c: 'c1', li: P.cur }; // migrazione dal vecchio formato
}
let saveT = 0;
let saveWarned = false;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(P)); }
    catch (e) {
      // navigazione privata o memoria piena: si continua a lavorare, ma lo diciamo una volta
      if (!saveWarned) { saveWarned = true; setTimeout(() => toast('⚠️ Non riesco a salvare i progressi su questo browser (navigazione privata o memoria piena).'), 50); }
    }
  }, 250);
}
addEventListener('pagehide', () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } });
load();

/* ---------- impostazioni ---------- */
function applySet() {
  const r = document.documentElement, s = P.set;
  const dark = s.theme === 'dark' || (s.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  r.dataset.theme = dark ? 'dark' : 'light';
  r.dataset.contrast = s.contrast;
  r.dataset.readable = s.readable ? '1' : '0';
  r.dataset.motion = s.motion === 'reduce' ? 'reduce' : 'auto';
  r.style.setProperty('--fs', s.fs);
  r.style.setProperty('--efs', s.efs);
  $('meta[name=theme-color]').content = dark ? '#171a2c' : '#4b48d6';
  syncScroll();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applySet);

/* ---------- livelli, XP, badge ---------- */
const LEVELS = [[0, 'Novizio'], [100, 'Esploratore'], [250, 'Apprendista'], [450, 'Programmatore in erba'], [700, 'Codificatore'], [1000, 'Sviluppatore junior'], [1400, 'Sviluppatore'], [1900, 'Sviluppatore esperto'], [2500, 'Ingegnere del codice'], [3200, 'Maestro di Java']];
function level() {
  let i = 0; while (i + 1 < LEVELS.length && P.xp >= LEVELS[i + 1][0]) i++;
  const a = LEVELS[i][0], b = LEVELS[i + 1] ? LEVELS[i + 1][0] : a + 1000;
  return { i, name: LEVELS[i][1], pct: Math.min(100, Math.round((P.xp - a) / (b - a) * 100)), next: LEVELS[i + 1] ? b : null };
}
function renderXP() {
  const l = level();
  $('#lvlName').textContent = `Liv. ${l.i + 1} · ${l.name}`;
  $('#lvlXp').textContent = `${P.xp} XP`;
  $('#xpBar i').style.width = l.pct + '%';
  $('#xpBar').setAttribute('aria-valuenow', l.pct);
  $('#xpBar').setAttribute('aria-valuetext', `${P.xp} punti, livello ${l.i + 1} ${l.name}`);
}
function addXP(n, key, el) {
  if (key) { if (P.xpGot[key]) return 0; P.xpGot[key] = 1; }
  const before = level().i;
  P.xp += n; renderXP(); save();
  if (el && !reduced()) {
    const r = el.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'xpfly'; f.textContent = `+${n} XP`;
    f.style.left = Math.min(innerWidth - 90, r.right - 70) + 'px'; f.style.top = (r.top + 4) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1200);
  }
  const after = level();
  if (after.i > before) { toast(`🎉 Nuovo livello: ${after.name}!`); confetti(); announce(`Hai raggiunto il livello ${after.i + 1}: ${after.name}`); }
  return n;
}
const BADGES = () => [
  { id: 'first', i: '👋', t: 'Hello, world!', d: 'Hai eseguito il tuo primo programma' },
  { id: 'bug', i: '🐞', t: 'Cacciatore di bug', d: 'Hai corretto 5 errori segnalati dal compilatore' },
  { id: 'solo', i: '🧠', t: 'Mente autonoma', d: 'Hai completato una lezione senza nessun aiuto' },
  { id: 'sfide', i: '🎯', t: 'Sfidante', d: 'Hai superato 5 sfide finali' },
  ...catOf('c1').modules.map((m, i) => ({ id: 'm' + i, i: m.icon, t: m.badge, d: `Hai completato il modulo «${m.t}»` })),
  { id: 'all', i: '🎓', t: 'Programmatore Java', d: 'Hai completato tutto il Corso 1' },
  ...CATALOG.slice(1).map((c, i) => ({ id: 'c-' + c.id, i: c.icon, t: c.title, d: `Hai completato il Corso ${i + 2}` })),
  { id: 'master', i: '👑', t: 'Maestro di Java', d: 'Hai completato tutti i corsi, da zero a esperto' },
];
function giveBadge(id) {
  if (P.badges[id]) return;
  P.badges[id] = Date.now(); save();
  const b = BADGES().find(x => x.id === id);
  if (b) { toast(`${b.i} Nuovo badge: ${b.t}`); announce(`Nuovo badge: ${b.t}. ${b.d}`); }
}

/* ---------- utilità UI ---------- */
let toastT = 0;
document.addEventListener('pointerdown', () => $('#toast').classList.remove('show'));   // un tocco qualsiasi toglie l'avviso di mezzo
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }
function announce(msg, assertive) { const el = $(assertive ? '#liveA' : '#live'); el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 60); }
function confetti() {
  if (reduced()) return;
  const cv = $('#confetti'), ctx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#4b48d6', '#e8590c', '#127a3e', '#f2c200', '#d6336c', '#1c7ed6'];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight / 3, vx: (Math.random() - .5) * 12, vy: Math.random() * -12 - 3, s: 5 + Math.random() * 6, c: cols[Math.random() * cols.length | 0], r: Math.random() * 6 }));
  let f = 0;
  (function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.r += .2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    if (++f < 110) requestAnimationFrame(loop); else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}
const dlg = $('#dlg');
function openDlg(title, body, foot) {
  $('#dlgT').textContent = title;
  $('#dlgB').innerHTML = '';
  if (typeof body === 'string') $('#dlgB').innerHTML = body; else $('#dlgB').appendChild(body);
  const f = $('#dlgF'); f.innerHTML = '';
  (foot || [{ t: 'Chiudi', pri: true }]).forEach(b => {
    const el = document.createElement('button'); el.className = 'btn' + (b.pri ? ' pri' : ''); el.textContent = b.t;
    el.onclick = () => { if (!b.keep) closeDlg(); b.f && b.f(); }; f.appendChild(el);
  });
  if (!dlg.open) { lastFocus = document.activeElement; dlg.showModal(); }
  setTimeout(() => { const first = $('#dlgB [autofocus]') || $('#dlgF .btn.pri') || $('#dlgX'); first && first.focus(); }, 30);
}
let lastFocus = null;
function closeDlg() { if (dlg.open) dlg.close(); }
dlg.addEventListener('close', () => { if (lastFocus && document.contains(lastFocus)) try { lastFocus.focus(); } catch (e) { } });
$('#dlgX').onclick = closeDlg;
dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });

/* ---------- evidenziazione sintassi ---------- */
const HK = new Set(('abstract assert break case catch class const continue default do else enum extends final finally for goto if implements import instanceof interface native new package private protected public return static strictfp super switch synchronized this throw throws transient try volatile while true false null var record sealed permits non-sealed yield when module exports requires').split(' '));
const HT = new Set(('int long double float char boolean byte short void String Scanner Object Integer Long Double Float Character Boolean Byte Short Math System StringBuilder List ArrayList LinkedList Map HashMap TreeMap LinkedHashMap Set HashSet TreeSet LinkedHashSet Queue Deque ArrayDeque PriorityQueue Iterator Iterable Collection Collections Arrays Optional Stream IntStream Collectors Comparator Comparable Function BiFunction Supplier Consumer Predicate Runnable Thread Exception RuntimeException IllegalArgumentException IllegalStateException ArithmeticException NullPointerException IOException Files Path Paths BufferedReader FileReader FileWriter PrintWriter LocalDate LocalDateTime Duration Instant Random Objects Record Enum Override FunctionalInterface ExecutorService Executors CompletableFuture Future AtomicInteger ReentrantLock ConcurrentHashMap TimeUnit').split(' '));
const HS = new Set(['out', 'in', 'err', 'println', 'print', 'printf', 'format', 'main', 'args', 'length', 'charAt', 'substring', 'equals', 'equalsIgnoreCase', 'compareTo', 'indexOf', 'contains', 'toUpperCase', 'toLowerCase', 'trim', 'isEmpty', 'nextInt', 'nextDouble', 'nextLine', 'next', 'nextLong', 'nextBoolean', 'hasNextInt', 'hasNext', 'sqrt', 'pow', 'abs', 'max', 'min', 'round', 'floor', 'ceil', 'random', 'PI', 'parseInt', 'parseDouble', 'valueOf', 'toString', 'size', 'add', 'get', 'set', 'remove', 'put', 'getOrDefault', 'containsKey', 'stream', 'map', 'filter', 'collect', 'forEach', 'sort', 'of', 'asList', 'MAX_VALUE', 'MIN_VALUE', 'exit', 'isDigit', 'isLetter', 'repeat', 'split', 'append', 'reversed', 'close']);
// Kotlin (Corso 8)
const HKK = new Set(('as break class continue do else false for fun if in interface is null object package return super this throw true try typealias val var when while by catch constructor init finally get set import companion data enum open override private protected public internal sealed abstract inner lateinit const vararg suspend operator infix tailrec').split(' '));
const HTK = new Set(('Int Long Double Float Char Boolean Byte Short String Unit Any Nothing Array IntArray DoubleArray List MutableList Map MutableMap Set MutableSet Pair Triple ArrayList HashMap Exception IllegalArgumentException NumberFormatException Math Random Activity Bundle View Button TextView EditText Toast AppCompatActivity Intent').split(' '));
const HSK = new Set(('println print readLine readln main listOf mutableListOf mapOf mutableMapOf setOf arrayOf intArrayOf toInt toDouble toIntOrNull toDoubleOrNull toString size length add remove get put contains filter map forEach sum sumOf average maxOrNull minOrNull sorted sortedBy first last isEmpty indices until downTo step repeat let also apply joinToString split trim uppercase lowercase format plus to').split(' '));
/* Tokenizzatore per i colori: scorre il testo un carattere alla volta, così stringhe e commenti
   vengono riconosciuti anche se attaccati ad altri simboli (es. println("ciao");// nota). */
function hlTokens(code) {
  const out = [], n = code.length;
  let i = 0, plain = '', lineStart = true;
  const flush = () => { if (plain) { out.push(['', plain]); plain = ''; } };
  const push = (c, t) => { flush(); out.push([c, t]); };
  while (i < n) {
    const ch = code[i], nx = code[i + 1];
    if (ch === '\n') { plain += ch; i++; lineStart = true; continue; }
    if (ch === ' ' || ch === '\t' || ch === '\r') { plain += ch; i++; continue; }
    if (ch === '/' && nx === '/') { let j = code.indexOf('\n', i); if (j < 0) j = n; push('h-com', code.slice(i, j)); i = j; continue; }
    if (ch === '/' && nx === '*') { let j = code.indexOf('*/', i + 2); j = j < 0 ? n : j + 2; push('h-com', code.slice(i, j)); i = j; lineStart = false; continue; }
    if (false && ch === '#' && lineStart) {
      let j = code.indexOf('\n', i); if (j < 0) j = n;
      const line = code.slice(i, j); const m = /^(#\s*\w*)(\s*)(<[^>\n]*>?|"[^"\n]*"?)?(.*)$/.exec(line);
      if (m) { push('h-pp', m[1]); if (m[2]) plain += m[2]; if (m[3]) push('h-str', m[3]); if (m[4]) out.push(...hlTokens(m[4]).filter(x => x[1])); }
      else push('h-pp', line);
      i = j; lineStart = false; continue;
    }
    lineStart = false;
    // blocco di testo """ … """ (Java 15+) e annotazioni @Override
    if (ch === '"' && code.startsWith('"""', i)) { let j = code.indexOf('"""', i + 3); j = j < 0 ? n : j + 3; push('h-str', code.slice(i, j)); i = j; continue; }
    if (ch === '@' && /[A-Za-z]/.test(nx || '')) { let j = i + 1; while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++; push('h-pp', code.slice(i, j)); i = j; continue; }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n && code[j] !== ch && code[j] !== '\n') j += code[j] === '\\' && code[j + 1] !== '\n' ? 2 : 1;
      if (code[j] === ch) j++;
      push('h-str', code.slice(i, Math.min(j, n))); i = Math.min(j, n); continue;
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(nx || ''))) {
      let j = i + 1;
      while (j < n && (/[0-9A-Za-z_.]/.test(code[j]) || (code[j] === "'" && /[0-9A-Fa-f]/.test(code[j + 1] || '')) || (/[+-]/.test(code[j]) && /[eEpP]/.test(code[j - 1]) && !/^0[xX]/.test(code.slice(i, j))))) j++;
      push('h-num', code.slice(i, j)); i = j; continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1; while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
      const w = code.slice(i, j);
      const kt = isKotlin();
      const c = (kt ? HKK : HK).has(w) ? 'h-kw' : (kt ? HTK : HT).has(w) ? 'h-ty' : (kt ? HSK : HS).has(w) ? 'h-std' : '';
      if (c) push(c, w); else plain += w;
      i = j; continue;
    }
    push('h-op', ch); i++;
  }
  flush();
  return out;
}
// una riga di codice = un blocco alto esattamente una riga: niente scarti accumulati tra testo colorato e area di scrittura
function hlLines(code, marks) {
  const lines = [''];
  for (const [c, txt] of hlTokens(code)) txt.split('\n').forEach((p, i) => { if (i) lines.push(''); if (p) lines[lines.length - 1] += c ? `<span class="${c}">${esc(p)}</span>` : esc(p); });
  return lines.map((l, i) => `<div class="L${marks[i + 1] ? ' ' + marks[i + 1] : ''}">${l || ' '}</div>`);
}
function hlBlock(code) { return hlTokens(code).map(([c, t]) => c ? `<span class="${c}">${esc(t)}</span>` : esc(t)).join(''); }

/* ---------- editor ---------- */
const ta = $('#code'), pre = $('#hl'), gut = $('#gutter');
let marks = {}, escMode = false;
let edRaf = 0, gutKey = '', edLines = [];
function renderEditor() { if (!edRaf) edRaf = requestAnimationFrame(renderEditorNow); }
function renderEditorNow() {
  edRaf = 0;
  const now = hlLines(ta.value, marks), old = edLines, n = now.length;
  if (!pre.firstChild) pre.innerHTML = '<div class="hlw"></div>';
  // righe uguali in testa e in coda: restano come sono, si tocca solo quello che c'è in mezzo
  let a = 0, z = 0; const lim = Math.min(old.length, n);
  while (a < lim && old[a] === now[a]) a++;
  while (z < lim - a && old[old.length - 1 - z] === now[n - 1 - z]) z++;
  const box = pre.firstChild;
  for (let k = old.length - z - a; k > 0; k--) box.children[a].remove();
  if (n - z > a) { const mid = now.slice(a, n - z).join(''); if (box.children[a]) box.children[a].insertAdjacentHTML('beforebegin', mid); else box.insertAdjacentHTML('beforeend', mid); }
  edLines = now;
  const key = n + '|' + JSON.stringify(marks);
  if (key !== gutKey) {
    gutKey = key;
    let g = '';
    for (let i = 1; i <= n; i++) { const m = marks[i]; g += `<div class="${m === 'err' ? 'e' : m === 'warn' ? 'w' : m === 'cur' ? 'c' : ''}">${i}</div>`; }
    gut.innerHTML = g + '<div style="height:40vh"></div>';
  }
  syncScroll();
}
function syncScroll() { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; gut.scrollTop = ta.scrollTop; }
ta.addEventListener('scroll', syncScroll);
function insertText(str, selStart, selEnd) {
  if (selStart !== undefined) ta.setSelectionRange(selStart, selEnd);
  ta.focus();
  let ok = false;
  try { ok = document.execCommand('insertText', false, str); } catch (e) { ok = false; }
  if (!ok) { const s = ta.selectionStart, e = ta.selectionEnd; ta.setRangeText(str, s, e, 'end'); onCode(); }
}
function setCode(code, quiet) {
  if (document.activeElement === ta && !quiet) {
    ta.select();
    let ok = false; try { ok = document.execCommand('insertText', false, code); } catch (e) { }
    if (!ok) { ta.value = code; onCode(); }
    ta.setSelectionRange(0, 0); ta.scrollTop = 0;
  } else { ta.value = code; ta.scrollTop = 0; onCode(); }
  edTop = !ta.offsetParent;
}
let edTop = false;
function lineAt(pos) { const v = ta.value; const s = v.lastIndexOf('\n', pos - 1) + 1; let e = v.indexOf('\n', pos); if (e < 0) e = v.length; return { s, e, text: v.slice(s, e) }; }
ta.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runProgram(); return; }
  if (e.key === 'Escape') { escMode = true; announce('Ora Tab sposta lo stato attivo fuori dall\'editor'); return; }
  if (e.key === 'Tab') {
    if (escMode) { escMode = false; return; }
    e.preventDefault();
    const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value;
    if (s !== en && v.slice(s, en).includes('\n')) {
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      const block = v.slice(ls, en);
      const nb = e.shiftKey ? block.replace(/^ {1,4}/gm, '') : block.replace(/^/gm, '    ');
      insertText(nb, ls, en); ta.setSelectionRange(ls, ls + nb.length);
    } else if (e.shiftKey) {
      const L = lineAt(s); const m = /^ {1,4}/.exec(L.text);
      if (m) { insertText(L.text.slice(m[0].length), L.s, L.e); ta.setSelectionRange(Math.max(L.s, s - m[0].length), Math.max(L.s, s - m[0].length)); }
    } else insertText('    ');
    return;
  }
  escMode = false;
  if (e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && !e.isComposing) {
    e.preventDefault();
    const s = ta.selectionStart, v = ta.value;
    const L = lineAt(s);
    const before = v.slice(L.s, s);
    const ind = (/^[ \t]*/.exec(L.text) || [''])[0].slice(0, s - L.s);
    const prevCh = before.trimEnd().slice(-1), nextCh = v.slice(s, L.e).trimStart()[0];
    if (prevCh === '{' && nextCh === '}') { insertText('\n' + ind + '    ' + '\n' + ind); const p = s + 1 + ind.length + 4; ta.setSelectionRange(p, p); }
    else insertText('\n' + ind + (prevCh === '{' ? '    ' : ''));
    return;
  }
  if (e.key === '}' && !e.ctrlKey && !e.metaKey) {
    const s = ta.selectionStart; const L = lineAt(s);
    const before = ta.value.slice(L.s, s);
    if (/^ +$/.test(before) && before.length >= 4 && s === ta.selectionEnd) { e.preventDefault(); insertText('}', s - 4, s); }
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key === '/') {
    e.preventDefault();
    const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value;
    const ls = v.lastIndexOf('\n', s - 1) + 1; let le = v.indexOf('\n', en); if (le < 0) le = v.length;
    const block = v.slice(ls, le); const all = block.split('\n').every(l => /^\s*\/\//.test(l) || !l.trim());
    const nb = all ? block.replace(/^(\s*)\/\/ ?/gm, '$1') : block.replace(/^(\s*)(?=\S)/gm, '$1// ');
    insertText(nb, ls, le);
  }
});
const fixQuotes = t => t.replace(/[“”«»„″]/g, '"').replace(/[‘’‚′]/g, "'").replace(/\u00a0/g, ' ');
ta.addEventListener('beforeinput', e => {
  // le tastiere di iPhone e Android inseriscono virgolette «curve» che Java non accetta
  if (e.data && e.inputType && e.inputType.startsWith('insert') && /[“”«»„″‘’‚′\u00a0]/.test(e.data)) { e.preventDefault(); insertText(fixQuotes(e.data)); }
});
ta.addEventListener('input', () => {
  if (/[“”«»„″‘’‚′\u00a0]/.test(ta.value)) {
    const a = ta.selectionStart, b = ta.selectionEnd; ta.value = fixQuotes(ta.value); ta.setSelectionRange(a, b);
  }
  onCode();
});
ta.addEventListener('paste', e => {
  const t = e.clipboardData && e.clipboardData.getData('text/plain');
  if (t && /[“”«»„″‘’‚′\u00a0\t\r]/.test(t)) { e.preventDefault(); insertText(fixQuotes(t).replace(/\r\n?/g, '\n').replace(/\t/g, '    ')); }
});
function updPos() {
  const v = ta.value.slice(0, ta.selectionStart); const l = v.split('\n');
  $('#edPos').textContent = `Riga ${l.length}, colonna ${l[l.length - 1].length + 1}`;
}
['keyup', 'click', 'select', 'focus'].forEach(ev => ta.addEventListener(ev, updPos));

// tastiera simboli (mobile)
const KEYS = [['⇥', '    ', 'Tab, quattro spazi'], ['{', '{'], ['}', '}'], ['(', '('], [')', ')'], [';', ';', 'punto e virgola'], ['.', '.', 'punto'], ['"', '"', 'virgolette'], ["'", "'", 'apice'], ['+', ' + ', 'più (anche per unire i testi)'], ['=', ' = '], ['==', ' == '], ['!=', ' != '], ['<', '<'], ['>', '>'], ['-', '-'], ['*', '*'], ['/', '/'], ['%', '%'], ['&&', ' && '], ['||', ' || '], ['!', '!'], [',', ', ', 'virgola'], ['[', '['], [']', ']'], ['_', '_'], [':', ':'], ['->', ' -> ', 'freccia'], ['@', '@'], ['\\n', '\\n', 'a capo dentro il testo']];
$('#keys').innerHTML = KEYS.map(([l, v, a], i) => `<button type="button" data-i="${i}" aria-label="${esc(a || l)}">${esc(l)}</button>`).join('');
$('#keys').addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); });
$('#keys').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; insertText(KEYS[+b.dataset.i][1]); });
/* Aprendosi, la tastiera del telefono non restringe la pagina (né su iPhone né su Android): copre i simboli e le ultime
   righe di codice. Con la classe «kb» l'area di lavoro occupa solo lo spazio che resta visibile sopra la tastiera. */
const VV = window.visualViewport, work = $('#work');
function fitKb() {
  const a = document.activeElement, b = document.body.classList;
  const on = !!VV && isMobile() && VV.scale < 1.1 && document.documentElement.clientHeight - VV.height > 140 && work.contains(a) && /^(TEXTAREA|INPUT)$/.test(a.tagName);
  if (!on && !b.contains('kb')) return;
  const first = on && !b.contains('kb');
  b.toggle('kb', on); b.toggle('kb-low', on && VV.height < 260);
  const top = Math.max(0, VV.offsetTop) + 'px';
  work.style.top = on ? top : ''; work.style.height = on ? VV.height + 'px' : ''; document.body.style.setProperty('--kb-top', top);
  if (first && a === ta) caretInView();
}
function caretInView() {
  const s = getComputedStyle(ta), lh = parseFloat(s.lineHeight), y = parseFloat(s.paddingTop) + (ta.value.slice(0, ta.selectionStart).split('\n').length - 1) * lh;
  if (y - lh < ta.scrollTop) ta.scrollTop = y - lh;
  else if (y + 2 * lh > ta.scrollTop + ta.clientHeight) ta.scrollTop = y + 2 * lh - ta.clientHeight;
}
if (VV) ['resize', 'scroll'].forEach(e => VV.addEventListener(e, fitKb));
['focusin', 'focusout'].forEach(e => work.addEventListener(e, () => setTimeout(() => {
  const on = document.activeElement === ta, was = work.classList.contains('typing');
  work.classList.toggle('typing', on); fitKb();
  if (on && !was && isMobile()) caretInView();
}, 60)));
$('#btnFontUp').onclick = () => { P.set.efs = Math.min(1.8, +(P.set.efs + .1).toFixed(2)); applySet(); save(); };
$('#btnFontDown').onclick = () => { P.set.efs = Math.max(.7, +(P.set.efs - .1).toFixed(2)); applySet(); save(); };

/* ---------- compilazione dal vivo ---------- */
let liveT = 0, checkT = 0, badT = 0, lastCompile = null;
function onCode() {
  if (R && R.trace && ta.value !== R.code) { stopRun(); conAdd('s', '\n■ Hai modificato il codice: il passo passo si è fermato. Premi di nuovo 👣 per ripartire.\n'); conState('', 'fermata'); }
  renderEditor(); updPos();
  if (CUR.L) { lesState().code = ta.value; save(); }
  clearTimeout(liveT); clearTimeout(checkT); clearTimeout(badT);
  $('#edLive').textContent = ''; $('#edLive').className = 'live';
  if (isRemote()) { inputBox(); $('#edLive').textContent = (isKotlin() ? 'Kotlin' : 'JDK') + ' reale · premi ▶ Esegui per compilare'; marks = {}; return; }
  checkT = setTimeout(() => tutorCheck(false), 320);
  liveT = setTimeout(liveCompile, 1100);
  badT = setTimeout(() => tutorCheck(true), 1600);
}
function liveCompile() {
  const c = JAVA.compile(ta.value); lastCompile = c;
  const m = {};
  const st = $('#edLive');
  if (!c.ok) { m[c.error.line] = 'err'; st.textContent = `● Riga ${c.error.line}: ${c.error.msg}`; st.className = 'live e'; }
  else if (c.warnings.length) { c.warnings.forEach(w => m[w.line] = 'warn'); st.textContent = `▲ Riga ${c.warnings[0].line}: ${c.warnings[0].msg}`; st.className = 'live w'; }
  else { st.textContent = '✓ Nessun errore'; st.className = 'live'; }
  marks = m; renderEditor();
}

/* ---------- console ed esecuzione ---------- */
const conOut = $('#conOut');
let R = null, lastRun = null, lastRunFailed = false;
function conClear() { conOut.innerHTML = ''; }
function conAdd(cls, text) {
  const last = conOut.lastElementChild;
  if (last && last.classList.contains(cls) && !last.classList.contains('blk') && cls === 'o') last.textContent += text;
  else { const s = document.createElement('span'); s.className = cls; s.textContent = text; conOut.appendChild(s); }
  conOut.scrollTop = conOut.scrollHeight;
}
function conBlock(cls, title, body) {
  const d = document.createElement('div'); d.className = 'blk ' + cls;
  d.innerHTML = `<b>${esc(title)}</b>${body ? `<div class="tipc">${esc(body)}</div>` : ''}`;
  conOut.appendChild(d); conOut.scrollTop = conOut.scrollHeight;
}
function conState(state, txt) { $('#conDot').className = 'dot ' + (state || ''); $('#conState').textContent = txt; }
$('#btnClear').onclick = () => { conClear(); conOut.innerHTML = '<span class="con-empty">Console pulita.</span>'; };
$('#btnStop').onclick = () => { if (RC) { RC.abort(); RC = null; $('#btnStop').disabled = true; conAdd('s', '\n■ Compilazione annullata.\n'); conState('', 'annullata'); return; } if (R) { const run = R; stopRun(); flush(run); conAdd('s', '\n■ Programma fermato da te.\n'); conState('', 'fermata'); lastRun = { ok: false, stopped: true, code: run.code, out: run.out, inputs: run.inputs, at: Date.now() }; onRunDone(); } };
function stopRun() { if (!R) return; const run = R; clearTimeout(R.timer); R = null; $('#conIn').classList.add('hidden'); $('#btnStop').disabled = true; if (run.trace) traceEnd(run, true); }
function runProgram(opts = {}) {
  if (isRemote()) return runRemote(opts);
  stopRun();
  const code = ta.value;
  P.stats.runs++; save();
  conClear();
  if (isMobile()) setPane('out');
  const c = JAVA.compile(code); lastCompile = c;
  marks = {};
  if (!c.ok) {
    const e = c.error;
    marks[e.line] = 'err'; renderEditor();
    conState('err', 'errore di compilazione');
    conBlock('e', `✖ Errore di compilazione alla riga ${e.line}: ${e.msg}`, e.tip ? '💡 ' + e.tip : '');
    conAdd('s', 'Il programma non è partito. Correggi l\'errore e premi di nuovo ▶ Esegui.\n');
    $('#edLive').textContent = `● Riga ${e.line}: ${e.msg}`; $('#edLive').className = 'live e';
    announce(`Errore di compilazione alla riga ${e.line}: ${e.msg}. ${e.tip || ''}`, true);
    lastRunFailed = true;
    lastRun = { ok: false, compileError: e, code, out: '', inputs: [], at: Date.now() };
    onRunDone();
    return;
  }
  c.warnings.forEach(w => { marks[w.line] = 'warn'; conBlock('w', `▲ Attenzione, riga ${w.line}: ${w.msg}`, w.tip ? '💡 ' + w.tip : ''); });
  renderEditor();
  if (lastRunFailed) { P.stats.fixes++; lastRunFailed = false; if (P.stats.fixes >= 5) giveBadge('bug'); save(); }
  conAdd('ok', '✓ Compilazione riuscita. Il programma è partito.\n');
  $('#edLive').textContent = '✓ Nessun errore'; $('#edLive').className = 'live';
  const run = { code, out: '', inputs: [], buf: '', auto: (opts.auto || []).slice(), timer: 0, warns: [], trace: opts.trace ? { mode: opts.play ? 'play' : 'step', n: 0, prev: null, base: Object.assign({}, marks), speed: opts.speed || 900 } : null };
  traceUI(run.trace ? 'on' : 'off');
  if (run.trace) conAdd('s', '👣 Modalità passo passo: premi «Avanti» per eseguire una riga alla volta e guarda la memoria.\n');
  run.gen = JAVA.start(c, {
    interactive: true, limit: run.trace ? 2e5 : 3e6, trace: !!run.trace,
    out: s => { run.out += s; run.buf += s; },
    err: s => { flush(run); conAdd('e', s); },
    warn: w => { run.warns.push(w); flush(run); conBlock('w', `▲ Riga ${w.line}: ${w.msg}`, w.tip ? '💡 ' + w.tip : ''); }
  });
  R = run; run.feed = undefined;
  $('#btnStop').disabled = false;
  conState('run', 'in esecuzione…');
  pump();
}
function flush(run) { if (run.buf) { conAdd('o', run.buf); run.buf = ''; } }
function pump() {
  const run = R; if (!run) return;
  const t0 = performance.now();
  try {
    for (;;) {
      const res = run.gen.next(run.feed); run.feed = undefined;
      if (res.done) { flush(run); finishRun(run, res.value); return; }
      if (res.value && res.value.need) { flush(run); askInput(run); return; }
      if (res.value && res.value.trace) {
        if (!run.trace || run.trace.mode === 'end') continue;
        flush(run); traceStep(run, res.value);
        if (run.trace.mode === 'play') run.timer = setTimeout(pump, run.trace.speed);
        return;
      }
      if (run.out.length > 200000) { flush(run); stopRun(); conBlock('e', '✖ Il programma ha stampato troppo testo e l\'ho fermato', '💡 Forse un ciclo non finisce mai: controlla che la variabile del ciclo cambi a ogni giro.'); conState('err', 'fermata'); lastRun = { ok: false, stopped: true, code: run.code, out: run.out, inputs: run.inputs, at: Date.now() }; onRunDone(); return; }
      if (performance.now() - t0 > 24) break;
    }
  } catch (e) { flush(run); runtimeError(run, e); return; }
  flush(run);
  run.timer = setTimeout(pump, 0);
}
function askInput(run) {
  conState('wait', 'aspetta un input…');
  const f = $('#conIn'); f.classList.remove('hidden');
  const inp = $('#conInput'); inp.value = '';
  if (run.auto.length) {
    const v = run.auto.shift();
    setTimeout(() => { if (R !== run) return; feedInput(run, v); }, 500);
    return;
  }
  setTimeout(() => inp.focus({ preventScroll: true }), 30);
  announce('Il programma aspetta che tu scriva qualcosa nella console.');
}
function feedInput(run, v) {
  v = fixQuotes(String(v)).replace(/[\r\n]+/g, ' ');
  conAdd('i', v + '\n');
  run.inputs.push(v);
  $('#conIn').classList.add('hidden');
  conState('run', 'in esecuzione…');
  run.feed = v + '\n';
  pump();
}
$('#conIn').addEventListener('submit', e => { e.preventDefault(); if (!R) return; feedInput(R, $('#conInput').value); });
function finishRun(run, code) {
  R = null; $('#btnStop').disabled = true; $('#conIn').classList.add('hidden');
  if (run.out && !run.out.endsWith('\n')) conAdd('o', '\n');
  conAdd('s', `■ Programma terminato (codice ${code})\n`);
  conState('', 'terminato');
  lastRun = { ok: true, code: run.code, out: run.out, inputs: run.inputs, exit: code, warns: run.warns, at: Date.now(), traced: !!(run.trace && run.trace.n > 0) };
  traceEnd(run);
  giveBadge('first');
  announce('Programma terminato. Output: ' + (run.out.trim().slice(0, 300) || 'nessun testo stampato'));
  onRunDone();
}
function runtimeError(run, e) {
  R = null; $('#btnStop').disabled = true; $('#conIn').classList.add('hidden');
  traceEnd(run, true);
  const isR = e instanceof JAVA.RErr;
  if (isR && e.line) { marks[e.line] = 'err'; renderEditor(); }
  const javaLine = isR && e.exc ? '\n⚙️ java: Exception in thread "main" ' + e.exc + (e.jmsg !== null && e.jmsg !== undefined ? ': ' + e.jmsg : '') : '';
  conBlock('e', `✖ Errore durante l'esecuzione${isR && e.line ? ' alla riga ' + e.line : ''}: ${isR ? e.message : 'errore interno (' + e.message + ')'}`, (isR && e.tip ? '💡 ' + e.tip : '') + javaLine);
  conState('err', 'interrotto');
  lastRun = { ok: false, runError: { line: e.line, msg: e.message }, code: run.code, out: run.out, inputs: run.inputs, at: Date.now() };
  announce('Errore durante l\'esecuzione: ' + e.message, true);
  onRunDone();
}
$('#btnRun').onclick = () => runProgram();

/* ---------- passo passo: una riga alla volta, con la memoria in vista ---------- */
function traceUI(state) {
  const box = $('#trace'); if (!box) return;
  box.classList.toggle('hidden', state === 'off');
  $('#work').classList.toggle('tracing', state !== 'off');
  box.classList.toggle('done', state === 'done');
  $$('#trace .tr-ctl').forEach(b => { b.disabled = state !== 'on'; });
  if (state === 'on') { $('#mem').innerHTML = '<p class="mem-empty">La memoria è vuota: nessuna variabile ancora creata.</p>'; $('#trInfo').textContent = 'Pronto: premi «Avanti».'; $('#trPlay').textContent = '▶ Automatico'; }
}
function memHTML(vars, prev) {
  if (!vars.length) return '<p class="mem-empty">Nessuna variabile in memoria in questo punto.</p>';
  const old = new Map((prev || []).map(v => [v.name + '|' + v.d, v.v]));
  return vars.map(v => {
    const ch = prev && old.has(v.name + '|' + v.d) && old.get(v.name + '|' + v.d) !== v.v;
    const nw = prev && !old.has(v.name + '|' + v.d);
    return `<div class="var${ch ? ' chg' : ''}${nw ? ' new' : ''}${v.init ? '' : ' uninit'}" role="listitem"><span class="vt">${esc(v.t)}</span><span class="vn">${esc(v.name)}</span><span class="vv" title="${v.init ? '' : 'Non ha ancora un valore: Java non permette di leggerla finché non gliene dai uno'}">${esc(v.v)}</span></div>`;
  }).join('');
}
function traceStep(run, st) {
  const T = run.trace; T.n++;
  conState('wait', `passo ${T.n}`);
  marks = Object.assign({}, T.base); if (!st.end) marks[st.line] = 'cur';
  renderEditor();
  // porta in vista la riga corrente
  const lh = parseFloat(getComputedStyle(ta).lineHeight) || 24, top = 12 + (st.line - 1) * lh;
  if (top < ta.scrollTop + lh || top > ta.scrollTop + ta.clientHeight - 2 * lh) ta.scrollTop = Math.max(0, top - ta.clientHeight / 3);
  $('#mem').innerHTML = memHTML(st.vars, T.prev);
  T.prev = st.vars;
  const src = (ta.value.split('\n')[st.line - 1] || '').trim();
  $('#trInfo').innerHTML = st.end ? '🏁 Fine di main: ecco la memoria alla fine.' : `Passo ${T.n} · <b>riga ${st.line}</b>${st.loop ? ' (controllo la condizione del ' + st.loop + ')' : ''}: <code>${esc(src.slice(0, 80))}</code>`;
  if (!st.end) announce(`Riga ${st.line}: ${src}. ` + st.vars.map(v => `${v.name} vale ${v.v}`).join(', '));
}
function traceEnd(run, failed) {
  if (!run || !run.trace) return;
  marks = Object.assign({}, run.trace.base); renderEditor();
  traceUI('done');
  $('#trInfo').textContent = failed ? 'Il programma si è interrotto: la memoria mostra l\'ultimo stato.' : `Fatto: ${run.trace.n} passi. La memoria mostra lo stato finale.`;
}
function traceGo(mode) {
  const run = R; if (!run || !run.trace) return;
  if ($('#conIn') && !$('#conIn').classList.contains('hidden')) { toast('Prima scrivi il dato che il programma ti chiede'); $('#conInput').focus(); return; }
  clearTimeout(run.timer);
  if (mode === 'play' && run.trace.mode === 'play') { run.trace.mode = 'step'; $('#trPlay').textContent = '▶ Automatico'; return; }
  run.trace.mode = mode;
  $('#trPlay').textContent = mode === 'play' ? '⏸ Pausa' : '▶ Automatico';
  pump();
}
function traceStart(opts = {}) { if (isRemote()) return; runProgram(Object.assign({ trace: true }, opts)); }
$('#btnTrace').onclick = () => traceStart();
$('#trNext').onclick = () => traceGo('step');
$('#trPlay').onclick = () => traceGo('play');
$('#trEnd').onclick = () => traceGo('end');

/* ---------- esecuzione con il compilatore reale (corsi 2+) ---------- */
let RC = null;
const EXIT = { 137: 'Il programma è stato fermato dal sistema: forse ha usato troppa memoria o troppo tempo.' };
const offlineMsg = why => why === 'offline' ? 'Sei offline: per compilare dal Corso 2 serve internet' : why === 'timeout' ? 'Il compilatore online non ha risposto in tempo' : why === 'busy' ? 'Il compilatore online è sovraccarico in questo momento' : 'Non riesco a raggiungere il compilatore online';
// legge dalla tastiera solo chi usa System.in (un BufferedReader su un file non conta)
const bare = code => code.replace(isKotlin() ? /\/\/[^\n]*|\/\*[\s\S]*?\*\//g : /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"/g, '""');
const readsInput = code => (isKotlin() ? /\breadl(?:n|ine)|\bSystem\s*\.\s*`?in\b/i : /\bSystem\s*\.\s*in\b|\bIO\s*\.\s*read/).test(bare(code));
// argomenti di main usati davvero, non solo dichiarati
function usesArgs(code) {
  const c = bare(code), m = /\bmain\s*\(\s*(?:final\s+)?String\s*(?:\[\s*\]|\.\.\.)?\s*(\w+)|\bmain\s*\(\s*(\w+)\s*:\s*Array/.exec(c);
  return !!m && c.split(new RegExp(`\\b${m[1] || m[2]}\\b`)).length > 2;
}
/* Il riquadro dell'input compare solo con i programmi che leggono dalla tastiera o usano gli argomenti: con gli altri
   sarebbe soltanto ingombro. Accanto al nome si vede che cosa contiene. */
function inputBox() {
  const b = $('#stdinBox'), i = $('#stdin').value.trim(), a = $('#argsIn').value.trim(), p = $('#stdinPrev'), reads = isRemote() && readsInput(ta.value);
  b.hidden = !isRemote() || !(b.open || i || a || reads || usesArgs(ta.value));
  p.className = reads && !i ? 'todo' : '';
  p.textContent = b.open ? '' : reads && !i ? 'da riempire' : [i.split('\n').join(' ⏎ '), a && 'args: ' + a].filter(Boolean).join('   ');
}
['#stdin', '#argsIn'].forEach(q => $(q).addEventListener('input', inputBox));
$('#stdinBox').addEventListener('toggle', inputBox);
// argomenti come li divide il terminale: spazi come separatori, virgolette per tenere insieme più parole
function splitArgs(s) {
  const out = []; const re = /"([^"]*)"|'([^']*)'|(\S+)/g; let m;
  s = fixQuotes(String(s || ''));
  while ((m = re.exec(s))) out.push(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]);
  return out.slice(0, 50);
}
/* Gli esempi delle lezioni sono compilati ed eseguiti con un JDK vero a ogni pubblicazione, e il loro output è quello
   mostrato nella spiegazione: se lo studente ne lancia uno senza cambiarlo, il risultato si mostra subito (anche offline). */
function knownOutput(code, stdin) {
  const L = CUR.L; if (!L) return null;
  if (!L._known) {
    const t = document.createElement('template'); t.innerHTML = L.parts.map(p => p.ex).join('');
    L._known = $$('.snip[data-v]', t.content).map(n => ({ code: $('pre', n).textContent, stdin: ($('button', n).dataset.in || '').trimEnd(), out: n.nextElementSibling.textContent }));
  }
  const k = L._known.find(x => x.code.trimEnd() === code.trimEnd() && x.stdin === stdin.trimEnd());
  return k ? { ok: true, built: true, known: true, errors: [], warnings: [], out: k.out, err: '', exit: 0 } : null;
}
// attesa di una risposta dalla rete: dopo due secondi mostra quanto tempo è passato (invisibile agli screen reader)
function ticker(show) {
  const t0 = Date.now(), t = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); if (s >= 2) show(s); }, 1000);
  return () => clearInterval(t);
}
const slowMsg = s => s < 8 ? '' : ' · ci mette più del solito: forse un ciclo non finisce mai, o il compilatore online è lento';
async function runRemote(opts = {}) {
  stopRun(); if (RC) RC.abort();
  const code = ta.value;
  P.stats.runs++; save();
  if (opts.stdin !== undefined) $('#stdin').value = opts.stdin;
  if (opts.args !== undefined) $('#argsIn').value = opts.args;
  inputBox();
  const stdin = $('#stdin').value;
  conClear(); if (isMobile()) setPane('out');
  marks = {}; renderEditor();
  const args = splitArgs($('#argsIn').value);
  let r = args.length ? null : knownOutput(code, stdin);
  if (!r) {
    conState('run', `compilo con ${compilerName()}…`);
    conAdd('s', isKotlin() ? '⏳ Compilo con kotlinc (Kotlin) ed eseguo…\n' : '⏳ Compilo con javac (JDK) ed eseguo…\n');
    $('#btnStop').disabled = false;
    const ac = RC = new AbortController();
    const stop = ticker(s => { if (RC === ac) conState('run', `compilo con ${compilerName()}… ${s} s${slowMsg(s)}`); });
    try { r = await JavaRemote.run(code, { stdin: stdin ? stdin.replace(/\n?$/, '\n') : '', signal: ac.signal, args, lang: isKotlin() ? 'kotlin' : 'java' }); }
    catch (e) { if (ac.signal.aborted) return; r = { offline: true }; }
    finally { stop(); }
    if (RC !== ac) return;
    RC = null; $('#btnStop').disabled = true;
  }
  conClear();
  const st = $('#edLive');
  if (r.offline) {
    conBlock('e', '✖ ' + offlineMsg(r.reason), '💡 Dal Corso 2 in poi il codice viene compilato da un vero JDK via internet. Il tuo codice resta nell\'editor: riprova tra poco, oppure compila sul tuo computer con: javac Main.java e poi java Main');
    conState('err', 'offline'); lastRun = { ok: false, offline: true, code, out: '', at: Date.now() }; onRunDone(); return;
  }
  r.warnings.slice(0, 3).forEach(w => { marks[w.line] = 'warn'; });
  if (!r.built) {
    r.errors.forEach(e => { if (e.line) marks[e.line] = 'err'; });
    renderEditor();
    conState('err', 'errore di compilazione');
    if (r.errors.length) r.errors.slice(0, 3).forEach(e => conBlock('e', `✖ Errore alla riga ${e.line}: ${e.msg}`, (e.tip ? '💡 ' + e.tip : '') + (e.en !== e.msg ? `\n⚙️ ${compilerName()}: ` + e.en : '')));
    else conBlock('e', '✖ Compilazione non riuscita', r.log.slice(0, 900));
    if (r.errors.length > 3) conAdd('s', `(e altri ${r.errors.length - 3} errori: correggi prima il primo)\n`);
    const e = r.compileError;
    st.textContent = `● Riga ${e.line}: ${e.msg}`; st.className = 'live e';
    announce(`Errore di compilazione alla riga ${e.line}: ${e.msg}`, true);
    lastRunFailed = true;
    lastRun = { ok: false, compileError: e, code, out: '', at: Date.now() }; onRunDone(); return;
  }
  renderEditor();
  r.warnings.slice(0, 3).forEach(w => conBlock('w', `▲ Attenzione, riga ${w.line}: ${w.msg}`, (w.tip ? '💡 ' + w.tip : '') + (w.en !== w.msg ? `\n⚙️ ${compilerName()}: ` + w.en : '')));
  if (lastRunFailed) { P.stats.fixes++; lastRunFailed = false; if (P.stats.fixes >= 5) giveBadge('bug'); save(); }
  st.textContent = r.warnings.length ? `▲ ${r.warnings.length} avvisi` : '✓ Compilato senza errori'; st.className = r.warnings.length ? 'live w' : 'live';
  conAdd('ok', `✓ ${r.known ? 'Esempio della lezione, già verificato con ' + (isKotlin() ? 'Kotlin' : 'il JDK') + '. Se lo modifichi viene compilato online.' : `Compilato da ${r.provider}.`}${stdin.trim() ? ' Input: ' + stdin.trim().split('\n').join(' ⏎ ') : ''}\n`);
  if (!stdin.trim() && readsInput(code)) conBlock('w', '▲ Il programma legge dalla tastiera (System.in), ma il riquadro «Input del programma» è vuoto', '💡 Scrivi i valori nel riquadro (uno per riga) e premi di nuovo ▶ Esegui: senza input lo Scanner si ferma con NoSuchElementException e readLine restituisce null.');
  if (r.out) conAdd('o', r.out.length > 100000 ? r.out.slice(0, 100000) + '\n… (output troppo lungo, tagliato)\n' : (r.out.endsWith('\n') ? r.out : r.out + '\n'));
  if (r.err) conAdd('e', r.err.endsWith('\n') ? r.err : r.err + '\n');
  let ok = true;
  if (r.timedOut) { ok = false; conBlock('e', '✖ Il programma ci ha messo troppo ed è stato fermato', '💡 Forse un ciclo infinito, oppure aspetta un input: scrivilo nel riquadro «Input del programma».'); }
  else if (r.tooMuch) { ok = false; conBlock('e', '✖ Il programma ha stampato troppo testo ed è stato fermato', '💡 Forse un ciclo non finisce mai: controlla che la sua condizione prima o poi diventi falsa.'); }
  else if (r.exception) { ok = false; const x = r.exception; if (x.line) { marks[x.line] = 'err'; renderEditor(); } conBlock('e', `✖ Eccezione${x.line ? ' alla riga ' + x.line : ''}: ${x.msg}`, (x.tip ? '💡 ' + x.tip : '') + (x.en ? '\n⚙️ java: ' + x.en : '')); }
  else if (r.exit !== 0) { ok = false; conBlock('e', `✖ Il programma è terminato con codice ${r.exit}`, '💡 ' + (EXIT[r.exit] || 'Un programma Java che finisce bene termina con codice 0; System.exit con un altro numero indica un errore.')); }
  conAdd('s', `■ Programma terminato (codice ${r.exit})\n`);
  conState(ok ? '' : 'err', ok ? 'terminato' : 'interrotto');
  lastRun = { ok, code, out: r.out, exit: r.exit, at: Date.now(), runError: ok ? null : { msg: 'codice ' + r.exit } };
  if (ok) giveBadge('first');
  announce('Programma terminato. Output: ' + (r.out.trim().slice(0, 300) || 'nessun testo stampato'));
  onRunDone();
}

/* ---------- tutor ---------- */
const CUR = { L: null, li: -1, items: [], i: 0, stepStart: 0, startCode: '', hintN: 0 };
/* Ogni termine della lezione deve comparire nella spiegazione, perché lì diventa toccabile. Se il testo non
   lo nomina (succede nelle lezioni scritte prima delle schede), si aggiunge una riga «In gergo tecnico» alla
   sezione che ne parla di più, scelta confrontando le parole della definizione con quelle del testo. */
function plainText(h) { return String(h || '').replace(/<pre[^]*?<\/pre>/g, ' ').replace(/<code>[^<]*<\/code>/g, ' ').replace(/<[^>]+>/g, ' '); }
function placeTerms(L) {
  if (L._placed) return; L._placed = true;
  const lex = lessonLex(L); if (!lex.length || !L.parts.length) return;
  const words = t => (t.toLowerCase().match(/[\p{L}]{5,}/gu) || []);
  lex.forEach(x => {
    const re = termRe(x.t);
    if (L.parts.some(p => re.test(plainText(p.ex)))) return;
    const key = new Set(words(x.d + ' ' + x.t));
    let best = L.parts.length - 1, score = -1;
    L.parts.forEach((p, i) => { const sc = words(plainText(p.ex)).filter(w => key.has(w)).length; if (sc > score) { score = sc; best = i; } });
    const d = String(x.d).replace(/\.\s*$/, '');
    L.parts[best].ex += `<p class="gergo">🎓 In gergo tecnico: <b>${esc(x.t)}</b>${x.en ? ` (<i lang="en">${esc(x.en)}</i>)` : ''}, cioè ${d.charAt(0).toLowerCase() + d.slice(1)}.</p>`;
  });
}
function itemsOf(L) {
  if (L._items) return L._items;
  placeTerms(L);
  const items = [];
  const lex = lessonLex(L);
  L.parts.forEach((p, pi) => {
    items.push({ type: 'ex', t: p.t, html: p.ex, code: p.code, pi, key: L.id + ':' + pi + 'x' });
    (p.steps || []).forEach((s, si) => {
      if (s.lessico) return;          // i termini tecnici sono evidenziati nel testo e riassunti a fine lezione
      const o = Object.assign({ type: s.quiz ? 'quiz' : (s.run || s.trace) ? 'run' : 'code', pi, key: L.id + ':' + pi + '.' + si }, s);
      if (s.trace && !s.check) o.check = Q => !!(Q.last && Q.last.ok && Q.last.traced);
      if (s.run && s.expect !== undefined && !s.check) o.check = Q => !!(Q.last && Q.last.ok && norm(Q.last.out).includes(norm(s.expect)));
      items.push(o);
    });
  });
  // una sola scheda con le parole tecniche della lezione, prima della sfida
  if (lex.length) items.push({ type: 'lex', terms: lex, pi: L.parts.length - 1, key: L.id + ':lex' });
  if (L.sfida) items.push(Object.assign({ type: 'sfida', pi: L.parts.length, key: L.id + ':sfida' }, L.sfida));
  L._items = items; return items;
}
/* Tutti i termini tecnici di una lezione: dalle schede :::lessico delle sezioni (Corsi 2-8) o dal campo
   lessico (Corso 1). Nel testo il primo punto in cui compare ogni termine diventa toccabile. */
function lessonLex(L) {
  if (L._lex) return L._lex;
  const all = [];
  L.parts.forEach(p => (p.steps || []).forEach(s => { if (s.lessico) all.push(...s.lessico); }));
  if (L.lessico) all.push(...L.lessico);
  const seen = new Set();
  L._lex = all.filter(x => { const k = x.t.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  return L._lex;
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/* Domanda di vocabolario: data la spiegazione, riconoscere il termine. Le alternative sono un termine della stessa
   lezione e uno dello stesso corso, così sono plausibili. Deterministica: stessa lezione, stessa domanda. */
let pool = null;
const coursePool = () => pool = pool || [...new Set(LESSONS.flatMap(l => lessonLex(l).map(x => x.t)))];
function lexQuestion(L, key) {
  const terms = lessonLex(L);
  if (!terms.length) return null;
  const h = hashStr(key), target = terms[h % terms.length], low = t => t.toLowerCase();
  const pick = [], from = list => {
    const c = list.filter(t => low(t) !== low(target.t) && !pick.some(p => low(p) === low(t)));
    if (c.length) pick.push(c[h % c.length]);
  };
  from(terms.map(x => x.t)); from(coursePool()); if (pick.length < 2) from(coursePool());
  if (pick.length < 2) return null;
  const order = [target.t, ...pick].map((o, i) => ({ o, i, r: hashStr(key + o) })).sort((a, b) => a.r - b.r);
  const def = String(target.d).replace(/<[^>]+>/g, '');
  return { q: `🎓 Come si chiama? <i>«${esc(def)}»</i>`, opts: order.map(x => esc(x.o)), a: order.findIndex(x => x.i === 0),
    why: `Si chiama <b>${esc(target.t)}</b>${target.en ? ` (in inglese <i>${esc(target.en)}</i>)` : ''}.`, no: {} };
}
/* Ripasso lampo: una domanda all'inizio della lezione. Una volta su due è sul linguaggio tecnico della
   lezione precedente, le altre su un argomento di qualche lezione prima: richiamare a distanza fissa i ricordi. */
function reviewFor(li) {
  if (li < 1) return [];
  const L = LESSONS[li];
  const alone = q => { const t = q.q.replace(/<[^>]+>/g, ''); return !/editor|(?:n|d)ell'esempio|questo programma|qui sopra|sopra|precedente|^\s*(e|ed|anche|invece|e se|e per)\b/i.test(t) && (q.code || !/\bil programma\b|nel ramo|perché stampa/i.test(t)); };
  const pool = k => (k >= 0 && k < li ? itemsOf(LESSONS[k]).filter(x => x.type === 'quiz' && !x.quiz.local && alone(x.quiz)) : []);
  if (li % 2 === 1) {
    const q = lexQuestion(LESSONS[li - 1], L.id + ':revlex');
    if (q) return [{ type: 'quiz', review: true, lexrev: true, quiz: q, pi: -1, from: li - 1, key: L.id + ':rev0' }];
  }
  for (const d of [2, 3, 1, 4, 5, 6, 8]) {
    const arr = pool(li - d);
    if (arr.length) return [{ type: 'quiz', review: true, quiz: arr[(li * 13 + d) % arr.length].quiz, pi: -1, from: li - d, key: L.id + ':rev0' }];
  }
  return [];
}
function itemsWithReview(li) {
  const L = LESSONS[li];
  if (!L._rev) L._rev = reviewFor(li).concat(itemsOf(L));
  return L._rev;
}
function lesState(L = CUR.L) { return P.les[L.id] || (P.les[L.id] = { i: 0, code: null, hint: false, solved: false, sc: null, v: 2 }); }
function unlocked(li) { if (P.set.unlock || li === 0) return true; return !!P.done[LESSONS[li - 1].id] || !!P.done[LESSONS[li].id]; }
function mkQ(code) {
  if (isRemote()) return { code, ok: true, remote: true, has: re => re.test(code), count: re => (code.match(new RegExp(re.source, 'g')) || []).length, out: () => null, last: lastRun && lastRun.at >= CUR.stepStart ? lastRun : null };
  const c = JAVA.compile(code);
  const toks = JAVA.tokens(code);
  const tk = k => k.k === 'pp' ? k.v.replace(/\s+/g, ' ').replace(/<\s+/, '<').replace(/\s+>/, '>') : k.k === 'str' ? JSON.stringify(k.v) : k.k === 'chr' ? "'" + JSON.stringify(String.fromCharCode(k.v)).slice(1, -1).replace(/'/g, "\\'") + "'" : k.k === 'num' ? (k.raw || String(k.v)) : k.v;
  const t = toks ? toks.filter(k => k.k !== 'eof').map(tk).join(' ') : code.replace(/\s+/g, ' ');
  const cache = {};
  const Q = {
    code, c, ok: c.ok, t,
    has: re => re.test(t),
    count: re => (t.match(new RegExp(re.source, 'g')) || []).length,
    run: (inputs = []) => { const k = JSON.stringify(inputs); return cache[k] || (cache[k] = c.ok ? JAVA.runSync(c, inputs) : { ok: false, out: '' }); },
    out: (inputs = []) => { if (!c.ok) return null; const r = Q.run(inputs); return r.ok ? r.out : null; },
    decl: (name, type) => c.ok && c.info.decls.some(d => d.name === name && (!type || d.type === type)),
    last: lastRun && lastRun.at >= CUR.stepStart ? lastRun : null,
  };
  return Q;
}
function openLesson(li, opts = {}) {
  stopRun(); clearTimeout(CUR.nextT); CUR.next = null; CUR.lock = false;
  const L = LESSONS[li];
  CUR.L = L; CUR.li = li; CUR.items = itemsWithReview(li);
  P.cur = { c: COURSE.id, li };
  try { history.replaceState(null, '', `?c=${COURSE.id}&l=${li + 1}`); } catch (e) { }
  focusStart();
  const st = lesState(L);
  if (opts.restart || (P.done[L.id] && st.i >= CUR.items.length)) { P.les[L.id] = { i: 0, code: null, hint: false, solved: false, sc: null, v: 3 }; }
  const s = lesState(L);
  // il punto raggiunto si ritrova dalla chiave del passo; se la lezione è stata riscritta e il passo
  // non esiste più, si riparte dall'inizio della lezione (le lezioni già completate restano completate)
  const byKey = s.k ? CUR.items.findIndex(x => x.key === s.k) : -1;
  if (byKey >= 0) s.i = byKey;
  else if (s.v !== 3 || (s.k && s.i < CUR.items.length)) { s.i = s.i >= CUR.items.length && P.done[L.id] ? CUR.items.length : 0; }
  s.v = 3;
  CUR.i = Math.min(s.i, CUR.items.length);
  skipEx();
  showWs();
  const firstCode = L.code !== undefined ? L.code : (L.parts[0].code || (isKotlin() ? 'fun main() {\n    \n}\n' : isRemote() ? 'public class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n' : ''));
  marks = {};
  setCode(s.code !== null && s.code !== undefined ? s.code : firstCode, true);
  if (s.code === null || s.code === undefined) s.code = ta.value;
  CUR.startCode = s.sc !== null && s.sc !== undefined ? s.sc : ta.value;
  CUR.stepStart = Date.now(); CUR.hintN = 0;
  conClear(); conOut.innerHTML = '<span class="con-empty">Premi ▶ Esegui per compilare e avviare il programma. Qui vedrai cosa stampa.</span>'; conState('', 'pronta');
  lastRun = null;
  traceUI('off');
  $('#tMod').innerHTML = `<span>${MODULES[L.m].icon || ''} Corso ${courseNo()} · Modulo ${L.m + 1} · ${esc(MODULES[L.m].t)}</span><span class="min" title="Durata pensata per una sessione di attenzione di 20 minuti">⏱ ${L.min || 20} min</span>`;
  $('#stdin').value = $('#argsIn').value = ''; $('#stdinBox').open = false; inputBox();
  if (isRemote()) { $('#edLive').textContent = (isKotlin() ? 'Kotlin reale' : 'JDK reale') + ' · premi ▶ Esegui per compilare'; $('#edLive').className = 'live'; }
  $('#tTitle').textContent = `${li + 1}. ${L.t}`;
  $('#btnBadges').dataset.course = COURSE.id;
  $('#tGoal').textContent = L.goal || '';
  document.title = `${L.t} · Java Academy`;
  $('#btnPrevL').disabled = li === 0;
  $('#btnNextL').disabled = li === LESSONS.length - 1 || !unlocked(li + 1);
  renderTutor(true);
  save();
  if (isMobile()) setPane('lesson');
  if (!opts.noFocus) setTimeout(() => { $('#tTitle').focus({ preventScroll: true }); }, 40);
}
function curItem() { return CUR.items[CUR.i]; }
function renderTutor(scrollTo) {
  const body = $('#tBody'); const L = CUR.L; const items = CUR.items;
  const n = items.filter(x => x.type !== 'ex').length;
  const doneN = items.slice(0, CUR.i).filter(x => x.type !== 'ex').length;
  $('#tCount').textContent = `Passo ${Math.min(doneN + 1, n)} di ${n}`;
  $('#tBar').style.width = Math.round(doneN / n * 100) + '%';
  const best = P.done[L.id]; $('#tStars').textContent = best ? '★'.repeat(best.stars) + '☆'.repeat(3 - best.stars) : '';
  $('#tStars').setAttribute('aria-label', best ? `Miglior risultato: ${best.stars} stelle su 3` : '');
  let h = ''; let stepNo = 0;
  const curPi = items[Math.min(CUR.i, items.length - 1)].pi;
  items.forEach((it, i) => {
    if (it.type !== 'ex') stepNo++;
    if (i > CUR.i) return;
    if (it.type === 'ex') {
      const isCur = i === CUR.i;
      if (!isCur && it.pi !== curPi) { h += `<details class="old item"><summary>📖 Rivedi: ${esc(it.t)}</summary><div class="ex">${it.html}</div></details>`; return; }
      h += `<article class="item ex" id="it${i}" tabindex="-1" aria-labelledby="exh${i}"><h2 id="exh${i}"><span aria-hidden="true">📖</span> ${esc(it.t)}</h2>${it.html}${isCur ? `<div class="continue"><button class="btn pri" data-act="go">Ho capito: all'esercizio <span aria-hidden="true">↓</span></button></div>` : ''}</article>`;
      return;
    }
    if (it.pi !== curPi && i < CUR.i) return;
    const done = i < CUR.i, cur = i === CUR.i;
    const kind = it.type === 'lex' ? 'Le parole della lezione' : it.type === 'quiz' ? (it.review ? (it.lexrev ? 'Ripasso del linguaggio tecnico' : 'Ripasso lampo') : 'Domanda') : it.trace ? 'Guarda dentro il programma' : it.type === 'run' ? (it.from !== undefined ? 'Prova tu' : 'Esegui e osserva') : it.type === 'sfida' ? 'Sfida finale · senza guida' : 'Esercizio guidato';
    h += `<article class="item step ${done ? 'done' : ''} ${cur ? 'cur' : ''} ${it.type === 'quiz' ? 'quiz' : ''}" id="it${i}" tabindex="-1" aria-current="${cur ? 'step' : 'false'}">
      <div class="num" aria-hidden="true">${done ? '✓' : stepNo}</div>
      <div><div class="kind">${kind}${done ? ' · fatto' : ''}</div><div class="do">${stepHTML(it, done)}</div>
      ${cur ? curControls(it, i) : ''}</div></article>`;
  });
  if (CUR.i >= items.length) h += `<div class="item ex"><h2>🎉 Lezione completata</h2><p>Ottimo lavoro! Puoi rifarla per migliorare le stelle o passare alla successiva.</p><div class="acts" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="restart">Rifai la lezione</button>${CUR.li < LESSONS.length - 1 ? '<button class="btn pri" data-act="nextL">Lezione successiva →</button>' : '<button class="btn pri" data-act="cert">Il tuo attestato 🎓</button>'}</div></div>`;
  body.innerHTML = h;
  $$('pre.code', body).forEach(p => { if (!p.dataset.done) { p.innerHTML = hlBlock(p.textContent); p.dataset.done = 1; } });
  markTerms(body, lessonLex(L));
  renderMini();
  if (scrollTo) {
    const prev = CUR.items[CUR.i - 1], here = CUR.items[CUR.i];
    const el = (prev && here && prev.type === 'ex' && prev.pi === here.pi && $('#it' + (CUR.i - 1), body)) || $('#it' + CUR.i, body) || body.lastElementChild;
    if (el) requestAnimationFrame(() => {
      if (isMobile()) { if (scrollTo === 'focus') el.scrollIntoView({ block: 'start' }); }
      else el.scrollIntoView({ block: el.classList.contains('ex') ? 'start' : 'nearest' });
    });
  }
}
/* Termini tecnici nel testo: la prima volta che una parola della scheda compare in una spiegazione diventa
   un pulsante; toccandolo si legge la definizione. Si riconoscono anche i plurali (classe/classi, pila/pile). */
function termRe(t) {
  const words = t.trim().split(/\s+/).map(w => {
    let x = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (w.length >= 4 && /[aeio]$/i.test(w)) x = x.slice(0, -1) + ({ o: '[oi]', a: '[aei]', e: '[ei]', i: 'i' })[w.slice(-1).toLowerCase()];
    return x;
  });
  return new RegExp('(^|[^\\p{L}\\p{N}_])(' + words.join('\\s+') + ')(?![\\p{L}\\p{N}_])', 'iu');
}
function markTerms(root, terms) {
  if (!terms || !terms.length) return;
  const list = terms.map(x => ({ x, re: termRe(x.t) })).sort((a, b) => b.x.t.length - a.x.t.length);
  const used = new Set();
  $$('article.ex, details.old .ex', root).forEach(art => {
    const walker = document.createTreeWalker(art, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('pre,code,h2,summary,button,a,.term,table thead') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      for (const { x, re } of list) {
        if (used.has(x.t)) continue;
        const m = node.nodeValue.match(re); if (!m) continue;
        used.add(x.t);
        const start = m.index + m[1].length, word = m[2];
        const after = node.splitText(start); after.nodeValue = after.nodeValue.slice(word.length);
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'term'; b.dataset.term = x.t; b.textContent = word;
        b.setAttribute('aria-label', `${word}: termine tecnico, tocca per la definizione`);
        after.parentNode.insertBefore(b, after);
        return;            // un termine per nodo di testo: i successivi si cercano nel resto
      }
    });
  });
}
function showTerm(btn) {
  const L = CUR.L; const x = lessonLex(L).find(t => t.t === btn.dataset.term); if (!x) return;
  let pop = $('#termPop');
  if (pop && pop._for === btn) { pop.remove(); btn.setAttribute('aria-expanded', 'false'); return; }
  if (pop) pop.remove();
  pop = document.createElement('div'); pop.id = 'termPop'; pop.className = 'term-pop'; pop.setAttribute('role', 'note'); pop._for = btn;
  pop.innerHTML = `<b>${esc(x.t)}</b>${x.en ? ` <span class="lex-en" lang="en">${esc(x.en)}</span>` : ''}<div>${x.d}</div>`;
  // sotto il paragrafo, per non spezzare la frase a metà
  const blk = btn.closest('table') || btn.closest('p,li,blockquote,dd') || btn;
  blk.after(pop); btn.setAttribute('aria-expanded', 'true');
}
/* Nei passi «▶ Prova nell'editor» è un pulsante vero: carica l'esempio della sezione a cui si riferisce la consegna,
   senza dover tornare su a cercarlo. */
const TRY_TXT = "<b>▶ Prova nell'editor</b>";
function stepText(it) { return it.from === undefined ? it.do : it.do.replace(TRY_TXT, () => `<button class="btn sm try-in" data-act="trystep">▶ Prova nell'editor</button>`); }
function stepSnip(it) {
  if (!it || it.from === undefined) return null;
  const d = document.createElement('div'); d.innerHTML = CUR.L.parts[it.pi].ex;
  return d.querySelectorAll('.snip')[it.from] || null;
}
function tryStep() {
  const s = stepSnip(curItem()); if (!s) return;
  trySnip(s);
  if (isMobile()) setPane('code');   // l'output dell'esempio è già nella lezione: adesso serve il codice da modificare
}
function trySnip(s) {
  setCode(s.querySelector('pre').textContent + '\n'); marks = {}; renderEditor();
  runProgram({ stdin: s.querySelector('button').dataset.in || '', args: '' });
}
function stepHTML(it, done) {
  if (it.type === 'lex') {
    return `<p class="lex-intro">🎓 Le parole tecniche che hai incontrato in questa lezione. Sono quelle che userai nelle verifiche, all'orale e per leggere i messaggi del compilatore.</p><dl class="lex">${it.terms.map(x => `<div><dt>${esc(x.t)}${x.en ? ` <span class="lex-en" lang="en">${esc(x.en)}</span>` : ''}</dt><dd>${x.d}</dd></div>`).join('')}</dl>`;
  }
  if (it.type === 'quiz') {
    const q = it.quiz;
    const from = it.review && LESSONS[it.from] ? `<p class="rev-from">🔁 Dalla lezione ${it.from + 1}, «${esc(LESSONS[it.from].t)}».</p>` : '';
    return `${from}<p>${q.q}</p>${q.code ? `<pre class="code">${esc(q.code)}</pre>` : ''}`;
  }
  return done ? it.do : stepText(it);
}
function curControls(it, i) {
  let h = '';
  if (it.type === 'lex') return `<div class="acts"><button class="btn sm pri" data-act="lexok">✓ Le conosco: ${CUR.L.sfida ? 'alla sfida' : 'avanti'}</button></div><div class="fb" id="fb" role="status"></div>`;
  if (it.type === 'quiz') {
    h += `<div class="opts" role="group" aria-label="Risposte">${it.quiz.opts.map((o, k) => `<button class="btn opt" data-act="ans" data-k="${k}">${o}</button>`).join('')}</div>`;
    h += `<div class="fb" id="fb" role="status"></div>`;
    return h;
  }
  if (it.type === 'sfida') {
    h += `<ul class="tests" id="tests" aria-label="Risultati dei test"></ul>`;
  }
  h += `<div id="hints">${(CUR.hintN ? it.hints.slice(0, CUR.hintN) : []).map(x => `<div class="hint">💡 ${x}</div>`).join('')}</div>`;
  h += `<div class="fb" id="fb" role="status"></div>`;
  h += `<div class="acts">`;
  if (isMobile() && it.type !== 'quiz') h += `<button class="btn sm pri" data-act="code">⌨️ Vai al codice</button>`;
  if (it.type === 'run') h += it.trace ? `<button class="btn sm run" data-act="trace">👣 Passo passo</button>` : `<button class="btn sm run" data-act="run">▶ Esegui</button>`;
  if (it.type === 'sfida') h += `<button class="btn sm pri" data-act="verify">✔ Verifica la soluzione</button>`;
  if (it.hints && it.hints.length) h += `<button class="btn sm" data-act="hint" ${CUR.hintN >= it.hints.length ? 'disabled' : ''}>💡 Suggerimento${it.hints.length > 1 ? ` (${Math.min(CUR.hintN, it.hints.length)}/${it.hints.length})` : ''}</button>`;
  if (it.sol !== undefined || it.type === 'run') h += `<button class="btn sm ghost" data-act="solve">${it.type === 'sfida' ? '👀 Mostra la soluzione' : '🪄 Fallo per me'}</button>`;
  h += `</div>`;
  return h;
}
function fb(kind, html) { const f = $('#fb'); if (!f) return; f.className = 'fb show ' + kind; f.innerHTML = html; renderMini(kind, html); }
/* Riassunto della consegna sopra l'editor, per il telefono: lì lezione, codice e output sono schede separate.
   CUR.unseen: il passo è stato completato da un'altra scheda e nella Lezione c'è qualcosa di nuovo da leggere prima di continuare. */
const mustRead = i => { const it = CUR.items[i], p = CUR.items[i - 1]; return !!it && (/^(ex|quiz|lex|sfida)$/.test(it.type) || !!p && p.type === 'ex' && p.pi === it.pi); };
const toRead = () => !!CUR.unseen && mustRead(CUR.i);
function renderMini(kind, html) {
  const m = $('#mini'); if (!m || !CUR.L) return;
  const it = curItem(), go = (t, a = 'lesson') => ` <button class="btn sm pri mini-go" data-act="${a}">${t} <span aria-hidden="true">→</span></button>`;
  if (!it) { m.innerHTML = '<b>🎉 Lezione completata!</b>'; return; }
  m.classList.toggle('next', toRead());
  if (toRead()) { m.innerHTML = `<div class="mini-fb ok">✅ ${CUR.okMsg || 'Passo completato!'}</div>${go('Continua la lezione')}`; return; }
  if (it.type === 'ex') { m.innerHTML = `<b>📖 C'è una spiegazione da leggere.</b>${go('Vai alla lezione')}`; return; }
  if (it.type === 'quiz' || it.type === 'lex') { m.innerHTML = `<b>${it.type === 'quiz' ? '❓ C\'è una domanda per te.' : '🎓 Ci sono le parole tecniche da leggere.'}</b>${go('Vai alla lezione')}`; return; }
  m.innerHTML = `<div class="mini-do">${it.type === 'sfida' ? '<button class="btn sm pri mini-go" data-act="verify">✔ Verifica</button><b>🏆 Sfida</b>' : '<b>Ora:</b>'} ${stepText(it)}</div>${kind ? `<div class="mini-fb ${kind}">${html}</div>` : ''}${kind === 'bad' || it.type === 'code' && kind !== 'ok' ? go('Vai al codice', 'code') : ''}`;
  m.scrollTop = kind && kind !== 'info' ? m.scrollHeight : 0;
}
$('#tBody').addEventListener('click', e => {
  const tb = e.target.closest('button.term'); if (tb) return showTerm(tb);
  const b = e.target.closest('[data-act]'); if (!b) { const p = $('#termPop'); if (p && !e.target.closest('#termPop')) p.remove(); return; }
  const a = b.dataset.act, it = curItem();
  if (a === 'go') return exDone();
  if (a === 'next') { if (CUR.next) CUR.next(); return; }
  if (a === 'lexok') { if (it && it.type === 'lex' && !CUR.lock) stepDone('Le ritrovi tutte nel 📘 Dizionario.'); return; }
  if (a === 'hint') return showHint();
  if (a === 'solve') return solveStep();
  if (a === 'run') return runProgram();
  if (a === 'trace') return traceStart();
  if (a === 'code') return setPane('code', true);
  if (a === 'verify') return verifySfida();
  if (a === 'ans') return answer(+b.dataset.k, b);
  if (a === 'restart') return openLesson(CUR.li, { restart: true });
  if (a === 'nextL') return gotoLesson(CUR.li + 1);
  if (a === 'cert') return showCert();
  if (a === 'try') return trySnip(b.closest('.snip'));
  if (a === 'trystep') return tryStep();
  if (a === 'nextC') return openNextCourse();
});
function exDone() {
  const it = curItem();
  const fromTutor = $('#tutor').contains(document.activeElement);
  if (it.code !== undefined && CUR.i > 0) { setCode(it.code, true); }
  advance(true, fromTutor);
}
/* Una spiegazione seguita da un esercizio della stessa sezione non chiede «Ho capito»: si vedono insieme,
   e si scorre all'inizio della spiegazione. Il clic resta solo per le spiegazioni senza esercizio. */
function skipEx() {
  const it = CUR.items[CUR.i], nx = CUR.items[CUR.i + 1];
  if (!it || it.type !== 'ex' || !nx || nx.type === 'ex' || nx.type === 'lex' || nx.pi !== it.pi) return false;
  if (it.code !== undefined && CUR.i > 0) setCode(it.code, true);
  CUR.i++;
  const s = lesState(); s.i = CUR.i; s.k = nx.key;
  return true;
}
function advance(silent, focus) {
  CUR.i++;
  skipEx();
  const s = lesState(); s.i = CUR.i; s.k = CUR.items[CUR.i] ? CUR.items[CUR.i].key : null;
  CUR.stepStart = Date.now(); CUR.hintN = 0;
  CUR.startCode = ta.value; s.sc = CUR.startCode; s.code = ta.value;
  CUR.unseen = isMobile() && $('#ws').dataset.pane !== 'lesson';
  save();
  if (CUR.i >= CUR.items.length) { renderTutor(true); return lessonDone(); }
  renderTutor(focus || isMobile() ? 'focus' : true);
  const it = curItem();
  if (focus) { const el = $('#it' + CUR.i); el && el.focus({ preventScroll: true }); }
  if (!silent) { }
  if (isRemote() && it.type === 'sfida') { if (it.code) { setCode(it.code, true); CUR.startCode = ta.value; s.sc = s.code = ta.value; } $('#stdin').value = it.tests[0] && it.tests[0].in.length ? it.tests[0].in.join('\n') : ''; }
  if (it.type !== 'ex') announce('Nuovo passo: ' + (it.type === 'lex' ? 'le parole della lezione. ' + it.terms.map(x => x.t).join(', ') : stripTags(it.type === 'quiz' ? it.quiz.q : it.do)));
  // controlla subito se il passo è già soddisfatto (es. codice già corretto)
  if (it.type === 'code') setTimeout(() => tutorCheck(false), 400);
}
/* Passa al punto successivo dopo «ms» millisecondi, o subito se lo studente tocca «Avanti». */
function later(it, go, ms) {
  clearTimeout(CUR.nextT); CUR.lock = true;
  CUR.next = () => { clearTimeout(CUR.nextT); CUR.next = null; CUR.lock = false; if (curItem() === it) go(); };
  CUR.nextT = setTimeout(CUR.next, ms);
}
// se dopo la risposta lo studente scorre per rileggere, si aspetta che sia lui a toccare «Avanti»
['wheel', 'touchmove', 'keydown'].forEach(e => $('#tutor').addEventListener(e, x => { if (CUR.next && curItem().type === 'quiz' && (!x.key || /^(Arrow|Page|Home|End)/.test(x.key))) clearTimeout(CUR.nextT); }, { passive: true }));
$('#mini').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'), a = b && b.dataset.act;
  if (a === 'next' && CUR.next) CUR.next();
  else if (a === 'trystep') tryStep();
  else if (a === 'lesson') setPane('lesson');
  else if (a === 'code') setPane('code', true);
  else if (a === 'verify') { setPane('lesson'); setTimeout(() => { verifySfida(); seeFb(); }, 80); }
});
function stripTags(h) { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; }
function stepDone(msg) {
  const it = curItem(); const i = CUR.i;
  const el = $('#it' + i);
  const base = it.type === 'sfida' ? 30 : 10;
  const bonus = CUR.hintN === 0 && !it._solved ? (it.type === 'sfida' ? 10 : 5) : 0;
  addXP(base + bonus, it.key || CUR.L.id + ':' + i, el);
  if (it.type === 'sfida') { P.stats.sfide++; if (P.stats.sfide >= 5) giveBadge('sfide'); }
  fb('ok', `✅ ${msg || it.ok || 'Perfetto!'}`);
  announce('Passo completato. ' + stripTags(msg || it.ok || 'Perfetto!'));
  if (el) el.classList.add('done');
  const delay = it.type === 'sfida' ? 1300 : 1100;
  later(it, () => advance(), delay);
  CUR.okMsg = msg || it.ok || 'Perfetto!';
  // se dopo c'è da leggere, il messaggio resta fermo sopra l'editor con il pulsante per continuare
  if (isMobile() && $('#ws').dataset.pane !== 'lesson' && CUR.items[i + 1] && !mustRead(i + 1)) toast('✅ ' + stripTags(CUR.okMsg));
}
function tutorCheck(idle) {
  const it = curItem(); if (!it || CUR.lock || toRead()) return;
  if (it.type !== 'code') return;
  let Q;
  try { Q = mkQ(ta.value); } catch (e) { return; }
  let ok = false;
  try { ok = !!it.check(Q); } catch (e) { ok = false; }
  if (ok) return stepDone();
  if (!idle) { const f = $('#fb'); if (f && f.classList.contains('bad')) { f.className = 'fb'; renderMini(); } return; }
  let msg = null;
  try { msg = it.bad ? it.bad(Q) : null; } catch (e) { msg = null; }
  if (msg) fb('bad', '🤔 ' + msg);
}
function onRunDone() { judgeRun(); seeFb(); }
function judgeRun() {
  const it = curItem(); if (!it || CUR.lock || toRead()) return;
  const Q = mkQ(ta.value);
  if (it.type === 'run' && (it.expectError || it.expectStop)) {
    let ok = false; try { ok = it.check ? !!it.check(Q) : true; } catch (e) { }
    const hit = it.expectError ? lastRun && lastRun.compileError : lastRun && (lastRun.stopped || lastRun.runError);
    if (hit && ok) stepDone();
    else if (it.expectError) fb('bad', lastRun && lastRun.ok ? 'Il programma è partito senza errori: per questo passo serve che il compilatore segnali l\'errore. Rileggi la consegna.' : 'Il compilatore ha segnalato un errore diverso da quello che cerchiamo. Rileggi la consegna.');
    else fb('bad', 'Il programma è terminato da solo: per questo passo deve girare all\'infinito. Rileggi la consegna.');
    return;
  }
  // l'esempio appena caricato e non ancora modificato: non è uno sbaglio, è il punto di partenza
  const start = it.type === 'run' && stepSnip(it);
  const untouched = () => start && norm(start.querySelector('pre').textContent) === norm(Q.code);
  const startMsg = () => fb('info', '👍 Questo è l\'esempio di partenza. Ora modificalo come chiede la consegna e premi ▶ Esegui.');
  if (it.type === 'run' && it.gui) {
    // programma grafico: online non può aprire finestre, quindi conta che javac lo accetti
    const lr = Q.last;
    if (!lr || lr.offline || lr.stopped) return;
    if (lr.compileError) { fb('bad', `Il compilatore ha trovato un errore alla <b>riga ${lr.compileError.line}</b>. Leggi il messaggio nella console, correggi e premi di nuovo ▶ Esegui.`); return; }
    if (it.has && untouched()) return startMsg();
    if (it.has && !flat(Q.code).includes(flat(it.has))) { fb('bad', `🤔 Il programma si compila, ma nel codice non trovo ancora <code>${esc(it.has)}</code>. Rileggi la consegna.`); return; }
    return stepDone();
  }
  if (it.type === 'run') {
    // prima il controllo del passo: alcuni chiedono proprio un programma che si ferma con un'eccezione
    let ok = false; try { ok = it.check ? !!it.check(Q) : !!(Q.last && Q.last.ok); } catch (e) { ok = false; }
    if (ok) return stepDone();
    if (untouched()) return startMsg();
    if (lastRun && !lastRun.ok) {
      if (lastRun.compileError) fb('bad', `Il compilatore ha trovato un errore alla <b>riga ${lastRun.compileError.line}</b>. Leggi il messaggio nella console, correggi e premi di nuovo ▶ Esegui.`);
      else fb('bad', 'Il programma si è interrotto con un errore: leggi il messaggio nella console.');
      return;
    }
    if (it.trace && lastRun && lastRun.ok && !lastRun.traced) fb('bad', '🤔 Per questo passo usa il pulsante <b>👣 Passo passo</b> e segui il programma riga per riga fino alla fine.');
    else { let m = null; try { m = it.bad ? it.bad(Q) : null; } catch (e) { } fb('bad', '🤔 ' + (m || 'Il programma è partito, ma il risultato non è ancora quello richiesto. Rileggi la consegna.')); }
    return;
  }
  if (it.type === 'code') {
    let ok = false; try { ok = !!it.check(Q); } catch (e) { }
    if (ok) return stepDone();
    if (lastRun && lastRun.compileError) fb('bad', `Errore alla <b>riga ${lastRun.compileError.line}</b>: ${esc(lastRun.compileError.msg)}. Il messaggio completo è nella console.`);
  }
}
function showHint() {
  const it = curItem(); if (!it.hints) return;
  if (CUR.hintN < it.hints.length) CUR.hintN++;
  lesState().hint = true; save();
  const box = $('#hints'); if (box) box.innerHTML = it.hints.slice(0, CUR.hintN).map(x => `<div class="hint">💡 ${x}</div>`).join('');
  const b = $('[data-act=hint]'); if (b) { b.disabled = CUR.hintN >= it.hints.length; b.textContent = `💡 Suggerimento${it.hints.length > 1 ? ` (${CUR.hintN}/${it.hints.length})` : ''}`; }
  announce('Suggerimento: ' + stripTags(it.hints[CUR.hintN - 1]));
}
function solveStep() {
  const it = curItem();
  const s = lesState(); s.solved = true; it._solved = true; save();
  if (it.type === 'quiz') return;
  let code = typeof it.sol === 'function' ? it.sol(ta.value) : it.sol;
  if (code !== undefined && code !== null) { setCode(code); marks = {}; renderEditor(); }
  if (it.type === 'run' && it.trace) { traceStart({ play: true, speed: 350, auto: it.inputs || [] }); return; }
  if (it.type === 'run') { runProgram(isRemote() ? { stdin: it.stdin || '', args: it.args || '' } : { auto: it.inputs || [] }); return; }
  if (it.type === 'sfida') { setTimeout(verifySfida, 100); return; }
  setTimeout(() => tutorCheck(false), 50);
}
function seeFb() { const f = $('#fb'); if (f && f.offsetParent && f.classList.contains('show')) f.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }
function answer(k, btn) {
  const it = curItem(); const q = it.quiz;
  if (k === q.a) {
    btn.classList.add('right');
    $$('.opt').forEach(b => b.disabled = true);
    const first = !it._wrong;
    const el = $('#it' + CUR.i);
    addXP(it.review ? (first ? 5 : 2) : (first ? 10 : 5), it.key || CUR.L.id + ':' + CUR.i, el);
    fb('ok', `✅ ${first ? 'Esatto!' : 'Ora sì!'} ${q.why || ''} <button type="button" class="btn sm pri next" data-act="next">Avanti <span aria-hidden="true">→</span></button>`);
    announce('Risposta corretta. ' + stripTags(q.why || ''));
    const go = $('[data-act=next]'); if (go) go.focus({ preventScroll: true });
    seeFb();
    later(it, () => advance(false, true), Math.max(2500, Math.min(9000, 1000 + stripTags(q.why || '').length * 55)));
  } else {
    it._wrong = true;
    btn.classList.add('wrong'); btn.disabled = true;
    const why = q.no && q.no[k] ? q.no[k] : 'Rileggi la spiegazione qui sopra e riprova.';
    fb('bad', `❌ Non è corretto. ${why}`); seeFb();
    announce('Risposta sbagliata. ' + stripTags(why));
  }
}
async function verifySfidaRemote(it) {
  if (CUR.verifying) return; CUR.verifying = true;
  const list = $('#tests'), code = ta.value, n = it.tests.length;
  const btn = $('[data-act=verify]'); if (btn) btn.disabled = true;
  if (list) list.innerHTML = '';
  fb('info', `⏳ Compilo con ${compilerName()} ed eseguo ${n === 1 ? 'il test' : n + ' test'}… <span id="fbS" aria-hidden="true"></span>`);
  const stop = ticker(s => { const x = $('#fbS'); if (x) x.textContent = `${s} s${slowMsg(s)}`; });
  try {
    const r = await JavaRemote.runTests(code, it.tests.map(t => t.in.length ? t.in.join('\n') + '\n' : ''), { lang: isKotlin() ? 'kotlin' : 'java' });
    if (curItem() !== it) return;
    if (r.offline) { fb('bad', esc(offlineMsg(r.reason)) + '. Il codice resta nell\'editor: riprova tra qualche secondo.'); return; }
    if (!r.built) {
      const e = r.compileError; marks = {}; r.errors.forEach(x => { if (x.line) marks[x.line] = 'err'; }); renderEditor();
      fb('bad', `Il programma non si compila: ${e.line ? `<b>riga ${e.line}</b> – ` : ''}${esc(e.msg)}${e.tip ? '<br>💡 ' + esc(e.tip) : ''}${e.en !== e.msg ? `<br><small>${compilerName()}: ${esc(e.en)}</small>` : ''}`);
      return;
    }
    let allOk = true;
    const h = it.tests.map((t, k) => {
      const x = r.results[k], pass = !!x && !x.timedOut && norm(x.out) === norm(t.out);
      if (!pass) allOk = false;
      const inTxt = t.in.length ? `con input <code>${esc(t.in.join(' ⏎ '))}</code>` : '';
      const exp = t.desc || `deve stampare <code>${esc(t.out.trim().slice(0, 300))}</code>`;
      const got = !x ? 'Prova non eseguita: il programma si è fermato in quella prima.' : (x.timedOut ? 'Tempo scaduto: forse un ciclo infinito o manca un input.' : x.tooMuch ? 'Il programma stampa senza fermarsi: controlla la condizione del ciclo.' : 'Il tuo programma stampa:\n' + (x.out.slice(0, 500) || '(niente)')) + (x.exception ? '\n✖ ' + x.exception.msg + (x.exception.line ? ' (riga ' + x.exception.line + ')' : '') : x.exit && !x.timedOut && !x.tooMuch ? '\n(terminato con codice ' + x.exit + ')' : '');
      return `<li class="${pass ? 'p' : 'f'}"><span class="r">${pass ? '✓' : '✗'}</span><span>Test ${k + 1} ${inTxt}: ${exp}${pass ? '' : `<pre>${esc(got)}</pre>`}</span></li>`;
    }).join('');
    if (list) list.innerHTML = h;
    if (allOk) stepDone(it.ok || 'Tutti i test superati con un vero compilatore: sfida vinta!');
    else { fb('bad', '🤔 Alcuni test non passano. Guarda i dettagli qui sopra, correggi e verifica di nuovo.'); announce('Alcuni test non sono superati.'); }
  } finally { stop(); CUR.verifying = false; seeFb(); const b2 = $('[data-act=verify]'); if (b2) b2.disabled = false; }
}
function verifySfida() {
  const it = curItem(); if (!it || it.type !== 'sfida') return;
  if (isRemote()) return verifySfidaRemote(it);
  const Q = mkQ(ta.value);
  const list = $('#tests');
  if (!Q.ok) {
    const e = Q.c.error;
    fb('bad', `Il programma non si compila: <b>riga ${e.line}</b> – ${esc(e.msg)}${e.tip ? '<br>💡 ' + esc(e.tip) : ''}`);
    marks = { [e.line]: 'err' }; renderEditor();
    if (list) list.innerHTML = '';
    return;
  }
  let allOk = true; let h = '';
  if (it.need) { const m = it.need(Q); if (m) { allOk = false; h += `<li class="f"><span class="r">✗</span><span>${m}</span></li>`; } }
  it.tests.forEach((t, k) => {
    const r = t.patch ? JAVA.runSync(t.patch(ta.value), t.in || []) : Q.run(t.in || []);
    const out = r.ok ? r.out : null;
    let pass = false;
    if (out !== null) pass = typeof t.out === 'function' ? !!t.out(out) : t.out instanceof RegExp ? t.out.test(out) : norm(out) === norm(t.out);
    if (!pass) allOk = false;
    const inTxt = t.in && t.in.length ? `con input <code>${esc(t.in.join(' ⏎ '))}</code>` : '';
    const exp = t.desc || (typeof t.out === 'string' ? `deve stampare <code>${esc(t.out.trim())}</code>` : '');
    h += `<li class="${pass ? 'p' : 'f'}"><span class="r">${pass ? '✓' : '✗'}</span><span>Test ${k + 1} ${inTxt}: ${exp}${!pass ? (r.ok ? `<pre>Il tuo programma stampa:\n${esc(out.slice(0, 400)) || '(niente)'}</pre>` : `<pre>${esc(r.runError ? 'Errore: ' + r.runError.msg : 'Errore')}</pre>`) : ''}</span></li>`;
  });
  if (list) list.innerHTML = h;
  if (allOk) stepDone(it.ok || 'Tutti i test superati: sfida vinta!');
  else { fb('bad', '🤔 Alcuni test non passano. Guarda i dettagli qui sopra, correggi e verifica di nuovo.'); seeFb(); announce('Alcuni test non sono superati.'); }
}
const norm = s => String(s).replace(/[ \t]+\n/g, '\n').replace(/\s+$/, '');
const flat = s => String(s).replace(/\s+/g, '').toLowerCase();   // confronto che ignora spazi e maiuscole

function lessonDone() {
  const L = CUR.L, s = lesState();
  const stars = s.solved ? 1 : s.hint ? 2 : 3;
  const prev = P.done[L.id];
  P.done[L.id] = { stars: Math.max(stars, prev ? prev.stars : 0), at: Date.now() };
  const gx = addXP(20 + stars * 5, L.id + ':done');
  if (stars === 3) giveBadge('solo');
  const mi = L.m;
  if (COURSE.id === 'c1' && LESSONS.filter(x => x.m === mi).every(x => P.done[x.id])) giveBadge('m' + mi);
  const all = LESSONS.every(x => P.done[x.id]);
  if (all) { giveBadge('c-' + COURSE.id); if (COURSE.id === 'c1') giveBadge('all'); if (CATALOG.every(c => courseStats(c).done === courseStats(c).n)) giveBadge('master'); }
  save(); confetti();
  $('#btnNextL').disabled = CUR.li === LESSONS.length - 1;
  const body = `<div class="stars" aria-label="${stars} stelle su 3">${[0, 1, 2].map(k => `<span class="${k < stars ? '' : 'off'}" aria-hidden="true">⭐</span>`).join('')}</div>
    <p class="done-xp">${gx ? '+' + gx + ' XP' : 'Lezione ripassata'}</p>
    <p style="text-align:center">${stars === 3 ? 'Senza nessun aiuto: complimenti!' : stars === 2 ? 'Hai usato qualche suggerimento: rifalla da solo per la terza stella.' : 'Hai usato «Fallo per me»: rifai la lezione per conquistare più stelle.'}</p>
    ${L.recap ? `<div class="recap"><h3>Cosa hai imparato</h3><ul>${L.recap.map(r => `<li>${r}</li>`).join('')}</ul></div>` : ''}`;
  const foot = [{ t: 'Rifai la lezione', f: () => openLesson(CUR.li, { restart: true }) }];
  if (CUR.li < LESSONS.length - 1) foot.push({ t: 'Lezione successiva →', pri: true, f: () => gotoLesson(CUR.li + 1) });
  else { foot.push({ t: 'Attestato 🎓', f: () => showCert() }); if (nextCourse()) foot.push({ t: 'Corso successivo →', pri: true, f: openNextCourse }); }
  openDlg(all && CUR.li === LESSONS.length - 1 ? `Hai completato il corso «${COURSE.title}»!` : 'Lezione completata!', body, foot);
}
function gotoLesson(li) { if (li < 0 || li >= LESSONS.length) return; if (!unlocked(li)) { toast('🔒 Completa prima la lezione precedente'); return; } openLesson(li); }
$('#btnPrevL').onclick = () => gotoLesson(CUR.li - 1);
$('#btnNextL').onclick = () => gotoLesson(CUR.li + 1);
$('#btnReset').onclick = () => {
  if (!CUR.L) return;
  setCode(CUR.startCode); marks = {}; renderEditor(); toast('↺ Codice ripristinato' + (isMobile() ? '' : ' (puoi annullare con Ctrl+Z)'));
};

/* ---------- viste ---------- */
function showWs() {
  $('#home').classList.add('hidden'); $('#ws').classList.remove('hidden'); $('#mtabs').classList.remove('hidden');
  document.body.classList.add('in-ws');
}
function showHome() {
  stopRun(); focusPause();
  $('#ws').classList.add('hidden'); $('#mtabs').classList.add('hidden'); $('#home').classList.remove('hidden');
  document.body.classList.remove('in-ws');
  document.title = 'Java Academy · Corso completo di Java da zero a esperto';
  $('.brand small').textContent = 'Da zero a esperto';
  try { history.replaceState(null, '', location.pathname); } catch (e) { }
  renderHome(); window.scrollTo(0, 0);
}

/* ---------- corsi ---------- */
const courseNo = (id = COURSE.id) => CATALOG.findIndex(c => c.id === id) + 1;
const catLessons = c => c.modules.flatMap(m => m.lessons);
function courseStats(c) { const ls = catLessons(c); return { n: ls.length, done: ls.filter(l => P.done[l.id]).length, min: ls.reduce((a, l) => a + (l.min || 20), 0) }; }
function catUnlocked(c, li) { const ls = catLessons(c); return P.set.unlock || li === 0 || !!P.done[ls[li].id] || !!P.done[ls[li - 1].id]; }
function nextCourse() { const i = CATALOG.findIndex(c => c.id === COURSE.id); return CATALOG[i + 1] || null; }
function openNextCourse() { const n = nextCourse(); if (n) openCourse(n.id); }
async function openCourse(id, li, opts = {}) {
  const cat = catOf(id); if (!cat) return;
  const slow = COURSES[id] ? 0 : setTimeout(() => toast('⏳ Carico il corso…'), 400);
  try { await loadCourse(id); }
  catch (e) { toast('⚠️ Non riesco a caricare il corso: controlla la connessione.'); return; }
  finally { clearTimeout(slow); }
  useCourse(id);
  if (li === undefined) {
    if (P.cur && P.cur.c === id) li = P.cur.li;
    else { li = LESSONS.findIndex(l => !P.done[l.id]); if (li < 0) li = 0; }
  }
  li = Math.max(0, Math.min(LESSONS.length - 1, li));
  if (!opts.link && !unlocked(li)) { li = LESSONS.findIndex(l => !P.done[l.id]); if (li < 0) li = 0; }
  openLesson(li, opts);
  return true;
}
function setPane(p, focus) {
  $('#ws').dataset.pane = p;
  $$('#mtabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.p === p ? 'true' : 'false'));
  if (p !== 'code') ta.blur();
  // con il touch non si apre subito la tastiera: prima si guarda il codice, poi si tocca il punto da modificare
  if (p === 'code') { if (edTop) { ta.scrollTop = ta.scrollLeft = 0; edTop = false; } renderEditor(); if (focus && !matchMedia('(pointer:coarse)').matches) setTimeout(() => ta.focus({ preventScroll: true }), 30); }
  if (p === 'lesson') {
    const q = CUR.items[CUR.i - 1], it = curItem();
    const el = CUR.unseen && q && it && q.type === 'ex' && q.pi === it.pi && $('#it' + (CUR.i - 1)) || $('#it' + CUR.i);
    if (CUR.unseen) { CUR.unseen = false; renderMini(); }
    if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 30);
  }
  window.scrollTo(0, 0);
}
$('#mtabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPane(b.dataset.p); });
$('#goHome').onclick = showHome;
$('#btnStart').onclick = () => { if (P.cur && P.cur.c) openCourse(P.cur.c, P.cur.li); else openCourse('c1'); };
function renderHome() {
  const tot = CATALOG.reduce((a, c) => { const s = courseStats(c); a.n += s.n; a.done += s.done; a.min += s.min; return a; }, { n: 0, done: 0, min: 0 });
  const cont = P.cur && P.cur.c ? catOf(P.cur.c) : null;
  $('#btnStart').innerHTML = cont ? `Continua: ${esc(cont.title)} <span aria-hidden="true">→</span>` : 'Inizia da zero <span aria-hidden="true">→</span>';
  $('#heroChip').textContent = `${CATALOG.length} corsi · ${tot.n} lezioni da 20 minuti · da zero a esperto`;
  $('#heroProg').innerHTML = tot.done ? `Hai completato <b>${tot.done} lezioni su ${tot.n}</b><div class="bar" aria-hidden="true"><i style="width:${Math.round(tot.done / tot.n * 100)}%"></i></div>`
    : `${tot.n} lezioni · circa ${Math.round(tot.min / 60)} ore di pratica · ogni lezione dura una sessione di attenzione (20 min)`;
  $('#plan').innerHTML = CATALOG.map((c, i) => {
    const s = courseStats(c), pct = Math.round(s.done / s.n * 100);
    const state = s.done === s.n ? ['ok', 'Completato ✓'] : s.done ? ['', `In corso · ${pct}%`] : ['', c.level || ''];
    return `<article class="card course ${cont && cont.id === c.id ? 'now' : ''}">
      <span class="chip ${state[0]}">${esc(state[1])}</span>
      <div class="n"><span aria-hidden="true">${c.icon}</span> Corso ${i + 1}</div><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>
      <div class="meta">${s.n} lezioni · circa ${Math.round(s.min / 60)} ore · ${c.engine === 'local' ? 'tutor passo-passo' : c.lang === 'kotlin' ? 'compilatore Kotlin reale' : 'JDK reale (javac)'}</div>
      <div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
      <details><summary>Programma (${c.modules.length} moduli)</summary><ol>${c.modules.map(m => `<li><b>${esc(m.t)}</b>: ${m.lessons.map(l => esc(l.t)).join(' · ')}</li>`).join('')}</ol></details>
      <button class="btn ${cont && cont.id === c.id ? 'pri' : ''}" data-course="${c.id}">${s.done === s.n ? 'Ripassa' : s.done ? 'Continua' : 'Inizia'} <span aria-hidden="true">→</span></button>
    </article>`;
  }).join('');
}
$('#plan').addEventListener('click', e => { const b = e.target.closest('[data-course]'); if (b) openCourse(b.dataset.course); });

/* ---------- dialoghi ---------- */
function showMap(cid) {
  if (typeof cid !== 'string') cid = COURSE && !$('#ws').classList.contains('hidden') ? COURSE.id : (P.cur && P.cur.c) || 'c1';
  const c = catOf(cid), ls = catLessons(c);
  const box = document.createElement('div');
  let gi = 0;
  box.innerHTML = `<div class="ctabs" role="tablist" aria-label="Corsi">${CATALOG.map((k, i) => { const s = courseStats(k); return `<button role="tab" aria-selected="${k.id === cid}" data-cid="${k.id}"><span aria-hidden="true">${k.icon}</span> ${i + 1}. ${esc(k.title)} <small>${s.done}/${s.n}</small></button>`; }).join('')}</div>`
    + c.modules.map((m, mi) => `<section class="map-mod"><h3><span aria-hidden="true">${m.icon}</span> Modulo ${mi + 1} · ${esc(m.t)}</h3><div class="map-l">${m.lessons.map(l => {
      const li = gi++; const d = P.done[l.id], u = catUnlocked(c, li);
      const st = d ? `<span aria-label="${d.stars} stelle su 3">${'★'.repeat(d.stars)}${'☆'.repeat(3 - d.stars)}</span>` : u ? (P.les[l.id] && P.les[l.id].i ? 'in corso' : `${l.min || 20}′`) : '🔒';
      return `<button data-li="${li}" ${u ? '' : 'disabled'} class="${COURSE && COURSE.id === cid && CUR.li === li && CUR.L ? 'cur' : ''}"><span class="ix">${li + 1}</span><span>${esc(l.t)}</span><span class="st">${st}</span></button>`;
    }).join('')}</div></section>`).join('')
    + `<p style="color:var(--muted);font-size:.9rem">Ogni lezione dura circa 20 minuti: una sessione di attenzione piena. Le lezioni di un corso si sbloccano una alla volta; la prima lezione di ogni corso è sempre aperta, così puoi partire dal livello che fa per te. Nelle impostazioni puoi sbloccare tutto.</p>`;
  box.addEventListener('click', e => {
    const t = e.target.closest('[data-cid]'); if (t) { showMap(t.dataset.cid); return; }
    const b = e.target.closest('[data-li]'); if (!b) return;
    closeDlg(); const li = +b.dataset.li;
    openCourse(cid, li, { restart: !!P.done[ls[li].id] && !(COURSE && COURSE.id === cid && CUR.li === li) });
  });
  openDlg('Mappa dei corsi', box);
}
$('#btnMap').onclick = showMap; $('#btnMap2').onclick = showMap;
function showBadges() {
  const l = level();
  const html = `<p>Hai <b>${P.xp} XP</b>: livello ${l.i + 1}, <b>${l.name}</b>${l.next ? ` (prossimo livello a ${l.next} XP)` : ''}.</p>
  <p style="color:var(--muted);font-size:.9rem">Programmi eseguiti: ${P.stats.runs} · Errori corretti: ${P.stats.fixes} · Sfide vinte: ${P.stats.sfide}</p>
  <div class="badges">${BADGES().map(b => `<div class="badge ${P.badges[b.id] ? '' : 'lock'}"><div class="bi" aria-hidden="true">${b.i}</div><b>${esc(b.t)}</b><small>${esc(b.d)}</small><span class="sr">${P.badges[b.id] ? 'ottenuto' : 'non ancora ottenuto'}</span></div>`).join('')}</div>`;
  const foot = [{ t: 'Attestato 🎓', f: showCert }, { t: 'Chiudi', pri: true }];
  openDlg('Traguardi', html, foot);
}
$('#btnBadges').onclick = showBadges;
function showSet() {
  const s = P.set;
  const box = document.createElement('div'); box.className = 'set';
  box.innerHTML = `
  <div class="row"><label for="sTheme"><span>Tema<small>Chiaro, scuro o come il dispositivo</small></span></label><select id="sTheme"><option value="auto">Automatico</option><option value="light">Chiaro</option><option value="dark">Scuro</option></select></div>
  <div class="row"><label for="sCon"><span>Alto contrasto<small>Colori più netti, utile con poca luce o problemi di vista</small></span></label><span class="sw"><input type="checkbox" id="sCon" role="switch"></span></div>
  <div class="row"><label for="sFs"><span>Dimensione del testo<small id="sFsV"></small></span></label><input type="range" id="sFs" min="0.85" max="1.5" step="0.05"></div>
  <div class="row"><label for="sRead"><span>Testo più leggibile<small>Più spazio tra lettere e righe (aiuta con la dislessia)</small></span></label><span class="sw"><input type="checkbox" id="sRead" role="switch"></span></div>
  <div class="row"><label for="sMot"><span>Riduci le animazioni<small>Niente coriandoli e movimenti</small></span></label><span class="sw"><input type="checkbox" id="sMot" role="switch"></span></div>
  <div class="row"><label for="sFoc"><span>Timer di attenzione (20 min)<small>Mostra il timer e propone una pausa di 5 minuti ogni 20</small></span></label><span class="sw"><input type="checkbox" id="sFoc" role="switch"></span></div>
  <div class="row"><label for="sUnl"><span>Sblocca tutte le lezioni<small>Per docenti: accesso libero a ogni lezione</small></span></label><span class="sw"><input type="checkbox" id="sUnl" role="switch"></span></div>
  <div class="row"><span>Azzera i progressi<small>Cancella XP, stelle e badge su questo dispositivo</small></span><button class="btn sm" id="sReset">Azzera</button></div>
  <p style="color:var(--muted);font-size:.88rem;margin:0">Tasti utili nell'editor: <kbd>Ctrl</kbd>+<kbd>Invio</kbd> esegue, <kbd>Tab</kbd> rientra, <kbd>Ctrl</kbd>+<kbd>/</kbd> commenta, <kbd>Esc</kbd> poi <kbd>Tab</kbd> esce dall'editor.</p>`;
  const q = id => $('#' + id, box);
  q('sTheme').value = s.theme; q('sCon').checked = s.contrast === 'high'; q('sFs').value = s.fs; q('sRead').checked = s.readable; q('sMot').checked = s.motion === 'reduce'; q('sUnl').checked = s.unlock; q('sFoc').checked = s.focus !== false;
  q('sFoc').onchange = e => { s.focus = e.target.checked; save(); renderFocus(); };
  const fsv = () => { q('sFsV').textContent = Math.round(s.fs * 100) + '%'; q('sFs').setAttribute('aria-valuetext', Math.round(s.fs * 100) + ' per cento'); }; fsv();
  q('sTheme').onchange = e => { s.theme = e.target.value; applySet(); save(); };
  q('sCon').onchange = e => { s.contrast = e.target.checked ? 'high' : 'normal'; applySet(); save(); };
  q('sFs').oninput = e => { s.fs = +e.target.value; fsv(); applySet(); save(); };
  q('sRead').onchange = e => { s.readable = e.target.checked; applySet(); save(); };
  q('sMot').onchange = e => { s.motion = e.target.checked ? 'reduce' : 'auto'; applySet(); save(); };
  q('sUnl').onchange = e => { s.unlock = e.target.checked; save(); if (CUR.L) $('#btnNextL').disabled = CUR.li === LESSONS.length - 1 || !unlocked(CUR.li + 1); };
  q('sReset').onclick = () => openDlg('Azzerare i progressi?', '<p>Verranno cancellati XP, stelle, badge e il codice salvato di tutte le lezioni. Non si può annullare.</p>', [{ t: 'Annulla' }, { t: 'Sì, azzera tutto', pri: true, f: () => { const set = P.set; P = JSON.parse(JSON.stringify(DEF)); P.set = set; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } renderXP(); showHome(); toast('Progressi azzerati'); } }]);
  openDlg('Impostazioni e accessibilità', box);
}
$('#btnSet').onclick = showSet;
const C1_SKILLS = ['scrivere, compilare ed eseguire programmi Java', 'usare variabili, tipi di dato e operatori', 'leggere dati dalla tastiera con lo Scanner e mostrare risultati formattati con printf', 'prendere decisioni con if, else e switch', 'ripetere istruzioni con while, do-while e for', 'leggere i messaggi del compilatore javac e correggere gli errori'];
function showCert(cid) {
  if (typeof cid !== 'string') cid = COURSE ? COURSE.id : 'c1';
  const c = catOf(cid), ls = catLessons(c), s = courseStats(c);
  if (s.done < s.n) {
    openDlg('Attestato', `<p>L'attestato del corso <b>${esc(c.title)}</b> si sblocca quando completi tutte le ${s.n} lezioni. Ne hai completate <b>${s.done}</b>.</p>
      <p>Attestati ottenuti: ${CATALOG.filter(k => courseStats(k).done === courseStats(k).n).map(k => `<button class="btn sm" data-cert="${k.id}">${k.icon} ${esc(k.title)}</button>`).join(' ') || 'ancora nessuno'}</p>`);
    $$('#dlgB [data-cert]').forEach(b => b.onclick = () => showCert(b.dataset.cert));
    return;
  }
  const box = document.createElement('div');
  const stars = ls.reduce((a, l) => a + P.done[l.id].stars, 0);
  const skills = cid === 'c1' ? C1_SKILLS : (c.skills || []);
  box.innerHTML = `<label for="cName" class="no-print" style="font-weight:600">Il tuo nome e cognome</label>
    <input id="cName" class="no-print" autofocus style="width:100%;min-height:44px;border-radius:10px;border:1px solid var(--line);padding:0 .7em;margin:.3em 0 14px;background:var(--panel2)" value="${esc(P.name)}">
    <div class="cert" id="certPrint"><div class="logo" aria-hidden="true">Java</div><div style="letter-spacing:.2em;font-size:.8rem;text-transform:uppercase;color:#555">Attestato di completamento</div>
    <h2>Java Academy · Corso ${courseNo(cid)}</h2><div>si certifica che</div><div class="who" id="cWho">${esc(P.name || '________')}</div>
    <div>ha completato il corso <b>${esc(c.title)}</b><br>(${s.n} lezioni, ${c.modules.length} moduli, circa ${Math.round(s.min / 60)} ore) con ${stars} stelle su ${s.n * 3}.</div>
    <ul>${skills.map(k => `<li>${esc(k)}</li>`).join('')}</ul>
    <div class="meta">${new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })} · Mind the lab</div></div>`;
  $('#cName', box).addEventListener('input', e => { P.name = e.target.value; $('#cWho', box).textContent = P.name || '________'; save(); });
  openDlg('Il tuo attestato', box, [{ t: 'Chiudi' }, { t: '🖨️ Stampa o salva PDF', pri: true, keep: true, f: () => { printMode(); window.print(); } }]);
}
// con l'attestato aperto si stampa solo quello
function printMode() { document.body.classList.toggle('print-cert', dlg.open && !!$('#certPrint')); }
addEventListener('beforeprint', printMode);

/* ---------- timer di attenzione: sessioni da 20 minuti ---------- */
const FOCUS = 20 * 60, BREAK = 5 * 60;
const FT = { on: false, sec: 0, brk: 0, t: 0, warned: false };
function focusTick() {
  if (document.hidden || (dlg.open && !FT.brk)) return;
  if (FT.brk > 0) { FT.brk--; if (!FT.brk) { toast('☕ Pausa finita: si riparte!'); announce('Pausa finita.'); FT.sec = 0; } }
  else if (FT.on) { FT.sec++; if (FT.sec >= FOCUS && !FT.warned && P.set.focus) { FT.warned = true; focusBreak(); } }
  renderFocus();
}
function renderFocus() {
  const b = $('#btnFocus'); if (!b) return;
  b.hidden = !P.set.focus;
  const mm = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if (FT.brk) { b.innerHTML = `<span aria-hidden="true">☕</span> ${mm(FT.brk)}`; b.className = 'btn ghost focus brk'; b.setAttribute('aria-label', `Pausa in corso, mancano ${mm(FT.brk)}`); return; }
  const left = Math.max(0, FOCUS - FT.sec);
  b.innerHTML = `<span aria-hidden="true">⏱</span> ${mm(left)}`;
  b.className = 'btn ghost focus' + (left === 0 ? ' due' : '');
  b.setAttribute('aria-label', `Sessione di studio: mancano ${mm(left)} alla pausa consigliata`);
}
function focusStart() { FT.on = true; if (!FT.t) FT.t = setInterval(focusTick, 1000); renderFocus(); }
function focusPause() { FT.on = false; }
function focusBreak() {
  openDlg('⏱ 20 minuti di concentrazione!', `<p>L'attenzione piena dura in media circa <b>20 minuti</b>: per questo ogni lezione ha questa durata. Ora il cervello ha bisogno di consolidare quello che hai imparato.</p>
    <p>Consiglio: <b>5 minuti di pausa</b> lontano dallo schermo (alzati, bevi un bicchiere d'acqua). Poi riparti più fresco.</p>`,
    [{ t: 'Continuo ancora un po\'', f: () => { FT.sec = FOCUS - 5 * 60; FT.warned = false; } }, { t: '☕ Faccio 5 minuti di pausa', pri: true, f: () => { FT.brk = BREAK; FT.warned = false; renderFocus(); } }]);
}
$('#btnFocus').onclick = () => {
  const left = Math.max(0, FOCUS - FT.sec);
  openDlg('Sessioni da 20 minuti', `<p>Ogni lezione dura circa <b>20 minuti</b>, la durata media di un ciclo di attenzione piena. Il timer conta il tempo che passi sulle lezioni (si ferma se cambi scheda) e allo scadere ti propone una pausa di 5 minuti.</p>
    <p>${FT.brk ? 'Sei in pausa.' : `Mancano <b>${Math.floor(left / 60)} min</b> alla prossima pausa.`}</p><p style="color:var(--muted);font-size:.9rem">Puoi nascondere il timer nelle impostazioni.</p>`,
    [{ t: 'Azzera il timer', f: () => { FT.sec = 0; FT.brk = 0; FT.warned = false; renderFocus(); } }, { t: 'OK', pri: true }]);
};


/* ---------- dizionario: i termini del corso spiegati in parole semplici ---------- */
async function showGloss() {
  if (!window.LEXICON) toast('⏳ Apro il dizionario…');
  try { await loadScript('js/dizionario.js'); } catch (e) { toast('⚠️ Non riesco a caricare il dizionario: controlla la connessione.'); return; }
  const box = document.createElement('div');
  box.innerHTML = `<label class="sr" for="gq">Cerca un termine</label><input id="gq" class="gq" type="search" placeholder="Cerca un termine (es. variabile, ciclo)…" autocomplete="off" autofocus>
    <dl class="gloss" id="gl"></dl><p class="gl-none" id="glNone" hidden>Nessun termine trovato. Prova con un'altra parola.</p>`;
  // voci scritte a mano + termini delle schede «Il linguaggio tecnico» di tutte le lezioni (con la lezione dove si imparano)
  const all = GLOSS.map(([t, d]) => ({ t, d: esc(d), src: '' }));
  const seen = new Set(all.map(x => x.t.toLowerCase()));
  (window.LEXICON || []).forEach(x => {
    const k = x.t.toLowerCase(); const cat = catOf(x.c);
    const src = cat ? `Corso ${CATALOG.indexOf(cat) + 1}, lezione ${x.l} «${esc(x.lt)}»` : '';
    if (seen.has(k)) { const o = all.find(y => y.t.toLowerCase() === k); if (o && !o.src) o.src = src; return; }
    seen.add(k); all.push({ t: x.t + (x.en ? ` (${x.en})` : ''), d: x.d, src });
  });
  all.sort((a, b) => a.t.localeCompare(b.t, 'it', { sensitivity: 'base' }));
  const fill = q => {
    const nq = q.trim().toLowerCase();
    const rows = all.filter(x => !nq || (x.t + ' ' + x.d.replace(/<[^>]+>/g, '')).toLowerCase().includes(nq));
    $('#gl', box).innerHTML = rows.map(x => `<div><dt>${esc(x.t)}</dt><dd>${x.d}${x.src ? `<span class="gl-src">📍 ${x.src}</span>` : ''}</dd></div>`).join('');
    $('#glNone', box).hidden = rows.length > 0;
  };
  fill('');
  $('#gq', box).addEventListener('input', e => fill(e.target.value));
  openDlg('Dizionario del programmatore', box);
}
$('#btnGloss').onclick = showGloss;

/* ---------- rete di sicurezza: un errore imprevisto non deve bloccare la lezione ---------- */
let errShown = 0;
function softError(e) {
  try { console.error(e); } catch (x) { }
  if (Date.now() - errShown < 8000) return; errShown = Date.now();
  try { CUR.lock = false; if (R) stopRun(); toast('⚠️ Qualcosa è andato storto, ma il tuo codice è salvo. Se il problema continua, ricarica la pagina.'); } catch (x) { }
}
addEventListener('error', e => { if (e && e.error) softError(e.error); });
addEventListener('unhandledrejection', e => softError(e.reason));

/* ---------- avvio ---------- */
applySet(); renderXP(); renderFocus();
document.addEventListener('keydown', e => {
  if (e.key === 'F10' && R && R.trace) { e.preventDefault(); traceGo('step'); return; }
  if (e.key === 'F9' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !$('#ws').classList.contains('hidden') && document.activeElement !== ta && !dlg.open)) { e.preventDefault(); runProgram(); }
});
let wasMobile = isMobile();
window.addEventListener('resize', () => { const m = isMobile(); if (m !== wasMobile) { wasMobile = m; CUR.unseen = false; if (CUR.L) renderTutor(false); } syncScroll(); });
const params = new URLSearchParams(location.search);
if (params.has('l') || params.has('c')) {
  // link diretto a una lezione, per esempio assegnata dal docente: si apre anche se le precedenti non sono state fatte.
  // La pagina iniziale non compare (classe «boot» messa da index.html)
  openCourse(catOf(params.get('c')) ? params.get('c') : 'c1', Math.max(0, (+params.get('l') || 1) - 1), { noFocus: true, link: true })
    .then(ok => { document.documentElement.classList.remove('boot'); if (!ok) showHome(); });
} else showHome();
// a pagina ferma si prepara il corso da continuare: il tocco su «Continua» lo trova già pronto
addEventListener('load', () => {
  const c = navigator.connection; if (c && c.saveData) return;
  const go = () => loadCourse(COURSE ? COURSE.id : P.cur && catOf(P.cur.c) ? P.cur.c : 'c1').catch(() => { });
  'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 4000 }) : setTimeout(go, 1200);
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && location.hostname !== 'localhost') addEventListener('load', () => {
  navigator.serviceWorker.register('sw.js').then(reg => {
    // nuova versione pubblicata: la si propone, senza ricaricare a sorpresa mentre lo studente scrive
    const offer = w => { if (!w || !navigator.serviceWorker.controller) return; showUpdate(() => { w.postMessage('skipWaiting'); }); };
    if (reg.waiting) offer(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') offer(w); }); });
    setInterval(() => reg.update().catch(() => { }), 30 * 60 * 1000);
  }).catch(() => { });
  // si ricarica solo quando si passa a una versione nuova: alla prima visita la pagina è già aggiornata
  let had = !!navigator.serviceWorker.controller, reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } if (reloaded) return; reloaded = true; save(); location.reload(); });
});
function showUpdate(go) {
  if ($('#upd')) return;
  const d = document.createElement('div'); d.id = 'upd'; d.className = 'upd'; d.setAttribute('role', 'status');
  d.innerHTML = '<span>✨ È pronta una versione aggiornata del corso.</span><button class="btn sm pri">Aggiorna</button><button class="btn sm ghost" aria-label="Più tardi">✕</button>';
  d.querySelector('.pri').onclick = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } go(); };
  d.querySelector('.ghost').onclick = () => d.remove();
  document.body.appendChild(d);
}
window.__APP = { P, CUR, COURSES, openLesson, openCourse, mkQ, solveStep, runProgram, verifySfida, curItem, answer, exDone, setPane, get lastRun() { return lastRun; } };
})();
