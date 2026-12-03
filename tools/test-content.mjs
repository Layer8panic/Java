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
    const p = execFile(cmd, args, { timeout: opts.timeout || 60000, maxBuffer: 8 << 20, cwd: opts.cwd, env: Object.assign({}, process.env, { LC_ALL: 'C.UTF-8' }) }, (err, stdout, stderr) =>
      res({ code: err ? (err.code ?? 1) : 0, killed: err && err.killed, stdout: String(stdout), stderr: cleanErr(stderr) }));
    if (p.stdin) p.stdin.on('error', () => {}); // il programma può terminare senza leggere l'input
    if (opts.stdin !== undefined) { p.stdin.write(opts.stdin); }
    p.stdin && p.stdin.end();
  });
}

// come js/remote.js: si toglie «public» dalle classi di primo livello, così il nome del file non conta
function prepare(code) {
  let depth = 0, out = '', i = 0; const n = code.length;
  while (i < n) {
    const ch = code[i];
    if (ch === '/' && code[i + 1] === '/') { const j = code.indexOf('\n', i); const e = j < 0 ? n : j; out += code.slice(i, e); i = e; continue; }
    if (ch === '/' && code[i + 1] === '*') { const j = code.indexOf('*/', i + 2); const e = j < 0 ? n : j + 2; out += code.slice(i, e); i = e; continue; }
    if (ch === '"' || ch === "'") {
      if (code.startsWith('"""', i)) { const j = code.indexOf('"""', i + 3); const e = j < 0 ? n : j + 3; out += code.slice(i, e); i = e; continue; }
      let j = i + 1; while (j < n && code[j] !== ch && code[j] !== '\n') j += code[j] === '\\' ? 2 : 1;
      out += code.slice(i, j + 1); i = j + 1; continue;
    }
    if (ch === '{') depth++;
    if (ch === '}') depth--;
    if (depth === 0 && /^public\s+(?:(?:final|abstract|sealed|non-sealed|strictfp)\s+)*(?:class|interface|enum|record)\b/.test(code.slice(i, i + 80)) && (i === 0 || !/[\w$]/.test(code[i - 1]))) { out += '      '; i += 6; continue; }
    out += ch; i++;
  }
  return out;
}
function mainClass(code) {
  const re = /\b(?:class|record|enum|interface)\s+(\w+)/g; let m; const names = [];
  while ((m = re.exec(code))) names.push({ name: m[1], at: m.index });
  const mainAt = code.search(/\bstatic\s+void\s+main\s*\(/);
  let best = null; for (const x of names) if (x.at < mainAt) best = x.name;
  return best || (names[0] && names[0].name) || 'Main';
}

const builds = new Map();
async function build(code) {
  const h = crypto.createHash('sha1').update(code).digest('hex').slice(0, 16);
  if (builds.has(h)) return builds.get(h);
  const pr = (async () => {
    const dir = path.join(CACHE, h);
    const cls = mainClass(code);
    if (fs.existsSync(path.join(dir, 'ok'))) return { ok: true, dir, cls };
    fs.mkdirSync(dir, { recursive: true });
    const src = path.join(dir, 'Prog.java');
    fs.writeFileSync(src, prepare(code));
    const r = await run(JAVAC, ['-Xlint:all', '-Xlint:-serial', '-encoding', 'UTF-8', '-d', dir, src], { timeout: 120000 });
    if (r.code !== 0) return { ok: false, err: r.stderr.split('\n').slice(0, 14).join('\n') };
    fs.writeFileSync(path.join(dir, 'ok'), '');
    return { ok: true, dir, cls, warn: r.stderr.trim() };
  })();
  builds.set(h, pr); return pr;
}
const exec = (b, stdin) => run(JAVA, ['-Xss8m', '-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-cp', b.dir, b.cls], { stdin, timeout: 30000, cwd: RUNDIR });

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
  for (const C of courses) {
    for (const L of C.lessons) {
      L.examples.forEach((ex, k) => {
        tasks.push(async () => {
          const b = await build(ex.code);
          if (!b.ok) return `✖ ${L.file} esempio ${k + 1} non compila:\n${b.err}`;
          if (ex.noverify || ex.out === undefined) return null;
          const r = await exec(b, ex.stdin || '');
          if (norm(r.stdout) !== norm(ex.out)) return `✖ ${L.file} esempio ${k + 1}: output diverso\n--- atteso\n${ex.out}\n--- ottenuto\n${r.stdout}${r.stderr}`;
          return null;
        });
      });
      (L.runs || []).forEach((rn, k) => {
        tasks.push(async () => {
          const b = await build(rn.code);
          if (!b.ok) return `✖ ${L.file} soluzione del passo «esegui» ${k + 1} non compila:\n${b.err}`;
          const r = await exec(b, '');
          if (rn.expect !== undefined && !norm(r.stdout).includes(norm(rn.expect))) return `✖ ${L.file} passo «esegui» ${k + 1}: l'output non contiene «${rn.expect}»\n${r.stdout}${r.stderr}`;
          return null;
        });
      });
      tasks.push(async () => {
        const s = L.sfida;
        const b = await build(s.sol);
        if (!b.ok) return `✖ ${L.file} soluzione della sfida non compila:\n${b.err}`;
        const errs = [];
        for (const [k, t] of s.tests.entries()) {
          const r = await exec(b, t.in.length ? t.in.join('\n') + '\n' : '');
          if (norm(r.stdout) !== norm(t.out)) errs.push(`✖ ${L.file} sfida test ${k + 1}\n--- atteso\n${t.out}\n--- ottenuto\n${r.stdout}${r.stderr}`);
        }
        // il codice di partenza può volutamente non compilare (es. «scrivi la classe»): non viene verificato
        return errs.join('\n') || null;
      });
    }
  }
  const t0 = Date.now();
  const res = await pool(tasks, Math.max(2, os.cpus().length - 1));
  const bad = res.filter(Boolean);
  bad.forEach(b => console.log(b));
  fail += bad.length;
  console.log(`${bad.length ? '✖' : '✓'} JDK (javac + java): ${tasks.length - bad.length}/${tasks.length} controlli in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  process.exit(fail ? 1 : 0);
}
main();
