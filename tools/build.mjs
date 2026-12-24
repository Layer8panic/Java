#!/usr/bin/env node
// Compila i corsi in content/ (Markdown) nei moduli JavaScript caricati dall'app.
//   node tools/build.mjs          → genera js/catalog.js e js/content/cN.js, aggiorna la versione del service worker
//   node tools/build.mjs --check  → controlla soltanto (nessun file scritto)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseLesson } from './lib/parse-lesson.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const rel = p => path.relative(ROOT, p).replace(/\\/g, '/');

export function loadCourses() {
  const dir = path.join(ROOT, 'content');
  const courses = [];
  for (const d of fs.readdirSync(dir).sort()) {
    const cj = path.join(dir, d, 'course.json');
    if (!fs.existsSync(cj)) continue;
    const C = JSON.parse(fs.readFileSync(cj, 'utf8'));
    C.dir = d; C.lessons = []; C.engine = C.engine || 'remote';
    C.modules.forEach((m, mi) => {
      m.files.forEach(f => {
        const file = path.join(dir, d, f);
        if (!fs.existsSync(file)) { if (process.env.DRAFT) { console.warn(`  (manca ${rel(file)})`); return; } throw new Error(`manca il file ${rel(file)}`); }
        const L = parseLesson(fs.readFileSync(file, 'utf8'), rel(file));
        // id stabile: le lezioni senza «id:» sono numerate in ordine; quelle aggiunte dopo hanno un id proprio,
        // così i progressi salvati degli studenti non si spostano
        const autoId = !L.id;
        L.id = L.id || `${C.id}-${String(C.lessons.filter(x => x.autoId).length + 1).padStart(2, '0')}`;
        if (!L.id.startsWith(C.id + '-') || C.lessons.some(x => x.id === L.id)) throw new Error(`${rel(file)}: id «${L.id}» non valido o ripetuto`);
        L.autoId = autoId;
        L.m = mi; L.file = rel(file);
        C.lessons.push(L);
      });
    });
    courses.push(C);
  }
  return courses;
}

function course1() {
  // Il Corso 1 è scritto a mano in JS (passi guidati con controlli del tutor locale).
  const src = fs.readFileSync(path.join(ROOT, 'js/content/c1.js'), 'utf8');
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(src + '\n;this.MODULES = MODULES; this.LESSONS = LESSONS;', ctx);
  return { id: 'c1', title: 'Fondamenti', icon: '🚀', level: 'Principiante assoluto', engine: 'local', file: 'js/content/c1.js', lessons: ctx.LESSONS,
    desc: 'Dal primo programma ai cicli: le basi per pensare come un programmatore. Nessuna conoscenza richiesta.',
    modules: ctx.MODULES.map((m, mi) => ({ t: m.t, icon: m.icon, badge: m.badge, lessons: ctx.LESSONS.filter(l => l.m === mi).map(l => ({ id: l.id, t: l.t, min: 20 })) })) };
}

function main() {
  const courses = loadCourses();
  const ids = new Set();
  const c1 = course1();
  const c1Lessons = c1.lessons; delete c1.lessons;
  const catalog = [c1];
  catalog[0].modules.forEach(m => m.lessons.forEach(l => ids.add(l.id)));
  // dizionario: i termini delle schede «Il linguaggio tecnico» di tutte le lezioni, con il corso e la lezione di origine
  const lexicon = [];
  const addLex = (cid, li, L, terms) => (terms || []).forEach(x => lexicon.push({ t: x.t, en: x.en || '', d: x.d, c: cid, l: li + 1, lt: L.t }));
  c1Lessons.forEach((L, li) => { if (!(L.lessico && L.lessico.length)) throw new Error(`js/content/c1.js ${L.id}: manca il lessico (il linguaggio tecnico)`); addLex('c1', li, L, L.lessico); });
  for (const C of courses) C.lessons.forEach((L, li) => addLex(C.id, li, L, L.lex));
  for (const C of courses) {
    for (const L of C.lessons) { if (ids.has(L.id)) throw new Error(`id duplicato: ${L.id} (${L.file})`); ids.add(L.id); }
    const lessons = C.lessons.map(L => {
      const o = { id: L.id, m: L.m, t: L.t, goal: L.goal, min: L.min, parts: L.parts, sfida: L.sfida, recap: L.recap };
      if (!process.env.DRAFT && !(L.lex && L.lex.length)) throw new Error(`${L.file}: manca la scheda :::lessico (il linguaggio tecnico)`);
      return o;
    });
    const modules = C.modules.map(m => ({ t: m.t, icon: m.icon, badge: m.badge }));
    const payload = { id: C.id, title: C.title, icon: C.icon, engine: C.engine, lang: C.lang || 'java', skills: C.skills || [], modules, lessons };
    const js = `/* File generato da tools/build.mjs a partire da content/${C.dir}/ — non modificare a mano. */\nJAVAA.addCourse(${JSON.stringify(payload)});\n`;
    const out = path.join(ROOT, 'js/content', C.id + '.js');
    if (!CHECK) fs.writeFileSync(out, js);
    catalog.push({ id: C.id, title: C.title, icon: C.icon, level: C.level, engine: C.engine, lang: C.lang || 'java', desc: C.desc, skills: C.skills || [], file: `js/content/${C.id}.js`,
      modules: C.modules.map((m, mi) => ({ t: m.t, icon: m.icon, badge: m.badge, lessons: C.lessons.filter(l => l.m === mi).map(l => ({ id: l.id, t: l.t, min: l.min })) })) });
  }
  const GEN = '/* File generato da tools/build.mjs — non modificare a mano. */\n';
  // il dizionario si scarica solo quando si apre: voci di base (content/glossario.json) e termini di tutte le lezioni
  const gloss = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/glossario.json'), 'utf8'));
  if (!CHECK) {
    fs.writeFileSync(path.join(ROOT, 'js/catalog.js'), `${GEN}window.CATALOG = ${JSON.stringify(catalog)};\n`);
    fs.writeFileSync(path.join(ROOT, 'js/dizionario.js'), `${GEN}window.GLOSS = ${JSON.stringify(gloss)};\nwindow.LEXICON = ${JSON.stringify(lexicon)};\n`);
    // service worker: elenco dei file con l'impronta del loro contenuto. Dopo un aggiornamento il telefono
    // scarica solo i file cambiati, e non può mescolare versioni diverse.
    const files = {}, hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
    ['index.html', 'css/app.css', 'js/app.js', 'js/catalog.js', 'js/interpreter.js', 'js/remote.js', 'js/dizionario.js', ...catalog.map(c => c.file), 'manifest.webmanifest', 'assets/icon.svg']
      .forEach(f => { files[f] = hash(fs.readFileSync(path.join(ROOT, f))); });
    const swp = path.join(ROOT, 'sw.js');
    fs.writeFileSync(swp, fs.readFileSync(swp, 'utf8').replace(/const FILES = \{[^}]*\};/, `const FILES = ${JSON.stringify(files, null, 2).replace(/"/g, "'")};`));
  }
  const nL = catalog.reduce((a, c) => a + c.modules.reduce((b, m) => b + m.lessons.length, 0), 0);
  console.log(`✓ ${catalog.length} corsi, ${nL} lezioni (${Math.round(nL * 20 / 60)} ore circa)${CHECK ? ' — solo controllo' : ''}`);
  catalog.forEach(c => console.log(`  ${c.id} ${c.title}: ${c.modules.reduce((b, m) => b + m.lessons.length, 0)} lezioni`));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (e) { console.error('✖ ' + e.message); process.exit(1); }
}
