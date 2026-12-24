/* ===== Java Academy – compilatore reale =====
   Dal Corso 2 in poi il codice viene compilato ed eseguito da un vero JDK (javac + java)
   tramite Compiler Explorer (godbolt.org), con Wandbox come riserva; il Corso 8 usa il Kotlin Playground.
   Gli errori di javac e le eccezioni (in inglese) vengono spiegati in italiano. */
const JavaRemote = (() => {
  'use strict';
  /* Servizi usati
     - Java: Compiler Explorer; se dà errore o tarda parte anche Wandbox e vince il primo che risponde.
     - Kotlin (Corso 8): Kotlin Playground di JetBrains, che tiene il compilatore già acceso (1-2 secondi
       invece di 10-20); Compiler Explorer fa da riserva.
     Compiler Explorer cambia gli identificativi dei compilatori nel tempo: si prova dal più recente
     e si ricorda quello che ha funzionato. */
  const GB_IDS = ['java2502', 'java2501', 'java2500', 'java2602', 'java2402', 'java2302', 'java2102'];
  const GB_URL = id => `https://godbolt.org/api/compiler/${id}/compile`;
  const WANDBOX = 'https://wandbox.org/api/compile.json';
  const PLAY = 'https://api.kotlinlang.org';
  const TIMEOUT = 45000;
  const JAVA_RESERVE_AFTER = 7000, KOTLIN_RESERVE_AFTER = 15000;
  /* -proc:none e le opzioni -J (solo il compilatore JIT veloce, garbage collector semplice) dimezzano il tempo
     di javac sui programmi piccoli: da circa 1,7 a 0,6 secondi. Se un giorno il servizio le rifiuta si fa senza. */
  const JAVAC = '-Xlint:all -Xlint:-serial -encoding UTF-8';
  const JAVAC_FAST = JAVAC + ' -proc:none -J-XX:TieredStopAtLevel=1 -J-XX:+UseSerialGC';
  let fastFlags = true;
  const mem = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
  let gbId = mem.get('javaacademy.gb'), ktId = mem.get('javaacademy.gbkt');
  const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;
  // ultimi risultati: rieseguire lo stesso codice con lo stesso input non torna in rete
  const cache = new Map();
  const cacheGet = k => { const v = cache.get(k); if (v) { cache.delete(k); cache.set(k, v); } return v; };
  const cacheSet = (k, v) => { cache.set(k, v); if (cache.size > 120) cache.delete(cache.keys().next().value); };

  /* Spiegazioni in italiano degli errori più frequenti di javac */
  const EXPLAIN = [
    [/^';' expected/, 'Manca un punto e virgola ;', 'Di solito manca alla fine della riga indicata o di quella precedente.'],
    [/^'\)' expected/, 'Manca una parentesi tonda di chiusura )', 'Controlla che ogni ( abbia la sua ).'],
    [/^'\(' expected/, 'Manca una parentesi tonda (', 'Dopo if, while, for, switch e dopo il nome di un metodo servono le parentesi tonde.'],
    [/^'\)' or ',' expected/, 'Manca una parentesi tonda ) oppure una virgola', 'Controlla la chiamata: ogni ( ha la sua ), e i valori tra parentesi si separano con la virgola.'],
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
    [/type mismatch: (?:expected|actual type is) '([^']+)'(?:, actual|,? but) '([^']+)'/i, n => /actual type is/i.test(n[0]) ? `Tipi diversi: hai ${n[1]}, serve ${n[2]}` : `Tipi diversi: serve ${n[1]}, hai ${n[2]}`,
      n => { const [serve, hai] = /actual type is/i.test(n[0]) ? [n[2], n[1]] : [n[1], n[2]]; return /^String/.test(hai) && /^(?:Int|Double|Long)/.test(serve) ? 'Per trasformare un testo in numero usa toInt() o toDouble().' : /\?$/.test(hai) && !/\?$/.test(serve) ? 'Il valore può essere null: gestiscilo con ?: oppure con un controllo if.' : /^Boolean/.test(serve) ? 'La condizione deve essere vera o falsa: forse hai scritto = invece di ==?' : 'Converti il valore con toInt(), toDouble() o toString().'; }],
    [/^return type mismatch/i, 'Il valore restituito non è del tipo dichiarato', 'Controlla il tipo dopo i due punti nella firma della funzione e quello che scrivi dopo return.'],
    [/^(?:assignment type mismatch|initializer type mismatch|argument type mismatch|type mismatch)/i, 'Tipi diversi', 'Il valore non è del tipo che la variabile o il parametro si aspetta.'],
    [/^val cannot be reassigned|^'val' cannot be reassigned/i, 'Una val non si può riassegnare', 'Se il valore deve cambiare, dichiara la variabile con var invece di val.'],
    [/only safe \(\?\.\) or non-null asserted \(!!\.\) calls are allowed on a nullable receiver/i, 'Il valore può essere null', 'Usa ?. (chiamata sicura), ?: (valore di riserva) oppure controlla con if (x != null).'],
    [/^null can not be a value of a non-null type (\S+)|^null cannot be a value of a non-null type/i, 'null non è ammesso per questo tipo', 'Per permettere null aggiungi ? al tipo (per esempio String?).'],
    [/^expecting '\)'/i, 'Manca una parentesi tonda )', ''],
    [/^expecting '\}'|^missing '\}'/i, 'Manca una graffa }', 'Conta le graffe aperte e chiuse.'],
    [/^expecting an element|^expecting an expression/i, 'Manca qualcosa in questa espressione', 'Controlla operatori, virgole e parentesi.'],
    [/^variable '(\w+)' must be initialized/i, n => `La variabile «${n[1]}» non ha ancora un valore`, 'Assegnale un valore prima di usarla.'],
    [/^no value passed for parameter '(\w+)'/i, n => `Manca il valore per il parametro «${n[1]}»`, 'Passa tutti gli argomenti richiesti, oppure dai al parametro un valore di default.'],
    [/^too many arguments/i, 'Troppi argomenti', 'Controlla quanti parametri ha la funzione.'],
    [/^'?when'? expression must be exhaustive/i, 'Il when non copre tutti i casi', 'Aggiungi un ramo else.'],
    [/^none of the following (?:candidates|functions) (?:is|can be) (?:applicable|called)/i, 'Nessuna versione della funzione accetta questi argomenti', 'Controlla numero e tipo degli argomenti.'],
    [/^variable is unused|^variable '(\w+)' is never used/i, n => n[1] ? `La variabile «${n[1]}» non viene mai usata` : 'Questa variabile non viene mai usata', ''],
    [/^variable is never modified/i, 'Questa variabile non cambia mai', 'Puoi dichiararla con val invece di var.'],
    [/^'?a?_?main'? function|^no main method/i, 'Manca la funzione main', 'Un programma Kotlin parte da fun main() { … }'],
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
    [/(?:StringIndexOutOfBoundsException|IndexOutOfBoundsException): (?:index:? |begin )?(-?\d+).*?(?:length|size):? (\d+)/i, m => `Posizione ${m[1]} fuori dai limiti (lunghezza ${m[2]})`, m => `Le posizioni valide vanno da 0 a ${+m[2] - 1}.`],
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
    [/OutOfMemoryError/, 'Memoria esaurita', 'Il programma ha creato troppi oggetti o stampato troppo testo: forse un ciclo che non finisce mai.'],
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
        const at = err.match(/\((?:example|prog|File)\.(?:java|kt):(\d+)\)/);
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
        const s = t.match(/^\s*symbol:\s*(?:variable|method|class)?\s*(.*)$/); if (s) { last.en += ' · ' + t.trim(); if (/cannot find symbol/.test(last.raw)) { last.msg = `Nome sconosciuto: «${s[1].replace(/\(.*$/, '')}»`; } }
        const rf = t.match(/^\s*(required|found):\s*(.*)$/); if (rf) last.en += ' · ' + t.trim();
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
  // se in posizione i comincia un commento o un testo tra virgolette, restituisce dove finisce; altrimenti -1
  function skipLit(code, i) {
    const ch = code[i];
    if (ch === '/' && code[i + 1] === '/') { const j = code.indexOf('\n', i); return j < 0 ? code.length : j; }
    if (ch === '/' && code[i + 1] === '*') { const j = code.indexOf('*/', i + 2); return j < 0 ? code.length : j + 2; }
    if (ch === '"' && code.startsWith('"""', i)) { const j = code.indexOf('"""', i + 3); return j < 0 ? code.length : j + 3; }
    if (ch === '"' || ch === "'") { let j = i + 1; while (j < code.length && code[j] !== ch && code[j] !== '\n') j += code[j] === '\\' ? 2 : 1; return j + 1; }
    return -1;
  }
  const javaStr = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t') + '"';
  /* ---------- il main dello studente ----------
     Per passare gli argomenti a main (o per provarlo più volte di fila) si rinomina il suo main in main__ e si
     aggiunge il nostro sull'ultima riga della classe: i numeri di riga del codice dello studente non cambiano. */
  function mainClassAt(code) {
    // la classe che contiene main: l'ultima dichiarata al livello più esterno prima di main;
    // stringhe, caratteri e commenti non contano
    const mainAt = code.search(/\bstatic\s+void\s+main\s*\(/);
    const re = /\b(?:class|record|enum|interface)\s+(\w+)/y;
    let depth = 0, best = null, first = null;
    for (let i = 0; i < code.length; i++) {
      const k = skipLit(code, i); if (k >= 0) { i = k - 1; continue; }
      const c = code[i];
      if (c === '{') { depth++; continue; }
      if (c === '}') { depth = Math.max(0, depth - 1); continue; }
      if (/[a-z]/.test(c) && (i === 0 || !/\w/.test(code[i - 1]))) {
        re.lastIndex = i; const m = re.exec(code);
        if (m) { const x = { name: m[1], at: i }; if (!first) first = x; if (depth === 0 && (mainAt < 0 || i < mainAt)) best = x; i = re.lastIndex - 1; }
      }
    }
    return best || first;
  }
  function findMain(code) {
    const c = mainClassAt(code); if (!c) return null;
    let i = c.at, open = -1, depth = 0, close = -1;
    while (i < code.length) {
      const k = skipLit(code, i);
      if (k >= 0) { i = k; continue; }
      if (code[i] === '{') { if (open < 0) open = i; depth++; }
      else if (code[i] === '}' && open >= 0) { depth--; if (depth === 0) { close = i; break; } }
      i++;
    }
    if (close < 0) return null;
    const mm = /(\bstatic\b[^;{}()]*?\bvoid\s+)main\s*\(([^)]*)\)/.exec(code.slice(open, close));
    return mm ? { cls: c.name, at: open + mm.index + mm[1].length, close, noArgs: !mm[2].trim() } : null;
  }
  const withMain = (code, m, body) => code.slice(0, m.at) + 'main__' + code.slice(m.at + 4, m.close) + ' public static void main(String[] a__) throws Throwable { ' + body + ' }' + code.slice(m.close);
  /* Sui servizi online l'output parte in ASCII: «è», «°» o «€» diventerebbero «?» (e le prove con le lettere accentate
     non passerebbero mai). Prima di chiamare il main dello studente si apre quindi l'output in UTF-8. */
  const UTF8 = ['out', 'err'].map(x => `System.set${x === 'out' ? 'Out' : 'Err'}(new java.io.PrintStream(new java.io.FileOutputStream(java.io.FileDescriptor.${x}), true, "UTF-8"));`).join(' ') + ' ';
  function wrapMain(code, args) {
    const m = findMain(code);
    return m ? withMain(code, m, UTF8 + `main__(${m.noArgs ? '' : 'new String[]{' + args.map(javaStr).join(', ') + '}'});`) : code;
  }
  /* Tutte le prove di una sfida in un colpo solo: un main che, per ogni input, ricarica le classi da zero (così
     le variabili static ripartono) e chiama il main dello studente. Una sola compilazione, un solo viaggio in rete.
     Restituisce null se il programma usa file: lì ogni prova ha bisogno di una cartella vuota tutta sua. */
  const MARK = '@@prova-', EXC_MARK = '@@eccezione@@';
  const USES_FILES = /\b(?:Files?|Paths?|RandomAccessFile|File(?:Reader|Writer|InputStream|OutputStream|System)|PrintWriter|Preferences)\b/;
  function javaBatch(code, inputs) {
    if (USES_FILES.test(code)) return null;
    const m = findMain(code); if (!m) return null;
    return withMain(code, m, UTF8 + `java.io.PrintStream o__ = System.out, e__ = System.err; int i__ = 0; for (String t__ : new String[]{${inputs.map(javaStr).join(', ')}}) {` +
      ` o__.println("\\n${MARK}" + i__ + "@@"); e__.println("\\n${MARK}" + i__++ + "@@"); System.setIn(new java.io.ByteArrayInputStream(t__.getBytes(java.nio.charset.Charset.defaultCharset())));` +
      ` try { java.lang.reflect.Method m__ = new ClassLoader(${m.cls}.class.getClassLoader()) { @Override protected Class<?> loadClass(String n, boolean r) throws ClassNotFoundException { Class<?> c = findLoadedClass(n); if (c != null) return c;` +
      ` c = super.loadClass(n, r); if (c.getClassLoader() != getParent()) return c;` +   // le classi del JDK restano quelle, si ricaricano solo quelle dello studente
      ` try (java.io.InputStream s = getParent().getResourceAsStream(n.replace('.', '/') + ".class")) { byte[] b = s.readAllBytes(); return defineClass(n, b, 0, b.length); } catch (java.io.IOException x) { throw new ClassNotFoundException(n, x); } } }` +
      `.loadClass("${m.cls}").getDeclaredMethod("main__"${m.noArgs ? '' : ', String[].class'}); m__.setAccessible(true); m__.invoke(null${m.noArgs ? '' : ', (Object) new String[0]'}); }` +
      ` catch (java.lang.reflect.InvocationTargetException x) { o__.flush(); e__.print("Exception in thread \\"main\\" "); x.getCause().printStackTrace(e__); e__.println("${EXC_MARK}"); }` +
      ` finally { System.out.flush(); System.setOut(o__); System.setErr(e__); } }` +
      ` o__.println("\\n${MARK}fine@@"); e__.println("\\n${MARK}fine@@"); o__.flush();`);
  }
  // divide l'output di tutte le prove; le prove non arrivate in fondo (System.exit, tempo scaduto) restano null
  function splitBatch(text, n) {
    const res = new Array(n).fill(null), p = ('\n' + String(text || '')).split(/\n@@prova-(\w+)@@(?:\n|$)/);
    let done = false;
    for (let i = 1; i < p.length; i += 2) { if (p[i] === 'fine') done = true; else if (+p[i] < n) res[+p[i]] = p[i + 1] || ''; }
    return { res, done };
  }
  // via dalla traccia le righe del nostro main: lo studente vede solo le sue
  const cleanTrace = e => String(e || '').replace(/(\bmain__\([^\n]*\))(?:\n\s*at [^\n]*)+/g, '$1').replace(/\n\s*at \w[\w.$]*\.main\((?:example|prog)\.java:\d+\)\s*(?=\n|$)/g, '').replace(/\bmain__\b/g, 'main');
  function batchRuns(r, n) {
    const o = splitBatch(r.out, n), e = splitBatch(r.err, n);
    const killed = r.timedOut || r.tooMuch;
    if (killed && o.res.every(x => x === null)) o.res[0] = '';
    let last = -1; o.res.forEach((x, k) => { if (x !== null) last = k; });
    r.runs = o.res.map((out, k) => {
      if (out === null) return null;
      let err = e.res[k] || '', exit = 0;
      if (err.includes(EXC_MARK)) { exit = 1; err = err.replace(EXC_MARK, '').trimEnd() + '\n'; }
      const cut = !o.done && k === last;   // qui il programma è stato interrotto
      return { out, err: cleanTrace(err), exit: cut ? r.exit : exit, timedOut: cut && r.timedOut, tooMuch: cut && r.tooMuch };
    });
    r.stopped = !o.done && killed;
    return r;
  }

  /* ---------- rete ---------- */
  const withTimeout = (signal, ms) => {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(new DOMException('timeout', 'TimeoutError')), ms);
    if (signal) { if (signal.aborted) ac.abort(signal.reason); else signal.addEventListener('abort', () => ac.abort(signal.reason), { once: true }); }
    return { signal: ac.signal, done: () => clearTimeout(t) };
  };
  /* Prova la prima strada; se dà errore, o se dopo «after» millisecondi non ha ancora risposto, parte anche la
     riserva: vince la prima che risponde e l'altra viene annullata. */
  function withReserve(primary, reserve, after, signal) {
    return new Promise((res, rej) => {
      const a = new AbortController(), b = new AbortController(), errs = [];
      let over = false, started = false, t = 0;
      const end = (f, v) => { if (over) return; over = true; clearTimeout(t); a.abort(); b.abort(); f(v); };
      const fail = e => { errs.push(e); if (errs.length === (reserve ? 2 : 1)) { const x = new Error(errs[0] && errs[0].message || 'rete'); x.busy = errs.some(k => k && k.busy); end(rej, x); } };
      const second = () => { if (started || over || !reserve) return; started = true; reserve(b.signal).then(r => end(res, r), fail); };
      signal.addEventListener('abort', () => end(rej, signal.reason), { once: true });
      if (signal.aborted) return end(rej, signal.reason);
      if (reserve) t = setTimeout(second, after);
      primary(a.signal).then(r => end(res, r), e => { fail(e); second(); });
    });
  }
  const failed = reason => ({ ok: false, offline: true, reason, out: '', err: '', warnings: [], errors: [] });
  async function online(signal, primary, reserve, after) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return failed('offline');
    const T = withTimeout(signal, TIMEOUT);
    try { return await withReserve(primary, reserve, after, T.signal); }
    catch (e) { if (signal && signal.aborted) throw e; return failed(T.signal.aborted ? 'timeout' : e && e.busy ? 'busy' : 'unreachable'); }
    finally { T.done(); }
  }

  /* ---------- Compiler Explorer ---------- */
  async function godboltPost(id, body, signal) {
    const r = await fetch(GB_URL(id), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body, signal });
    if (r.status === 404 || r.status === 400) { const e = new Error('compilatore ' + id + ' non disponibile'); e.badId = true; throw e; }
    if (r.status === 429) { const e = new Error('troppe richieste'); e.busy = true; throw e; }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function godbolt(source, stdin, signal, args, lang) {
    const kt = lang === 'kotlin', all = kt ? KT_IDS : GB_IDS, known = kt ? ktId : gbId;
    const body = JSON.stringify({ source, lang: kt ? 'kotlin' : 'java', allowStoreCodeDebug: false,
      options: { userArguments: kt ? '' : fastFlags ? JAVAC_FAST : JAVAC, executeParameters: { args: kt ? args : [], stdin }, compilerOptions: { executorRequest: true, skipAsm: true }, filters: { execute: true }, tools: [], libraries: [] } });
    let j = null, lastErr = null;
    for (const id of known ? [known, ...all.filter(x => x !== known)] : all) {
      try {
        j = await godboltPost(id, body, signal);
        if (id !== known) { if (kt) { ktId = id; mem.set('javaacademy.gbkt', id); } else { gbId = id; mem.set('javaacademy.gb', id); } }
        break;
      } catch (e) { lastErr = e; if (!e.badId) throw e; }
    }
    if (!j) throw lastErr || new Error('nessun compilatore');
    const b = j.buildResult || {};
    const comp = fromLines([...(b.stdout || []), ...(b.stderr || [])].map(x => x.text), lang);
    if (!kt && fastFlags && b.code !== 0 && /invalid flag|Unrecognized (?:VM )?option|Could not create the Java Virtual Machine/.test(comp.raw)) { fastFlags = false; return godbolt(source, stdin, signal, args, lang); }
    const text = l => (l || []).map(x => String(x.text).replace(ANSI, '')).join('\n');
    const out = text(j.stdout).replace(/\n?\[Truncated\]\s*$/, '');
    return { provider: kt ? 'Compiler Explorer · Kotlin' : 'Compiler Explorer · JDK', comp, built: b.code === 0 || (b.code === undefined && !comp.diags.some(d => d.sev === 'error')),
      out: out && out + '\n', err: text(j.stderr).replace(/^(?:Killed - |Program terminated with signal: ).*\n?/gm, '').trimEnd(), exit: j.code, timedOut: !!j.timedOut, tooMuch: !!j.truncated, ran: !!j.didExecute };
  }

  /* ---------- Wandbox (riserva per Java) ---------- */
  async function wandbox(source, stdin, signal) {
    // Wandbox salva il sorgente in prog.java ed esegue la classe prog: si rinomina la classe con il main
    const c = mainClassAt(source), main = c ? c.name : 'Main';
    const body = { compiler: 'openjdk-jdk-22+36', code: source.replace(new RegExp('\\b' + main + '\\b', 'g'), 'prog'), stdin, options: '', 'compiler-option-raw': '-Xlint:all\n-Xlint:-serial\n-encoding\nUTF-8', save: false };
    const r = await fetch(WANDBOX, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.busy = r.status === 429; throw e; }
    const j = await r.json();
    const comp = fromLines(String(j.compiler_message || j.compiler_error || '').split('\n'));
    const built = !comp.diags.some(d => d.sev === 'error') && !/error:/.test(j.compiler_error || '');
    const fix = s => String(s || '').replace(/\bprog\b(?!\.java)/g, main);
    return { provider: 'Wandbox · OpenJDK', built, comp, out: fix(j.program_output), err: fix(j.program_error), exit: +j.status || 0, timedOut: !!j.signal, ran: built };
  }

  /* ---------- Kotlin (Corso 8) ----------
     Kotlin Playground: il codice dello studente resta nel suo file, con main rinominato in main__; un secondo file
     prepara l'input da tastiera e lo chiama, una volta per ogni prova. */
  const ktStr = s => '"' + String(s).replace(/[\\"$]/g, '\\$&').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t') + '"';
  function ktMain(code) {
    const re = /(suspend\s+)?fun\s+main\s*\(([^)]*)\)/y;
    let depth = 0;
    for (let i = 0; i < code.length; i++) {
      const k = skipLit(code, i); if (k >= 0) { i = k - 1; continue; }
      if (code[i] === '{') depth++; else if (code[i] === '}') depth = Math.max(0, depth - 1);
      else if (depth === 0 && /[fs]/.test(code[i]) && (i === 0 || !/\w/.test(code[i - 1]))) { re.lastIndex = i; const m = re.exec(code); if (m) return { at: i + m[0].indexOf('main', m[0].indexOf('fun') + 3), suspend: !!m[1], param: m[2].trim() }; }
    }
    return null;
  }
  // variabili di primo livello e object conservano i valori tra una prova e l'altra: in quel caso le prove si fanno separate
  function ktHasState(code) {
    let depth = 0, line = '';
    for (let i = 0; i < code.length; i++) {
      const k = skipLit(code, i); if (k >= 0) { i = k - 1; continue; }
      const c = code[i];
      if (c === '{') depth++; else if (c === '}') depth = Math.max(0, depth - 1);
      else if (c === '\n') { if (/^\s*(?:(?:private|internal|public|lateinit)\s+)*(?:va[lr])\s/.test(line)) return true; line = ''; }
      else if (depth === 0) line += c;
    }
    return /\bobject\b/.test(code);
  }
  function ktFiles(code, m, inputs, args) {
    const call = m.param ? `main__(${/^vararg\b/.test(m.param) ? '*' : ''}arrayOf<String>(${args.map(ktStr).join(', ')}))` : 'main__()';
    return [{ name: 'File.kt', text: code.slice(0, m.at) + 'main__' + code.slice(m.at + 4), publicId: '' },
      { name: 'Avvio.kt', publicId: '', text: `fun main() {\n    val prove = arrayOf(${inputs.map(ktStr).join(', ')})\n    for (i in prove.indices) {\n        println("\\n${MARK}$i@@"); System.err.println("\\n${MARK}$i@@")\n` +
        `        System.setIn(java.io.ByteArrayInputStream(prove[i].toByteArray()))\n        try { ${call} } catch (e: Throwable) { System.err.print("Exception in thread \\"main\\" "); e.printStackTrace(); System.err.println("${EXC_MARK}") }\n    }\n    println("\\n${MARK}fine@@"); System.err.println("\\n${MARK}fine@@")\n}\n` }];
  }
  let playV = null;
  try { const s = JSON.parse(mem.get('javaacademy.ktv') || 'null'); if (s && s.v && Date.now() - s.t < 7 * 864e5) playV = s.v; } catch (e) { }
  async function playVersion(signal) {
    if (playV) return playV;
    try { const l = await (await fetch(PLAY + '/versions', { signal })).json(); playV = (l.find(x => x.latestStable) || l[0]).version; mem.set('javaacademy.ktv', JSON.stringify({ v: playV, t: Date.now() })); }
    catch (e) { if (signal && signal.aborted) throw e; return '2.5.0'; }
    return playV;
  }
  async function playground(files, n, signal) {
    const v = await playVersion(signal);
    const r = await fetch(`${PLAY}/api/${v}/compiler/run`, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ args: '', files, confType: 'java' }), signal });
    if (!r.ok) { playV = null; mem.set('javaacademy.ktv', ''); const e = new Error('HTTP ' + r.status); e.busy = r.status === 429; throw e; }
    const j = await r.json();
    return batchRuns(fromPlayground(j, files[0].text.split('\n').length), n);
  }
  function fromPlayground(j, righe) {
    const errs = j.errors || {}, diags = (errs['File.kt'] || []).map(e => {
      const s = (e.interval && e.interval.start) || { line: 0, ch: 0 }, raw = String(e.message || ''), x = explain(raw.replace(/\.$/, ''), 'kotlin');
      return { line: Math.min(righe, s.line + 1), col: s.ch + 1, sev: e.severity === 'ERROR' ? 'error' : e.severity === 'WARNING' ? 'warning' : 'note', raw, msg: x ? x.it : raw, tip: x ? x.tip : '', en: raw.replace(/\bmain__\b/g, 'main') };
    }).filter(d => d.sev !== 'note');
    const bad = diags.some(d => d.sev === 'error');
    // un errore solo nel nostro file di avvio vuol dire che qui il programma non si può far partire: si passa alla riserva
    if (!bad && (errs['Avvio.kt'] || []).some(e => e.severity === 'ERROR')) throw new Error('avvio non riuscito');
    let out = '', err = '';
    String(j.text || '').replace(/<(outStream|errStream)>([\s\S]*?)<\/\1>/g, (_, k, t) => { if (k === 'outStream') out += t; else err += t; });
    const timedOut = /Evaluation stopped while it's taking too long/.test(err);
    if (timedOut) err = '';
    const tooMuch = !!j.exception && /OutOfMemoryError/.test(j.exception.fullName) && /StringBuilder|ByteArrayOutputStream/.test(JSON.stringify(j.exception.stackTrace || ''));
    if (j.exception) err += `Exception in thread "main" ${j.exception.fullName}${j.exception.message ? ': ' + j.exception.message : ''}\n` + (j.exception.stackTrace || []).map(f => `\tat ${f.className}.${f.methodName}(${f.fileName}:${f.lineNumber})`).join('\n') + '\n';
    return { provider: 'Kotlin Playground', comp: { diags, raw: diags.map(d => `${d.line}: ${d.raw}`).join('\n') }, built: !bad, ran: !bad, out, err, exit: j.exception ? 1 : 0, timedOut, tooMuch };
  }
  /* Riserva per Kotlin: kotlinc di Compiler Explorer. Lì la JVM parte con -Xss136K e non concede altri thread: le classi
     «facciata» della libreria standard (CollectionsKt, StringsKt…) ereditano da una catena di 10-13 classi, e caricarle in un
     colpo solo esaurisce lo stack (StackOverflowError su listOf, split…). Le si carica prima dal basso, una per volta, con
     una proprietà di primo livello aggiunta in fondo al file: parte prima di main e non sposta i numeri di riga. */
  const KT_IDS = ['kotlinc2500', 'kotlinc2421', 'kotlinc2420', 'kotlinc2400', 'kotlinc2321', 'kotlinc2300', 'kotlinc2221', 'kotlinc2100'];
  const KT_PRELOAD = '\n\nprivate val javaAcademyPreload__: Int = run {\n    System.setOut(java.io.PrintStream(java.io.FileOutputStream(java.io.FileDescriptor.out), true, "UTF-8"))\n    val l = ClassLoader.getSystemClassLoader()\n    for (c in arrayOf(' +
    'collections.CollectionsKt__CollectionsJVMKt collections.CollectionsKt__CollectionsKt collections.CollectionsKt__IterablesKt collections.CollectionsKt__IteratorsJVMKt collections.CollectionsKt__IteratorsKt collections.CollectionsKt__MutableCollectionsJVMKt collections.CollectionsKt__MutableCollectionsKt collections.CollectionsKt__ReversedViewsKt collections.CollectionsKt___CollectionsJvmKt collections.CollectionsKt___CollectionsKt collections.CollectionsKt collections.ArraysKt__ArraysJVMKt collections.ArraysKt__ArraysKt collections.ArraysKt___ArraysJvmKt collections.ArraysKt___ArraysKt collections.ArraysKt text.StringsKt__AppendableKt text.StringsKt__IndentKt text.StringsKt__RegexExtensionsJVMKt text.StringsKt__RegexExtensionsKt text.StringsKt__StringBuilderJVMKt text.StringsKt__StringBuilderKt text.StringsKt__StringNumberConversionsJVMKt text.StringsKt__StringNumberConversionsKt text.StringsKt__StringsJVMKt text.StringsKt__StringsKt text.StringsKt___StringsJvmKt text.StringsKt___StringsKt text.StringsKt collections.MapsKt__MapWithDefaultKt collections.MapsKt__MapsJVMKt collections.MapsKt__MapsKt collections.MapsKt___MapsJvmKt collections.MapsKt___MapsKt collections.MapsKt collections.SetsKt__SetsJVMKt collections.SetsKt__SetsKt collections.SetsKt___SetsKt collections.SetsKt sequences.SequencesKt__SequenceBuilderKt sequences.SequencesKt__SequencesJVMKt sequences.SequencesKt__SequencesKt sequences.SequencesKt___SequencesJvmKt sequences.SequencesKt___SequencesKt sequences.SequencesKt ranges.RangesKt__RangesKt ranges.RangesKt___RangesKt ranges.RangesKt text.CharsKt__CharJVMKt text.CharsKt__CharKt text.CharsKt comparisons.ComparisonsKt__ComparisonsKt comparisons.ComparisonsKt___ComparisonsJvmKt comparisons.ComparisonsKt___ComparisonsKt comparisons.ComparisonsKt collections.GroupingKt__GroupingJVMKt collections.GroupingKt__GroupingKt collections.GroupingKt'.split(' ').map(n => '"kotlin.' + n + '"').join(', ') + ')) { try { Class.forName(c, false, l) } catch (e: Throwable) { } }\n    0\n}\n';
  const ktSource = code => code + KT_PRELOAD;
  async function godboltKotlin(code, inputs, signal, args) {
    const righe = code.split('\n').length;
    const one = async stdin => {
      const r = await godbolt(ktSource(code), stdin, signal, args, 'kotlin');
      r.comp.diags = r.comp.diags.filter(d => !(d.line > righe && d.sev !== 'error'));   // avvisi sul codice aggiunto in fondo
      r.comp.diags.forEach(d => { if (d.line > righe) d.line = righe; });                // es. una graffa non chiusa
      return r;
    };
    const r = await one(inputs[0]);
    const rest = r.built ? await Promise.all(inputs.slice(1).map(one)) : [];   // già compilato: queste sono veloci
    r.runs = [r, ...rest].map(x => ({ out: x.out, err: x.err, exit: x.exit, timedOut: x.timedOut, tooMuch: x.tooMuch }));
    return r;
  }
  const NO_KT_MAIN = { line: 1, col: 1, sev: 'error', raw: '', msg: 'Manca la funzione main', tip: 'Un programma Kotlin parte da fun main() { … }: controlla che ci sia e che il nome sia scritto giusto.', en: 'Manca la funzione main' };
  function kotlin(code, inputs, signal, args) {
    const m = ktMain(code);
    if (!m) return Promise.resolve({ provider: 'Kotlin', comp: { diags: [Object.assign({}, NO_KT_MAIN)], raw: '' }, built: false, ran: false, runs: [] });
    const reserve = s => godboltKotlin(code, inputs, s, args);
    if (m.suspend || /\bexitProcess\b|\bexit\s*\(/.test(code)) return online(signal, reserve, null, 0);   // il Playground non lo permette
    return online(signal, s => playground(ktFiles(code, m, inputs, args), inputs.length, s), reserve, KOTLIN_RESERVE_AFTER);
  }
  function java(source, stdin, signal) {
    return online(signal, s => godbolt(source, stdin, s, [], 'java'), s => wandbox(source, stdin, s), JAVA_RESERVE_AFTER);
  }

  /* ---------- risultati ---------- */
  function shape(r, x, lang) {
    const errors = r.comp.diags.filter(d => d.sev === 'error');
    x = x || { out: '', err: '', exit: r.exit, timedOut: false };
    return {
      ok: r.built && r.ran && !x.timedOut && x.exit === 0, built: r.built, provider: r.provider,
      compileError: r.built ? null : (errors[0] || { line: 0, col: 0, msg: 'Compilazione non riuscita', tip: `Leggi il messaggio completo di ${lang === 'kotlin' ? 'kotlinc' : 'javac'} qui sotto.`, en: r.comp.raw.slice(0, 600) }),
      errors, warnings: r.comp.diags.filter(d => d.sev === 'warning'), log: r.comp.raw,
      out: x.out || '', err: x.err || '', exit: x.exit, timedOut: !!x.timedOut, tooMuch: !!x.tooMuch, exception: r.built && x.exit !== 0 ? explainExc(x.err || '') : null,
    };
  }
  const keyOf = (lang, args, inputs, code) => JSON.stringify([lang, args, inputs]) + '\0' + code;

  /** Compila ed esegue. Restituisce { ok, built, compileError, errors, warnings, out, err, exit, timedOut, provider, exception }
      oppure { offline: true, reason } se nessun servizio risponde. */
  async function run(code, { stdin = '', signal, args = [], lang = 'java' } = {}) {
    const key = keyOf(lang, args, [stdin], code), hit = cacheGet(key);
    if (hit) return hit;
    let r;
    if (lang === 'kotlin') r = await kotlin(code, [stdin], signal, args);
    else { r = await java(wrapMain(prepare(code), args), stdin, signal); if (!r.offline) r.runs = [{ out: r.out, err: cleanTrace(r.err), exit: r.exit, timedOut: r.timedOut, tooMuch: r.tooMuch }]; }
    if (r.offline) return r;
    const res = shape(r, r.runs[0], lang);
    if (r.built) cacheSet(key, res);
    return res;
  }

  /** Prova il programma con più input. Restituisce { offline, reason }, oppure { built: false, … } con gli errori di
      compilazione, oppure { built: true, results: [uno per input; null se la prova non è partita] }. */
  async function runTests(code, inputs, { signal, lang = 'java' } = {}) {
    const key = 'T' + keyOf(lang, [], inputs, code), hit = cacheGet(key);
    if (hit) return hit;
    const one = i => run(code, { stdin: inputs[i], signal, lang });
    let r = null;
    if (lang === 'kotlin') { if (inputs.length === 1 || !ktHasState(code)) r = await kotlin(code, inputs, signal, []); }
    else if (inputs.length > 1) { const src = javaBatch(prepare(code), inputs); if (src) { r = await java(src, '', signal); if (!r.offline) batchRuns(r, inputs.length); } }
    let res;
    if (r) {
      if (r.offline) return r;
      if (!r.built) return shape(r, null, lang);
      const results = r.runs.map(x => x && shape(r, x, lang));
      // un programma che chiama System.exit chiude anche le prove dopo: quelle si fanno una alla volta
      if (!r.stopped) await Promise.all(results.map(async (x, i) => { if (!x) { const y = await one(i); results[i] = y.offline ? null : y; } }));
      res = { built: true, provider: r.provider, results };
    } else {
      const first = await one(0);
      if (first.offline || !first.built) return first;
      const rest = await Promise.all(inputs.slice(1).map((_, i) => one(i + 1)));   // il servizio ha già il programma compilato
      const off = rest.find(x => x.offline); if (off) return off;
      res = { built: true, provider: first.provider, results: [first, ...rest] };
    }
    cacheSet(key, res);
    return res;
  }

  /** Prepara la connessione appena si apre un corso: il primo ▶ Esegui non deve aspettare DNS e TLS. */
  function warm(lang) {
    if (typeof document === 'undefined') return;
    const u = lang === 'kotlin' ? PLAY : 'https://godbolt.org';
    if (document.querySelector(`link[rel=preconnect][href="${u}"]`)) return;
    const l = document.createElement('link'); l.rel = 'preconnect'; l.href = u; l.crossOrigin = 'anonymous'; document.head.appendChild(l);
    if (lang === 'kotlin') playVersion().catch(() => { });
  }
  return { run, runTests, warm, explain, explainExc, prepare, wrapMain, javaBatch, batchRuns, cleanTrace, mainClassAt, ktMain, ktHasState, ktFiles, ktSource, diag };
})();
