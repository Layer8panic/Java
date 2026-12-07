/* ===== Java Academy – compilatore reale =====
   Dal Corso 2 in poi il codice viene compilato ed eseguito da un vero JDK (javac + java)
   tramite Compiler Explorer (godbolt.org), con Wandbox come riserva.
   Gli errori di javac e le eccezioni (in inglese) vengono spiegati in italiano. */
const JavaRemote = (() => {
  'use strict';
  // Compiler Explorer cambia gli identificativi dei compilatori nel tempo: si prova dal più recente
  // e si ricorda quello che ha funzionato (se nessuno risponde si passa a Wandbox).
  const GB_IDS = ['java2502', 'java2501', 'java2500', 'java2402', 'java2302', 'java2102'];
  const GB_URL = id => `https://godbolt.org/api/compiler/${id}/compile`;
  let gbId = null;
  try { gbId = localStorage.getItem('javaacademy.gb') || null; } catch (e) { }
  const TIMEOUT = 45000;
  const withTimeout = (signal, ms) => {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(new DOMException('timeout', 'TimeoutError')), ms);
    if (signal) { if (signal.aborted) ac.abort(signal.reason); else signal.addEventListener('abort', () => ac.abort(signal.reason), { once: true }); }
    return { signal: ac.signal, done: () => clearTimeout(t) };
  };
  const WANDBOX = 'https://wandbox.org/api/compile.json';
  const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;
  const cache = new Map();

  /* Spiegazioni in italiano degli errori più frequenti di javac */
  const EXPLAIN = [
    [/^';' expected/, 'Manca un punto e virgola ;', 'Di solito manca alla fine della riga indicata o di quella precedente.'],
    [/^'\)' expected/, 'Manca una parentesi tonda di chiusura )', 'Controlla che ogni ( abbia la sua ).'],
    [/^'\(' expected/, 'Manca una parentesi tonda (', 'Dopo if, while, for, switch e dopo il nome di un metodo servono le parentesi tonde.'],
    [/^'\]' expected/, 'Manca una parentesi quadra ]', ''],
    [/^'\{' expected/, 'Manca una graffa aperta {', 'Dopo la dichiarazione di una classe o di un metodo serve {.'],
    [/^reached end of file while parsing/, 'Il file finisce prima del previsto: manca una graffa }', 'Conta le graffe aperte { e chiuse }: devono essere in pari numero (di solito manca quella che chiude la classe).'],
    [/^class, interface, enum, or record expected/, 'Codice fuori dalla classe, oppure graffa } di troppo', 'Tutto il codice deve stare dentro le graffe della classe: controlla di non aver chiuso la classe troppo presto.'],
    [/^illegal start of expression/, 'Istruzione o simbolo nel posto sbagliato', 'Spesso è una graffa } mancante prima di questa riga, oppure un metodo scritto dentro un altro.'],
    [/^illegal start of type/, 'Istruzione fuori da un metodo', 'Le istruzioni vanno dentro un metodo (per esempio main), non direttamente nella classe.'],
    [/^not a statement/, 'Questa riga non è un\'istruzione valida', 'Calcola un valore ma non lo usa: forse volevi assegnarlo a una variabile o stamparlo.'],
    [/^<identifier> expected/, 'Il compilatore aspettava un nome', 'Spesso è un\'istruzione scritta fuori da un metodo, o un tipo senza nome di variabile.'],
    [/^unclosed string literal/, 'Virgolette non chiuse', 'Ogni " aperto va chiuso sulla stessa riga.'],
    [/^unclosed character literal/, 'Apice non chiuso', "Un carattere si scrive tra due apici: 'a'."],
    [/^illegal character: '\\u201[89cd]'/, 'Virgoletta «curva» non valida', 'Usa solo le virgolette dritte " e \'.'],
    [/^illegal character/, 'Carattere non valido nel codice', 'Hai incollato virgolette “curve” o caratteri speciali? Usa solo " e \'.'],
    [/^cannot find symbol/, 'Nome sconosciuto: il compilatore non trova questo simbolo', 'Controlla l\'ortografia (maiuscole comprese), che la variabile sia dichiarata prima e che ci sia l\'import giusto. La riga «symbol:» sotto dice quale nome manca.'],
    [/^package ([\w.]+) does not exist/, n => `Il pacchetto ${n[1]} non esiste`, 'Controlla il nome nell\'import (tutto minuscolo, per esempio java.util).'],
    [/^incompatible types: possible lossy conversion from (\w+) to (\w+)/, n => `Possibile perdita di dati: un ${n[1]} non entra in un ${n[2]}`, n => `Converti esplicitamente con (${n[2]}) davanti al valore, oppure usa una variabile ${n[1]}.`],
    [/^incompatible types: (\S+) cannot be converted to (\S+)/, n => `Tipi incompatibili: ${n[1]} non si può convertire in ${n[2]}`, n => n[2] === 'boolean' ? 'La condizione deve essere vera o falsa: forse hai scritto = invece di ==?' : n[1] === 'String' ? 'Per trasformare un testo in numero usa Integer.parseInt o Double.parseDouble.' : 'Controlla il tipo della variabile e quello del valore.'],
    [/^incompatible types/, 'Tipi incompatibili', 'Il valore non è del tipo che la variabile (o il parametro) si aspetta.'],
    [/^variable (\w+) might not have been initialized/, n => `La variabile «${n[1]}» potrebbe non avere ancora un valore`, 'Dalle un valore iniziale quando la dichiari, oppure assegnala in tutti i percorsi prima di usarla.'],
    [/^variable (\w+) is already defined/, n => `La variabile «${n[1]}» esiste già`, 'Per cambiarle valore non ripetere il tipo.'],
    [/^cannot assign a value to final variable (\w+)/, n => `«${n[1]}» è final e non si può modificare`, 'Una costante riceve il suo valore una volta sola.'],
    [/^missing return statement/, 'Manca il return', 'Un metodo che dichiara un tipo di ritorno deve restituire un valore in ogni percorso.'],
    [/^unreachable statement/, 'Istruzione irraggiungibile', 'Le righe dopo return, break o continue nello stesso blocco non vengono mai eseguite.'],
    [/^non-static (method|variable) (\w+).* cannot be referenced from a static context/, n => `«${n[2]}» non è static e non si può usare da un metodo static`, 'Aggiungi static alla dichiarazione, oppure crea un oggetto e chiamalo su quello.'],
    [/^method (\w+) in class (\w+) cannot be applied to given types/, n => `Il metodo ${n[1]} non accetta questi argomenti`, 'Controlla numero e tipo dei valori tra parentesi rispetto alla dichiarazione (righe «required» e «found» sotto).'],
    [/^constructor (\w+) in class (\w+) cannot be applied to given types/, n => `Il costruttore di ${n[1]} non accetta questi argomenti`, 'Controlla numero e tipo dei valori passati a new.'],
    [/^no suitable (method|constructor) found for (\w+)/, n => `Nessuna versione di ${n[2]} accetta questi argomenti`, 'Controlla numero e tipo degli argomenti.'],
    [/^(\w+) is not abstract and does not override abstract method (\w+)/, n => `${n[1]} deve implementare il metodo ${n[2]}`, 'Una classe concreta deve scrivere tutti i metodi astratti della superclasse o dell\'interfaccia.'],
    [/^(\w+) is abstract; cannot be instantiated/, n => `Non puoi creare oggetti della classe astratta ${n[1]}`, 'Crea un oggetto di una sottoclasse concreta.'],
    [/^(\w+) has private access in (\w+)/, n => `«${n[1]}» è private in ${n[2]}`, 'Usa un metodo public (per esempio un getter) oppure cambia la visibilità.'],
    [/^method does not override or implement a method from a supertype/, '@Override su un metodo che non sovrascrive nulla', 'Il nome e i parametri devono essere identici a quelli della superclasse o dell\'interfaccia.'],
    [/^unreported exception (\S+); must be caught or declared to be thrown/, n => `L'eccezione ${n[1]} va gestita`, 'Circonda la chiamata con try { … } catch, oppure aggiungi throws alla firma del metodo.'],
    [/^class (\w+) is public, should be declared in a file named/, 'Nome della classe pubblica diverso dal nome del file', 'Una classe public deve stare in un file con lo stesso nome (Main.java per public class Main).'],
    [/^'else' without 'if'/, 'else senza un if prima', 'Controlla di non aver messo un ; dopo la condizione dell\'if o una } di troppo.'],
    [/^break outside switch or loop/, 'break fuori da un ciclo o da uno switch', ''],
    [/^continue outside of loop/, 'continue fuori da un ciclo', ''],
    [/^bad operand types? for (binary|unary) operator '(.+?)'/, n => `L'operatore ${n[2]} non funziona con questi tipi`, n => n[2] === '&&' || n[2] === '||' ? 'Ai due lati devono esserci condizioni vero/falso complete.' : 'Controlla i tipi dei valori ai due lati.'],
    [/^bad operand types/, 'L\'operatore non funziona con questi tipi', 'Controlla i tipi dei valori.'],
    [/^integer number too large/, 'Numero troppo grande per un int', 'Per i numeri grandi usa long e aggiungi L in fondo: 5000000000L'],
    [/^duplicate class/, 'Classe definita due volte', ''],
    [/^(\w+) is already defined in/, n => `«${n[1]}» è già definito`, 'Ogni nome si definisce una sola volta nello stesso posto.'],
    [/^char cannot be dereferenced|^int cannot be dereferenced|^double cannot be dereferenced|^(\w+) cannot be dereferenced/, 'Un tipo primitivo non ha metodi', 'int, double, char e boolean sono valori semplici: non si può scrivere x.metodo().'],
    [/^array required, but (\w+) found/, n => `Stai usando [ ] su un ${n[1]}, che non è un array`, ''],
    [/^generic array creation/, 'Non si può creare un array di un tipo generico', 'Usa una List al suo posto.'],
    [/^unchecked/, 'Operazione non controllata sui tipi generici', 'Indica il tipo tra < >, per esempio List<String>.'],
    [/^\[(\w+)\] (.*)/, n => `Avviso (${n[1]}): ${n[2]}`, ''],
    [/^orphaned (case|default)/, 'case fuori da uno switch', ''],
    [/^the switch (expression|statement) does not cover all possible input values/, 'Lo switch non copre tutti i casi', 'Aggiungi un default (oppure i casi mancanti).'],
    [/^duplicate case label/, 'Caso ripetuto nello switch', ''],
    [/^constant expression required/, 'Il valore di un case deve essere una costante', ''],
    [/^modifier (\w+) not allowed here/, n => `«${n[1]}» non si può usare qui`, ''],
    [/^invalid method declaration; return type required/, 'Manca il tipo di ritorno del metodo', 'Scrivi void se il metodo non restituisce nulla, oppure il tipo (int, String…). Se è un costruttore, il nome deve essere identico a quello della classe.'],
  ];
  /* Spiegazioni degli errori più frequenti di kotlinc (Corso 8) */
  const KEXPLAIN = [
    [/^unresolved reference:? '?([\w$]+)'?/i, n => `Nome sconosciuto: «${n[1]}»`, 'Controlla l\'ortografia (maiuscole comprese) e che la variabile o la funzione sia dichiarata.'],
    [/^type mismatch:? (?:inferred type is|actual type is) '?([^']+?)'?,? but '?([^']+?)'? was expected/i, n => `Tipi diversi: hai ${n[1]}, serve ${n[2]}`, n => /String/.test(n[1]) && /Int|Double/.test(n[2]) ? 'Per trasformare un testo in numero usa toInt() o toDouble().' : /\?/.test(n[1]) ? 'Il valore può essere null: gestiscilo con ?: oppure con un controllo if.' : 'Converti il valore con toInt(), toDouble() o toString().'],
    [/^(?:assignment type mismatch|initializer type mismatch|argument type mismatch|type mismatch)/i, 'Tipi diversi', 'Il valore non è del tipo che la variabile o il parametro si aspetta.'],
    [/^val cannot be reassigned|^'val' cannot be reassigned/i, 'Una val non si può riassegnare', 'Se il valore deve cambiare, dichiara la variabile con var invece di val.'],
    [/only safe \(\?\.\) or non-null asserted \(!!\.\) calls are allowed on a nullable receiver/i, 'Il valore può essere null', 'Usa ?. (chiamata sicura), ?: (valore di riserva) oppure controlla con if (x != null).'],
    [/^null can not be a value of a non-null type (\S+)|^null cannot be a value of a non-null type/i, 'null non è ammesso per questo tipo', 'Per permettere null aggiungi ? al tipo (per esempio String?).'],
    [/^expecting '\)'|^expecting '\)'/i, 'Manca una parentesi tonda )', ''],
    [/^expecting '\}'|^missing '\}'/i, 'Manca una graffa }', 'Conta le graffe aperte e chiuse.'],
    [/^expecting an element|^expecting an expression/i, 'Manca qualcosa in questa espressione', 'Controlla operatori, virgole e parentesi.'],
    [/^variable '(\w+)' must be initialized/i, n => `La variabile «${n[1]}» non ha ancora un valore`, 'Assegnale un valore prima di usarla.'],
    [/^no value passed for parameter '(\w+)'/i, n => `Manca il valore per il parametro «${n[1]}»`, 'Passa tutti gli argomenti richiesti, oppure dai al parametro un valore di default.'],
    [/^too many arguments/i, 'Troppi argomenti', 'Controlla quanti parametri ha la funzione.'],
    [/^(?:'when' expression must be exhaustive|when' expression must be exhaustive)/i, 'Il when non copre tutti i casi', 'Aggiungi un ramo else.'],
    [/^none of the following (?:candidates|functions) (?:is|can be) (?:applicable|called)/i, 'Nessuna versione della funzione accetta questi argomenti', 'Controlla numero e tipo degli argomenti.'],
    [/^unresolved reference/i, 'Nome sconosciuto', 'Controlla l\'ortografia e che sia dichiarato.'],
    [/^the integer literal does not conform to the expected type (\w+)/i, n => `Il numero intero non va bene come ${n[1]}`, 'Per un Double scrivi il numero con il punto: 5.0'],
    [/^this class does not have a constructor|^cannot create an instance of an abstract class/i, 'Non si può creare questo oggetto così', ''],
    [/^this type is final, so it cannot be (?:inherited from|extended)/i, 'Questa classe non si può estendere', 'In Kotlin le classi sono chiuse per default: aggiungi open davanti a class.'],
    [/^'(\w+)' hides member of supertype '(\w+)' and needs 'override' modifier/i, n => `«${n[1]}» deve avere override`, 'Quando ridefinisci una funzione della superclasse scrivi override fun.'],
    [/^'(\w+)' in '(\w+)' is final and cannot be overridden/i, n => `«${n[1]}» non si può ridefinire`, 'Nella superclasse la funzione deve essere open.'],
    [/^condition type mismatch|^type mismatch: inferred type is (\w+) but Boolean was expected/i, 'La condizione deve essere vera o falsa', 'Forse hai scritto = invece di ==?'],
  ];
  const callOr = (x, m) => typeof x === 'function' ? x(m) : x;
  function explain(msg, lang) {
    for (const [re, t, tip] of (lang === 'kotlin' ? KEXPLAIN : EXPLAIN)) { const m = msg.match(re); if (m) return { it: callOr(t, m), tip: callOr(tip, m) || '' }; }
    return null;
  }
  /* Eccezioni a tempo di esecuzione */
  const EXC = [
    [/HeadlessException/, 'Il programma vuole aprire una finestra grafica, ma il compilatore online non ha uno schermo', 'Le interfacce grafiche (Swing, AWT, JavaFX) vanno provate sul tuo computer, per esempio con NetBeans o IntelliJ IDEA. Qui online puoi verificare che il codice si compili e provare la parte di logica senza finestre.'],
    [/ArithmeticException: \/ by zero/, 'Divisione intera per zero', 'Controlla il divisore con un if prima di dividere.'],
    [/ArrayIndexOutOfBoundsException: Index (-?\d+) out of bounds for length (\d+)/, m => `Indice ${m[1]} fuori dall'array (lunghezza ${m[2]})`, m => `Gli indici validi vanno da 0 a ${+m[2] - 1}. Spesso il ciclo usa <= al posto di <.`],
    [/(?:StringIndexOutOfBoundsException|IndexOutOfBoundsException): (?:index |Index )?(-?\d+).*?(?:length |size )(\d+)/, m => `Posizione ${m[1]} fuori dai limiti (lunghezza ${m[2]})`, m => `Le posizioni valide vanno da 0 a ${+m[2] - 1}.`],
    [/StringIndexOutOfBoundsException|IndexOutOfBoundsException/, 'Posizione fuori dai limiti', 'Le posizioni partono da 0 e arrivano a lunghezza - 1.'],
    [/NullPointerException/, 'Hai usato un riferimento che vale null', 'La variabile non contiene nessun oggetto: crealo con new (o assegnalo) prima di usarlo.'],
    [/NumberFormatException: For input string: "(.*)"/, m => `Il testo «${m[1]}» non è un numero valido`, 'Integer.parseInt e Double.parseDouble funzionano solo con testi fatti di cifre (niente spazi né lettere).'],
    [/NumberFormatException/, 'Il testo non è un numero valido', ''],
    [/InputMismatchException/, 'Lo Scanner ha ricevuto un dato del tipo sbagliato', 'Per esempio una parola dove serviva un numero, o un decimale con la virgola: controlla l\'input del programma.'],
    [/NoSuchElementException/, 'Il programma voleva leggere un dato, ma l\'input è finito', 'Scrivi tutti i valori necessari nel riquadro «Input del programma», uno per riga.'],
    [/ClassCastException/, 'Conversione di un oggetto in un tipo sbagliato', 'L\'oggetto non è davvero di quel tipo: controlla con instanceof prima del cast.'],
    [/ConcurrentModificationException/, 'Hai modificato una collezione mentre la stavi scorrendo', 'Usa un Iterator con remove(), oppure removeIf, oppure scorri una copia.'],
    [/StackOverflowError/, 'Troppe chiamate una dentro l\'altra (stack esaurito)', 'Probabilmente una ricorsione senza caso base, o che non ci arriva mai.'],
    [/(?:unable to create native thread|pthread_create failed)(?=[\s\S]*(?:java\.awt|javax\.swing|java2d|sun\.font))/, 'Il programma vuole aprire una finestra o disegnare, ma il compilatore online non ha uno schermo', 'Online la grafica non può partire. Se il compilatore non ha segnalato errori il codice è valido: per vedere la finestra copialo sul tuo computer (java Main.java) o in un IDE come NetBeans o IntelliJ IDEA.'],
    [/unable to create native thread|pthread_create failed/, 'Il compilatore online non permette di avviare altri thread', 'Disegnare con Graphics, usare timer, server o più thread richiede thread che la macchina online non concede. Se il compilatore non ha segnalato errori, provalo sul tuo computer.'],
    [/OutOfMemoryError/, 'Memoria esaurita', 'Il programma ha creato troppi oggetti: forse un ciclo infinito che aggiunge elementi.'],
    [/UnsupportedOperationException/, 'Operazione non permessa su questo oggetto', 'Spesso è una lista immutabile (List.of): copiala in un ArrayList per modificarla.'],
    [/IllegalArgumentException: (.*)/, m => `Argomento non valido: ${m[1]}`, ''],
    [/IllegalStateException: (.*)/, m => `Stato non valido: ${m[1]}`, ''],
    [/FileNotFoundException|NoSuchFileException/, 'File non trovato', 'Controlla il nome e la cartella del file.'],
    [/Exception in thread "main" ([\w.$]+)(?::\s*(.*))?/, m => `Eccezione non gestita: ${m[1].split('.').pop()}${m[2] ? ' (' + m[2] + ')' : ''}`, 'Il programma si è interrotto perché nessun catch ha gestito l\'eccezione.'],
  ];
  function explainExc(err) {
    if (!/Exception|Error/.test(err)) return null;
    const first = (err.match(/^(?:Exception in thread.*|[\w.$]+(?:Exception|Error)\b.*)$/m) || [''])[0];
    for (const [re, t, tip] of EXC) {
      const m = err.match(re);
      if (m) {
        // la prima riga dello stack trace che appartiene al file dello studente (non alle librerie di Java)
        const at = err.match(/\((?:example|prog)\.(?:java|kt):(\d+)\)/);
        return { msg: callOr(t, m), tip: callOr(tip, m) || '', line: at ? +at[1] : 0, en: first.trim() };
      }
    }
    return null;
  }

  function diag(text, lang) {
    if (lang === 'kotlin') {
      // kotlinc: «example.kt:3:5: error: …» (oppure «e: file:///…/example.kt:3:5 …» nelle versioni nuove)
      const k = text.match(/^(?:<source>|[\w./\\-]*\.kts?):(\d+):(\d+):\s*(error|warning|info):\s*(.*)$/) || text.match(/^([ew]):\s*(?:file:\/\/)?[^\s]*\.kts?:(\d+):(\d+)\s+(.*)$/);
      if (!k) return null;
      const d = k.length === 5 && /^[ew]$/.test(k[1]) ? { line: +k[2], col: +k[3], sev: k[1] === 'e' ? 'error' : 'warning', raw: k[4] } : { line: +k[1], col: +k[2], sev: k[3] === 'info' ? 'note' : k[3], raw: k[4] };
      const e = explain(d.raw.replace(/\.$/, ''), 'kotlin');
      d.msg = e ? e.it : d.raw; d.tip = e ? e.tip : ''; d.en = d.raw;
      return d;
    }
    const m = text.match(/^(?:<source>|[\w./\\-]*\.java):(\d+):\s*(error|warning|note):\s*(.*)$/);
    if (!m) return null;
    const d = { line: +m[1], col: 0, sev: m[2], raw: m[3] };
    const e = explain(d.raw);
    d.msg = e ? e.it : d.raw; d.tip = e ? e.tip : ''; d.en = d.raw;
    return d;
  }
  function fromLines(lines, lang) {
    const diags = []; const raw = [];
    let last = null;
    lines.forEach(l => {
      const t = String(l).replace(ANSI, ''); raw.push(t);
      const d = diag(t, lang);
      if (d) { if (d.sev !== 'note') { diags.push(d); last = d; } else last = null; return; }
      // javac mette sotto il messaggio la riga di codice, il segno ^ e i dettagli «symbol:», «location:»
      if (last) {
        const caret = t.indexOf('^'); if (caret >= 0 && /^\s*\^\s*$/.test(t)) last.col = caret + 1;
        const s = t.match(/^\s*symbol:\s*(?:variable|method|class)?\s*(.*)$/); if (s) { last.en += ' — ' + t.trim(); if (/cannot find symbol/.test(last.raw)) { last.msg = `Nome sconosciuto: «${s[1].replace(/\(.*$/, '')}»`; } }
        const rf = t.match(/^\s*(required|found):\s*(.*)$/); if (rf) last.en += ' — ' + t.trim();
      }
    });
    return { diags, raw: raw.join('\n') };
  }

  // javac vuole che una classe public stia in un file con lo stesso nome: i servizi online usano
  // nomi di file fissi, quindi si toglie «public» alle classi di primo livello (le righe non cambiano).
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
      if (depth === 0 && /\bpublic\s+(?:(?:final|abstract|sealed|non-sealed|strictfp)\s+)*(?:class|interface|enum|record)\b/y.test(code.slice(i, i + 80)) && (i === 0 || !/[\w$]/.test(code[i - 1]))) {
        out += '      '; i += 6; continue; // «public» → 6 spazi: colonne invariate
      }
      out += ch; i++;
    }
    return out;
  }
  /* Compiler Explorer passa a main degli argomenti spuri ([-cp, /app]). Per dare a main gli argomenti scelti
     dallo studente (o nessuno) si rinomina il suo main in main__ e si aggiunge, sull'ultima riga della classe,
     un main che lo chiama: i numeri di riga del codice dello studente non cambiano. */
  function skipLit(code, i) {
    const ch = code[i];
    if (ch === '/' && code[i + 1] === '/') { const j = code.indexOf('\n', i); return j < 0 ? code.length : j; }
    if (ch === '/' && code[i + 1] === '*') { const j = code.indexOf('*/', i + 2); return j < 0 ? code.length : j + 2; }
    if (ch === '"' && code.startsWith('"""', i)) { const j = code.indexOf('"""', i + 3); return j < 0 ? code.length : j + 3; }
    if (ch === '"' || ch === "'") { let j = i + 1; while (j < code.length && code[j] !== ch && code[j] !== '\n') j += code[j] === '\\' ? 2 : 1; return j + 1; }
    return -1;
  }
  const javaStr = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t') + '"';
  function wrapMain(code, args) {
    const cls = mainClass(code);
    const cm = new RegExp('\\b(?:class|record|enum)\\s+' + cls + '\\b').exec(code);
    if (!cm) return code;
    // apertura e chiusura del corpo della classe, saltando testi e commenti
    let i = cm.index, open = -1, depth = 0, close = -1;
    while (i < code.length) {
      const k = skipLit(code, i);
      if (k >= 0) { i = k; continue; }
      if (code[i] === '{') { if (open < 0) open = i; depth++; }
      else if (code[i] === '}' && open >= 0) { depth--; if (depth === 0) { close = i; break; } }
      i++;
    }
    if (close < 0) return code;
    const body = code.slice(open, close);
    const mm = /(\bstatic\b[^;{}()]*?\bvoid\s+)main(\s*\()/.exec(body);
    if (!mm) return code;
    const at = open + mm.index + mm[1].length;
    const wrapped = code.slice(0, at) + 'main__' + code.slice(at + 4, close) + ' public static void main(String[] a__) throws Throwable { main__(new String[]{' + args.map(javaStr).join(', ') + '}); }' + code.slice(close);
    return wrapped;
  }
  function mainClass(code) {
    // la classe che contiene main: l'ultima dichiarata al livello più esterno (profondità 0) prima di main;
    // stringhe, caratteri e commenti non contano per le graffe
    const mainAt = code.search(/\bstatic\s+void\s+main\s*\(/);
    const re = /\b(?:class|record|enum|interface)\s+(\w+)/y;
    let depth = 0, best = null, first = null;
    for (let i = 0; i < code.length; i++) {
      const c = code[i], n = code[i + 1];
      if (c === '/' && n === '/') { const e = code.indexOf('\n', i); i = e < 0 ? code.length : e; continue; }
      if (c === '/' && n === '*') { const e = code.indexOf('*/', i + 2); i = e < 0 ? code.length : e + 1; continue; }
      if (c === '"' && code.startsWith('"""', i)) { const e = code.indexOf('"""', i + 3); i = e < 0 ? code.length : e + 2; continue; }
      if (c === '"' || c === "'") { let j = i + 1; while (j < code.length && code[j] !== c && code[j] !== '\n') j += code[j] === '\\' ? 2 : 1; i = j; continue; }
      if (c === '{') { depth++; continue; }
      if (c === '}') { depth = Math.max(0, depth - 1); continue; }
      if (/[a-z]/.test(c) && (i === 0 || !/\w/.test(code[i - 1]))) {
        re.lastIndex = i; const m = re.exec(code);
        if (m) { if (!first) first = m[1]; if (depth === 0 && (mainAt < 0 || i < mainAt)) best = m[1]; i = re.lastIndex - 1; }
      }
    }
    return best || first || 'Main';
  }

  async function godboltWith(id, body, signal) {
    const r = await fetch(GB_URL(id), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body, signal });
    if (r.status === 404 || r.status === 400) { const e = new Error('compilatore ' + id + ' non disponibile'); e.badId = true; throw e; }
    if (r.status === 429) { const e = new Error('troppe richieste'); e.busy = true; throw e; }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function godbolt(code, stdin, signal, args) {
    const body = JSON.stringify({ source: wrapMain(prepare(code), args), lang: 'java', allowStoreCodeDebug: false,
      options: { userArguments: '-Xlint:all -Xlint:-serial -encoding UTF-8', executeParameters: { args: [], stdin }, compilerOptions: { executorRequest: true, skipAsm: true }, filters: { execute: true }, tools: [], libraries: [] } });
    const ids = gbId ? [gbId, ...GB_IDS.filter(x => x !== gbId)] : GB_IDS;
    let j = null, lastErr = null;
    for (const id of ids) {
      try { j = await godboltWith(id, body, signal); if (gbId !== id) { gbId = id; try { localStorage.setItem('javaacademy.gb', id); } catch (e) { } } break; }
      catch (e) { lastErr = e; if (!e.badId) throw e; }
    }
    if (!j) throw lastErr || new Error('nessun compilatore');
    const b = j.buildResult || {};
    const comp = fromLines([...(b.stdout || []), ...(b.stderr || [])].map(x => x.text));
    const so = j.stdout || [];
    const out = so.map(x => x.text).join('\n');
    const err = (j.stderr || []).map(x => String(x.text).replace(ANSI, '').replace(/\bmain__\b/g, 'main')).join('\n').replace(/\n\s*at \w[\w.$]*\.main\(example\.java:\d+\)\s*$/, '');
    const built = b.code === 0 || (b.code === undefined && !comp.diags.some(d => d.sev === 'error'));
    return { built, comp, out: out && (so.length ? out + '\n' : ''), err, exit: j.code, timedOut: !!j.timedOut, ran: !!j.didExecute };
  }
  // Kotlin (Corso 8): kotlinc di Compiler Explorer; il main è una funzione di primo livello, niente da trasformare
  const KT_IDS = ['kotlinc2421', 'kotlinc2420', 'kotlinc2410', 'kotlinc2400', 'kotlinc2321', 'kotlinc2320', 'kotlinc2310', 'kotlinc2300', 'kotlinc2221', 'kotlinc2100'];
  let ktId = null;
  try { ktId = localStorage.getItem('javaacademy.gbkt') || null; } catch (e) { }
  // Compiler Explorer avvia la JVM con -Xss136K e non concede altri thread: le classi «facciata» della libreria
  // standard di Kotlin (CollectionsKt, StringsKt…) ereditano da una catena di 10-13 classi, e caricarle in un colpo
  // solo esaurisce lo stack (StackOverflowError su listOf, split…). Le si carica prima dal basso, una per volta,
  // con una proprietà di primo livello aggiunta in fondo al file: viene inizializzata prima che parta main.
  // In fondo al file non sposta i numeri di riga del codice dello studente.
  const KT_PRELOAD_NAMES = 'collections.CollectionsKt__CollectionsJVMKt collections.CollectionsKt__CollectionsKt collections.CollectionsKt__IterablesKt collections.CollectionsKt__IteratorsJVMKt collections.CollectionsKt__IteratorsKt collections.CollectionsKt__MutableCollectionsJVMKt collections.CollectionsKt__MutableCollectionsKt collections.CollectionsKt__ReversedViewsKt collections.CollectionsKt___CollectionsJvmKt collections.CollectionsKt___CollectionsKt collections.CollectionsKt collections.ArraysKt__ArraysJVMKt collections.ArraysKt__ArraysKt collections.ArraysKt___ArraysJvmKt collections.ArraysKt___ArraysKt collections.ArraysKt text.StringsKt__AppendableKt text.StringsKt__IndentKt text.StringsKt__RegexExtensionsJVMKt text.StringsKt__RegexExtensionsKt text.StringsKt__StringBuilderJVMKt text.StringsKt__StringBuilderKt text.StringsKt__StringNumberConversionsJVMKt text.StringsKt__StringNumberConversionsKt text.StringsKt__StringsJVMKt text.StringsKt__StringsKt text.StringsKt___StringsJvmKt text.StringsKt___StringsKt text.StringsKt collections.MapsKt__MapWithDefaultKt collections.MapsKt__MapsJVMKt collections.MapsKt__MapsKt collections.MapsKt___MapsJvmKt collections.MapsKt___MapsKt collections.MapsKt collections.SetsKt__SetsJVMKt collections.SetsKt__SetsKt collections.SetsKt___SetsKt collections.SetsKt sequences.SequencesKt__SequenceBuilderKt sequences.SequencesKt__SequencesJVMKt sequences.SequencesKt__SequencesKt sequences.SequencesKt___SequencesJvmKt sequences.SequencesKt___SequencesKt sequences.SequencesKt ranges.RangesKt__RangesKt ranges.RangesKt___RangesKt ranges.RangesKt text.CharsKt__CharJVMKt text.CharsKt__CharKt text.CharsKt comparisons.ComparisonsKt__ComparisonsKt comparisons.ComparisonsKt___ComparisonsJvmKt comparisons.ComparisonsKt___ComparisonsKt comparisons.ComparisonsKt collections.GroupingKt__GroupingJVMKt collections.GroupingKt__GroupingKt collections.GroupingKt'.split(' ').map(n => '"kotlin.' + n + '"');
  const KT_PRELOAD = '\n\nprivate val javaAcademyPreload__: Int = run {\n    val l = ClassLoader.getSystemClassLoader()\n    for (c in arrayOf(' + KT_PRELOAD_NAMES.join(', ') +
    ')) { try { Class.forName(c, false, l) } catch (e: Throwable) { } }\n    0\n}\n';
  const ktSource = code => code + KT_PRELOAD;
  async function godboltKotlin(code, stdin, signal, args) {
    const righe = code.split('\n').length;
    const body = JSON.stringify({ source: ktSource(code), lang: 'kotlin', allowStoreCodeDebug: false,
      options: { userArguments: '', executeParameters: { args, stdin }, compilerOptions: { executorRequest: true, skipAsm: true }, filters: { execute: true }, tools: [], libraries: [] } });
    const ids = ktId ? [ktId, ...KT_IDS.filter(x => x !== ktId)] : KT_IDS;
    let j = null, lastErr = null;
    for (const id of ids) {
      try { j = await godboltWith(id, body, signal); if (ktId !== id) { ktId = id; try { localStorage.setItem('javaacademy.gbkt', id); } catch (e) { } } break; }
      catch (e) { lastErr = e; if (!e.badId) throw e; }
    }
    if (!j) throw lastErr || new Error('nessun compilatore');
    const b = j.buildResult || {};
    const comp = fromLines([...(b.stdout || []), ...(b.stderr || [])].map(x => x.text), 'kotlin');
    comp.diags = comp.diags.filter(d => !(d.line > righe && d.sev !== 'error'));   // avvisi sul codice aggiunto in fondo
    comp.diags.forEach(d => { if (d.line > righe) d.line = righe; });              // es. una graffa non chiusa
    const so = j.stdout || [];
    const out = so.map(x => x.text).join('\n');
    const err = (j.stderr || []).map(x => String(x.text).replace(ANSI, '')).join('\n');
    const built = b.code === 0 || (b.code === undefined && !comp.diags.some(d => d.sev === 'error'));
    return { built, comp, out: out && (so.length ? out + '\n' : ''), err, exit: j.code, timedOut: !!j.timedOut, ran: !!j.didExecute };
  }
  async function wandbox(code, stdin, signal, args) {
    // Wandbox salva il sorgente in prog.java ed esegue la classe prog: si rinomina la classe con il main
    const main = mainClass(code);
    const src = wrapMain(prepare(code), args).replace(new RegExp('\\b' + main + '\\b', 'g'), 'prog');
    const body = { compiler: 'openjdk-jdk-22+36', code: src, stdin, options: '', 'compiler-option-raw': '-Xlint:all\n-encoding\nUTF-8', save: false };
    const r = await fetch(WANDBOX, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const comp = fromLines(String(j.compiler_message || j.compiler_error || '').split('\n'));
    const built = !comp.diags.some(d => d.sev === 'error') && !/error:/.test(j.compiler_error || '');
    const fix = s => String(s || '').replace(/\bprog\b(?!\.java)/g, main).replace(/\bmain__\b/g, 'main');
    return { built, comp, out: fix(j.program_output), err: fix(j.program_error), exit: +j.status || 0, timedOut: !!j.signal, ran: built };
  }

  /** Compila ed esegue. Restituisce { ok, compileError, warnings, out, err, exit, timedOut, provider, exception } */
  async function run(code, { stdin = '', signal, args = [], lang = 'java' } = {}) {
    const key = lang + '\0' + JSON.stringify(args) + '\0' + stdin + '\0' + code;
    if (cache.has(key)) return cache.get(key);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, offline: true, reason: 'offline', out: '', err: '', warnings: [], errors: [] };
    let r, provider = lang === 'kotlin' ? 'Compiler Explorer · Kotlin' : 'Compiler Explorer · JDK', busy = false;
    const T = withTimeout(signal, lang === 'kotlin' ? TIMEOUT + 15000 : TIMEOUT);
    try {
      try { r = lang === 'kotlin' ? await godboltKotlin(code, stdin, T.signal, args) : await godbolt(code, stdin, T.signal, args); }
      catch (e) {
        if (signal && signal.aborted) throw e;
        busy = !!e.busy;
        // Wandbox non ha Kotlin: senza Compiler Explorer non si può compilare
        if (lang === 'kotlin') return { ok: false, offline: true, reason: T.signal.aborted ? 'timeout' : busy ? 'busy' : 'unreachable', out: '', err: '', warnings: [], errors: [] };
        try { r = await wandbox(code, stdin, T.signal, args); provider = 'Wandbox · OpenJDK'; }
        catch (e2) {
          if (signal && signal.aborted) throw e2;
          const timeout = T.signal.aborted;
          return { ok: false, offline: true, reason: timeout ? 'timeout' : busy ? 'busy' : 'unreachable', out: '', err: '', warnings: [], errors: [] };
        }
      }
    } finally { T.done(); }
    const errors = r.comp.diags.filter(d => d.sev === 'error');
    const exception = r.built && r.exit !== 0 ? explainExc(r.err) : null;
    const res = {
      ok: r.built && r.ran && !r.timedOut && r.exit === 0,
      built: r.built, provider,
      compileError: r.built ? null : (errors[0] || { line: 0, col: 0, msg: 'Compilazione non riuscita', tip: `Leggi il messaggio completo di ${lang === 'kotlin' ? 'kotlinc' : 'javac'} qui sotto.`, en: r.comp.raw.slice(0, 600) }),
      errors, warnings: r.comp.diags.filter(d => d.sev === 'warning'), log: r.comp.raw,
      out: r.out || '', err: r.err || '', exit: r.exit, timedOut: r.timedOut, exception,
    };
    if (r.built) { if (cache.size > 60) cache.clear(); cache.set(key, res); }
    return res;
  }
  return { run, explain, explainExc, prepare, wrapMain, diag, ktSource };
})();
