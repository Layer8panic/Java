#!/usr/bin/env node
// Verifica TUTTO il codice del corso con un vero JDK.
//  - Corso 1: le soluzioni delle sfide passano dall'interprete didattico (js/interpreter.js)
//    e, per controllo incrociato, anche da javac + java: i due output devono coincidere.
//  - Corsi 2+: ogni esempio «java run» con blocco «output» e ogni soluzione di sfida
//    vengono compilati con javac (-Xlint:all) ed eseguiti con gli input dei test.
//
//   node tools/test-content.mjs            → tutto
//   node tools/test-content.mjs c4         → solo un corso
//   JAVA_HOME=/percorso/jdk node tools/test-content.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { loadCourses } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin') : '';
const JAVAC = BIN ? path.join(BIN, 'javac') : 'javac';
const JAVA = BIN ? path.join(BIN, 'java') : 'java';
const only = process.argv.slice(2).filter(a => !a.startsWith('-'));
const CACHE = path.join(ROOT, '.cache', 'bin');
fs.mkdirSync(CACHE, { recursive: true });
const RUNDIR = path.join(ROOT, '.cache', 'run');  // i programmi che scrivono file lavorano qui
fs.mkdirSync(RUNDIR, { recursive: true });
const norm = s => String(s).replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\s+$/, '');
// le opzioni della JVM impostate nell'ambiente stampano righe «Picked up …» su stderr: le togliamo
const cleanErr = s => String(s).split('\n').filter(l => !/^Picked up /.test(l)).join('\n');

function run(cmd, args, opts = {}) {
  return new Promise(res => {
    const p = execFile(cmd, args, { timeout: opts.timeout || 60000, maxBuffer: 8 << 20, cwd: opts.cwd, env: Object.assign({}, process.env, { LC_ALL: opts.locale || 'C.UTF-8' }) }, (err, stdout, stderr) =>
      res({ code: err ? (err.code ?? 1) : 0, killed: err && err.killed, stdout: String(stdout), stderr: cleanErr(stderr) }));
    if (p.stdin) p.stdin.on('error', () => {}); // il programma può terminare senza leggere l'input
    if (opts.stdin !== undefined) { p.stdin.write(opts.stdin); }
    p.stdin && p.stdin.end();
  });
}

// la stessa trasformazione dell'app (js/remote.js): via «public» dalle classi di primo livello e main avvolto
// in un main che passa gli argomenti. Così i test verificano anche questa trasformazione.
const RCTX = { localStorage: { getItem: () => null, setItem() {} } }; vm.createContext(RCTX);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/remote.js'), 'utf8') + ';this.JavaRemote=JavaRemote;', RCTX);
const R = RCTX.JavaRemote;
// Kotlin (Corso 8): il compilatore incluso in Gradle (KOTLIN_LIB = cartella con kotlin-compiler e kotlin-stdlib).
// Ogni programma sta in un package suo, con gli stessi due file che l'app manda al Kotlin Playground: così basta
// avviare kotlinc una volta sola per tutto il corso.
const KLIB = process.env.KOTLIN_LIB || '/opt/gradle-8.14.3/lib';
const KSTD = () => { const f = fs.existsSync(KLIB) && fs.readdirSync(KLIB).find(x => /^kotlin-stdlib(-\d[\d.]*)?\.jar$/.test(x)); return f ? path.join(KLIB, f) : null; };
const ktProgs = [];
// prenota un programma Kotlin con i suoi input; restituisce il numero del package
function ktAdd(code, inputs) {
  const m = R.ktMain(code); if (!m) throw new Error('programma Kotlin senza main');
  ktProgs.push(R.ktFiles(code, m, inputs, [])); return ktProgs.length - 1;
}
let ktReady = null;
function ktBuildAll() {
  return ktReady = ktReady || (async () => {
    const std = KSTD(); if (!std) return { err: 'kotlin-stdlib non trovata: imposta KOTLIN_LIB' };
    const h = crypto.createHash('sha1').update(JSON.stringify(ktProgs)).digest('hex').slice(0, 16), dir = path.join(CACHE, 'kt-' + h), src = path.join(dir, 'src'), out = path.join(dir, 'out');
    const cp = out + path.delimiter + std;
    if (fs.existsSync(path.join(dir, 'ok'))) return { cp };
    ktProgs.forEach((files, k) => { const d = path.join(src, 'p' + k); fs.mkdirSync(d, { recursive: true }); files.forEach(f => fs.writeFileSync(path.join(d, f.name), `package p${k}; ` + f.text)); });
    const r = await run(JAVA, ['-Xss8m', '-cp', path.join(KLIB, '*'), 'org.jetbrains.kotlin.cli.jvm.K2JVMCompiler', src, '-d', out, '-no-stdlib', '-no-reflect', '-classpath', std, '-nowarn'], { timeout: 400000 });
    if (r.code !== 0) return { err: (r.stdout + r.stderr).split('\n').filter(l => /error:/.test(l)).slice(0, 20).join('\n') || r.stderr.slice(0, 2000) };
    fs.writeFileSync(path.join(dir, 'ok'), '');
    return { cp };
  })();
}
async function ktRun(k, n) {
  const b = await ktBuildAll();
  if (b.err) { const mine = b.err.split('\n').filter(l => l.includes(`/p${k}/`)); return { ok: false, err: mine.join('\n') || (b.err.includes('/p') ? 'non compilato: c\'è un errore in un altro programma Kotlin' : b.err) }; }
  const x = await exec({ cp: b.cp, cls: `p${k}.AvvioKt` }, '');
  return Object.assign({ ok: true }, R.batchRuns({ out: x.stdout, err: x.stderr, exit: x.code, timedOut: !!x.killed }, n));
}
const builds = new Map();
// inputs: se c'è, il sorgente è quello che prova tutti gli input in un colpo solo (null se il programma non lo permette)
async function build(code, inputs, args = []) {
  const cls = (R.mainClassAt(R.prepare(code)) || { name: 'Main' }).name;
  const source = inputs ? R.javaBatch(R.prepare(code), inputs) : R.wrapMain(R.prepare(code), args);
  if (!source) return null;
  const h = crypto.createHash('sha1').update(source).digest('hex').slice(0, 16);
  if (builds.has(h)) return builds.get(h);
  const pr = (async () => {
    const dir = path.join(CACHE, h);
    if (fs.existsSync(path.join(dir, 'ok'))) return { ok: true, dir, cls };
    fs.mkdirSync(dir, { recursive: true });
    const src = path.join(dir, 'Prog.java');
    fs.writeFileSync(src, source);
    const r = await run(JAVAC, ['-Xlint:all', '-Xlint:-serial', '-encoding', 'UTF-8', '-proc:none', '-J-XX:TieredStopAtLevel=1', '-J-XX:+UseSerialGC', '-d', dir, src], { timeout: 120000 });
    if (r.code !== 0) return { ok: false, err: r.stderr.split('\n').slice(0, 14).join('\n') };
    fs.writeFileSync(path.join(dir, 'ok'), '');
    return { ok: true, dir, cls, warn: r.stderr.trim() };
  })();
  builds.set(h, pr); return pr;
}
// ogni esecuzione ha una cartella vuota tutta sua, come online: i file scritti non si pestano i piedi
const exec = async (b, stdin) => {
  const cwd = fs.mkdtempSync(path.join(RUNDIR, 'r'));
  // come su Compiler Explorer: stack di 136 KB e sistema in ASCII (LC_ALL=C). Quello che non funziona online fallisce anche qui
  try { return await run(JAVA, [`-Xss${b.cp ? '1m' : process.env.TEST_XSS || '136k'}`, ...(b.cp ? ['-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8'] : []), '-cp', b.cp || b.dir, b.cls], { stdin, timeout: 30000, cwd, locale: 'C' }); }
  finally { fs.rmSync(cwd, { recursive: true, force: true }); }
};

async function pool(tasks, n) {
  const res = []; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < tasks.length) { const k = i++; res[k] = await tasks[k](); } }));
  return res;
}

function course1Tasks() {
  // js/ è caricato dal browser come script classici: qui li eseguiamo in un contesto vm
  const ctx = { performance }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/interpreter.js'), 'utf8') + ';this.JAVA=JAVA;', ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/content/c1.js'), 'utf8') + ';this.LESSONS=LESSONS;', ctx);
  const J = ctx.JAVA;
  const tasks = [];
  let fail = 0, n = 0;
  for (const L of ctx.LESSONS) {
    if (!L.sfida) continue;
    const c = J.compile(L.sfida.sol);
    if (!c.ok) { fail++; console.log(`✖ c1 ${L.id} soluzione non compila: ${c.error.msg}`); continue; }
    L.sfida.tests.forEach((t, k) => {
      n++;
      const code = t.patch ? t.patch(L.sfida.sol) : L.sfida.sol;
      const r = J.runSync(code, t.in || []);
      const ok = r.ok && (typeof t.out === 'function' ? t.out(r.out) : t.out instanceof RegExp ? t.out.test(r.out) : norm(r.out) === norm(t.out));
      if (!ok) { fail++; console.log(`✖ c1 ${L.id} test ${k + 1} (interprete): ${JSON.stringify(r.ok ? r.out : r.runError)}`); return; }
      // controllo incrociato: lo stesso programma con il JDK vero deve stampare la stessa cosa
      tasks.push(async () => {
        const b = await build(code);
        if (!b.ok) return `✖ c1 ${L.id} test ${k + 1}: l'interprete accetta il programma ma javac no:\n${b.err}`;
        const x = await exec(b, (t.in || []).length ? t.in.join('\n') + '\n' : '');
        if (norm(x.stdout) !== norm(r.out)) return `✖ c1 ${L.id} test ${k + 1}: interprete e JDK stampano cose diverse\n--- interprete\n${r.out}\n--- java\n${x.stdout}${x.stderr}`;
        return null;
      });
    });
  }
  // anche le soluzioni dei passi guidati: se l'interprete le esegue, il JDK deve dare lo stesso output
  const seen = new Set();
  for (const L of ctx.LESSONS) for (const p of L.parts) for (const st of (p.steps || [])) {
    if (typeof st.sol !== 'string' || seen.has(st.sol)) continue;
    seen.add(st.sol);
    const inputs = st.inputs || ['7', '3', '5', '2', '9', '0'];
    const r = J.runSync(st.sol, inputs.slice());
    if (!r.ok) continue;
    tasks.push(async () => {
      const b = await build(st.sol);
      if (!b.ok) return `✖ c1 ${L.id} «${p.t}»: l'interprete accetta la soluzione di un passo ma javac no:\n${b.err}`;
      const x = await exec(b, inputs.join('\n') + '\n');
      if (norm(x.stdout) !== norm(r.out)) return `✖ c1 ${L.id} «${p.t}»: interprete e JDK stampano cose diverse\n--- interprete\n${r.out}\n--- java\n${x.stdout}${x.stderr}`;
      return null;
    });
  }
  console.log(`${fail ? '✖' : '✓'} Corso 1 (interprete): ${n - fail}/${n} test`);
  return { fail, tasks };
}

async function main() {
  let fail = 0;
  const tasks = [];
  if (!only.length || only.includes('c1')) { const r = course1Tasks(); fail += r.fail; tasks.push(...r.tasks); }
  const courses = loadCourses().filter(C => !only.length || only.includes(C.id));
  // argomenti divisi come nell'app: spazi come separatori, virgolette per tenere insieme più parole
  const splitArgs = s => [...String(s || '').matchAll(/"([^"]*)"|(\S+)/g)].map(m => m[1] ?? m[2]);
  const EOL = s => s ? s.replace(/\n?$/, '\n') : '';
  for (const C of courses) {
    const kt = C.lang === 'kotlin';
    // esegue un programma con uno o più input e restituisce { ok, err } oppure { ok, runs }
    const prova = (code, inputs, batch, args) => {
      if (kt) {
        // come nell'app: se il programma ha variabili di primo livello ogni input parte da zero
        if (inputs.length > 1 && R.ktHasState(code)) { const ks = inputs.map(i => ktAdd(code, [i])); return async () => { const rs = await Promise.all(ks.map(k => ktRun(k, 1))); return rs.find(r => !r.ok) || { ok: true, runs: rs.map(r => r.runs[0]) }; }; }
        const k = ktAdd(code, inputs); return () => ktRun(k, inputs.length);
      }
      return async () => {
        const all = batch && await build(code, inputs);
        if (all) { if (!all.ok) return all; const x = await exec(all, ''); return Object.assign({ ok: true }, R.batchRuns({ out: x.stdout, err: x.stderr, exit: x.code, timedOut: !!x.killed }, inputs.length)); }
        const b = await build(code, null, args); if (!b.ok) return b;
        const runs = []; for (const i of inputs) { const x = await exec(b, i); runs.push({ out: x.stdout, err: R.cleanTrace(x.stderr), exit: x.code, timedOut: !!x.killed }); }
        return { ok: true, runs };
      };
    };
    for (const L of C.lessons) {
      L.examples.forEach((ex, k) => {
        const go = prova(ex.code, [ex.stdin || '']), solo = kt || ex.noverify || ex.out === undefined ? null : go;
        tasks.push(async () => {
          if (!solo && !kt) { const b = await build(ex.code); return b.ok ? null : `✖ ${L.file} esempio ${k + 1} non compila:\n${b.err}`; }
          const r = await go();
          if (!r.ok) return `✖ ${L.file} esempio ${k + 1} non compila:\n${r.err}`;
          if (ex.noverify || ex.out === undefined) return null;
          const x = r.runs[0];
          if (!x || norm(x.out) !== norm(ex.out)) return `✖ ${L.file} esempio ${k + 1}: output diverso\n--- atteso\n${ex.out}\n--- ottenuto\n${x ? x.out + x.err : '(niente)'}`;
          // l'app mostra subito l'output già verificato di un esempio non modificato: vale solo se il programma finisce bene
          if (!ex.fails && (x.exit !== 0 || norm(x.err))) return `✖ ${L.file} esempio ${k + 1}: termina con un errore, aggiungi «errore» dopo «run»\n${x.err}`;
          if (ex.fails && x.exit === 0 && !norm(x.err)) return `✖ ${L.file} esempio ${k + 1}: è segnato «errore» ma finisce bene`;
          return null;
        });
      });
      (L.runs || []).forEach((rn, k) => {
        const go = rn.gui ? null : prova(rn.code, [EOL(rn.stdin)], false, splitArgs(rn.args));
        tasks.push(async () => {
          if (rn.gui) { const b = await build(rn.code); return !b.ok ? `✖ ${L.file} soluzione del passo «esegui» ${k + 1} non compila:\n${b.err}` : rn.has && !rn.code.includes(rn.has) ? `✖ ${L.file} passo «esegui» ${k + 1}: la soluzione non contiene «${rn.has}»` : null; }
          const r = await go();
          if (!r.ok) return `✖ ${L.file} soluzione del passo «esegui» ${k + 1} non compila:\n${r.err}`;
          const x = r.runs[0];
          if (rn.expect !== undefined && !(x && norm(x.out).includes(norm(rn.expect)))) return `✖ ${L.file} passo «esegui» ${k + 1}: l'output non contiene «${rn.expect}»\n${x ? x.out + x.err : ''}`;
          return null;
        });
      });
      const s = L.sfida, go = prova(s.sol, s.tests.map(t => t.in.length ? t.in.join('\n') + '\n' : ''), true);
      tasks.push(async () => {
        // tutte le prove in un colpo solo, come fa l'app quando si preme «Verifica la soluzione»
        const r = await go();
        if (!r.ok) return `✖ ${L.file} soluzione della sfida non compila:\n${r.err}`;
        // il codice di partenza può volutamente non compilare (es. «scrivi la classe»): non viene verificato
        return s.tests.map((t, k) => { const x = r.runs[k]; return x && norm(x.out) === norm(t.out) ? '' : `✖ ${L.file} sfida test ${k + 1}\n--- atteso\n${t.out}\n--- ottenuto\n${x ? x.out + x.err : '(prova non eseguita)'}`; }).filter(Boolean).join('\n') || null;
      });
    }
  }
  const t0 = Date.now();
  const res = await pool(tasks, Math.max(2, os.cpus().length - 1));
  const bad = res.filter(Boolean);
  bad.forEach(b => console.log(b));
  fail += bad.length;
  console.log(`${bad.length ? '✖' : '✓'} JDK (javac + java${courses.some(C => C.lang === 'kotlin') ? ', kotlinc' : ''}): ${tasks.length - bad.length}/${tasks.length} controlli in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  // controllo del lessico: ogni scheda ha termini e spiegazioni non vuote, nessun termine ripetuto nella stessa lezione
  for (const C of courses) for (const L of C.lessons) {
    const seen = new Set();
    for (const x of (L.lex || [])) { const k = x.t.toLowerCase(); if (seen.has(k)) { console.log(`✖ ${L.file}: termine «${x.t}» ripetuto nel lessico`); fail++; } seen.add(k); if (x.d.length < 15) { console.log(`✖ ${L.file}: spiegazione troppo corta per «${x.t}»`); fail++; } }
  }
  process.exit(fail ? 1 : 0);
}
main();
