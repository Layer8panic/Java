# Java Academy · da zero a esperto

Corso completo e interattivo di **Java in italiano**, che funziona nel browser senza installare nulla. Parte da chi non ha mai scritto una riga di codice e arriva fino alle applicazioni complete: oggetti, strutture dati, file, interfacce grafiche, database, web e app Android. Copre tutti gli argomenti del libro di testo *Syntax – Linguaggio Java* (Atlas, Tomo B), con spiegazioni, esempi ed esercizi originali.

Lezioni da **circa 20 minuti**, la durata di una sessione di attenzione piena: ogni lezione si completa in una seduta, e un timer propone una pausa di 5 minuti ogni 20.

È la versione Java della [C++ Academy](https://github.com/Layer8panic/CPP): stessa app, stesso tutor, stessa struttura.

## Il percorso

| # | Corso | Lezioni | Livello | Esecuzione del codice |
|---|---|---|---|---|
| 1 | Fondamenti | 31 | principiante assoluto | interprete Java didattico nel browser, tutor passo passo |
| 2 | Metodi e dati | 16 | base | JDK reale (javac + java) |
| 3 | Classi e oggetti | 14 | intermedio | JDK reale |
| 4 | Strutture di dati e file | 13 | avanzato | JDK reale |
| 5 | Interfacce grafiche ed eventi | 9 | avanzato | JDK reale (le finestre si compilano online e si aprono sul tuo computer) |
| 6 | Database, web e app | 7 | avanzato | JDK reale (JDBC si compila online; servlet, JSP e Android si leggono e si provano negli IDE) |

### Corrispondenza con il libro

| Capitolo del libro | Dove si trova |
|---|---|
| 1. Java: argomenti da riga di comando, operatori sui bit, ternario, javadoc, eccezioni, input con BufferedReader, strutture di controllo, array | Corso 1 (lezioni su eccezioni e BufferedReader), Corso 2 (argomenti, bit e ternario), Corso 3 (javadoc) |
| 2. Classi e oggetti: classi, costruttori, information hiding, ereditarietà, polimorfismo, classi astratte, interfacce, librerie | Corso 3 |
| 3. Strutture di dati e file: Vector, garbage collector, pila, coda, lista concatenata, albero binario, flussi, file di testo e strutturati, StringTokenizer, Collection framework | Corso 4 |
| 4. Interfacce grafiche: AWT, Swing, layout, componenti, JavaFX, editor visuali | Corso 5, modulo 1 e lezione su JavaFX |
| 5. Eventi: modello a delega, listener, adapter, MVC, Graphics | Corso 5, moduli 2 e 3 |
| 6. Database: SQL, JDBC, PreparedStatement, transazioni | Corso 6, modulo 1 (con il pattern DAO) |
| 7. Applicazioni web: HTTP, servlet, JSP | Corso 6, modulo 2 |
| 8-9. Android: activity, layout, eventi, ciclo di vita | Corso 6, modulo 3 |

Online il codice gira su una macchina senza schermo, senza rete e senza thread aggiuntivi: le finestre Swing e il disegno con Graphics si compilano ma non si aprono (l'app lo spiega e i passi guidati controllano che il codice compili). Per questo ogni lezione su grafica, database e web ha la parte di logica (eventi, modello MVC, query, HTTP, escape HTML, ciclo di vita) eseguibile e verificata da test.

Ogni lezione ha lo stesso ritmo: **capisci** (spiegazione breve con esempi eseguibili con un clic), **prova** (domande con spiegazione degli errori), **dimostra** (una sfida verificata da test automatici). Il Corso 1 ha in più un tutor che controlla ogni passo mentre scrivi e spiega gli errori in italiano.

### Il simulatore del Corso 1

Il Corso 1 gira su un **interprete Java scritto in JavaScript** (`js/interpreter.js`), che funziona anche offline. Si comporta come `javac` + JVM sul sottoinsieme del linguaggio usato nel corso:

- controlla i tipi come il compilatore vero: conversioni con perdita di dati (`int x = 3.5;`), variabili lette prima di avere un valore, `=` al posto di `==` in una condizione, codice irraggiungibile, `return` mancanti, costanti `final` modificate;
- esegue `System.out.print/println/printf`, `String.format`, `Scanner` (con la famosa trappola di `nextLine` dopo `nextInt`), `Math`, `Integer`, `Double`, `Character`, i metodi delle `String`, `switch` classico e con la freccia, tutti i cicli;
- stampa i numeri esattamente come Java (`10.0`, `1.0E7`, `0.1f`, overflow degli `int`, `long` a 64 bit, arrotondamento di `printf` HALF_UP);
- emula anche `==` tra `String`: un testo letto dalla tastiera è un oggetto nuovo, quindi `risposta == "si"` dà `false` come nel Java vero;
- le eccezioni (`ArithmeticException`, `InputMismatchException`, `StringIndexOutOfBoundsException`…) fermano il programma con la riga e la spiegazione in italiano.

I test confrontano l'interprete con il JDK vero: ogni soluzione del Corso 1 viene eseguita sia dall'interprete sia da `javac` + `java`, e gli output devono coincidere.

Dal Corso 2 il codice viene compilato ed eseguito da un vero **JDK 25** tramite [Compiler Explorer](https://godbolt.org) (con [Wandbox](https://wandbox.org) come riserva): gli errori di `javac` e le eccezioni vengono tradotti e spiegati in italiano, mostrando anche il messaggio originale.

## Funzionalità

- **👣 Passo passo** (Corso 1): il programma avanza una riga alla volta, la riga in esecuzione è evidenziata e il riquadro **Memoria** mostra le variabili come scatole, con i valori che cambiano;
- **ripasso lampo**: ogni lezione si apre con due domande delle lezioni precedenti (una recente e una più vecchia);
- **📘 dizionario** dei termini del corso, con ricerca;
- errori gestiti: virgolette «curve» della tastiera del telefono corrette da sole, input sbagliati spiegati, cicli infiniti fermati, compilatore online irraggiungibile o sovraccarico segnalato con un messaggio chiaro, dati salvati rovinati ripristinati;
- progressi, XP, livelli, badge per modulo e per corso, attestato stampabile per ogni corso;
- mappa di tutti i corsi; la prima lezione di ogni corso è sempre aperta;
- timer di attenzione da 20 minuti con pausa consigliata (disattivabile);
- tema chiaro/scuro, alto contrasto, testo ingrandibile, modalità leggibile per la dislessia, riduzione delle animazioni, piena navigazione da tastiera e screen reader;
- layout a schede per smartphone, barra dei simboli di Java sopra la tastiera;
- installabile come app (PWA) e utilizzabile offline per il Corso 1;
- argomenti da riga di comando nel riquadro dell'input (passati davvero a `main`);
- link diretti alle lezioni (`?c=c2&l=3`).

## Struttura del progetto

```text
index.html                 shell dell'app
css/app.css                stili (temi, accessibilità, layout responsive)
js/interpreter.js          interprete Java didattico (Corso 1)
js/remote.js               JDK reale online + spiegazioni degli errori e delle eccezioni in italiano
js/app.js                  app: tutor, editor, console, passo passo, ripasso, dizionario, progressi, timer
js/content/c1.js           lezioni del Corso 1 (passi guidati scritti a mano)
js/content/c2..cN.js       generati da content/ (non modificare a mano)
js/catalog.js              indice dei corsi (generato)
content/NN-corso/*.md      lezioni dei corsi dal 2 in poi, in Markdown
tools/build.mjs            Markdown -> JS, nessuna dipendenza
tools/test-c1.mjs          Corso 1: ogni passo guidato risolto con la sua soluzione + fuzz dell'interprete
tools/test-content.mjs     compila ed esegue ogni esempio e ogni soluzione con javac e java
docs/FORMATO-LEZIONI.md    come scrivere una lezione
sw.js, manifest.webmanifest  PWA e funzionamento offline
.github/workflows/ci.yml   CI: build + verifica di tutto il codice con JDK 21
```

## Sviluppo

Serve Node.js ≥ 18; per i test anche un JDK ≥ 21.

```text
npm run build    # rigenera i file dei corsi dopo aver modificato content/
npm test         # verifica: passi del Corso 1, fuzz dell'interprete, confronto interprete/JDK
                 # e compilazione + esecuzione con javac di tutti gli esempi dei corsi successivi
npm run serve    # http://localhost:8765
```

L'app è statica: si pubblica così com'è con GitHub Pages dopo `npm run build`.

## Privacy

I progressi restano nel browser (`localStorage`). Dal Corso 2, quando premi Esegui o Verifica, il codice dell'editor viene inviato a Compiler Explorer per la compilazione.
