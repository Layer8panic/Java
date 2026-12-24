# Java Academy · da zero a esperto

Corso completo e interattivo di **Java in italiano**, che funziona nel browser senza installare nulla. Parte da chi non ha mai scritto una riga di codice e arriva fino alle applicazioni complete: oggetti, strutture dati, file, interfacce grafiche, database, web, app Android e il linguaggio Kotlin. Copre tutti gli argomenti del libro di testo *Syntax – Linguaggio Java* (Atlas, Tomo B), con spiegazioni, esempi ed esercizi originali.

Lezioni da **circa 20 minuti**, la durata di una sessione di attenzione piena: ogni lezione si completa in una seduta, e un timer propone una pausa di 5 minuti ogni 20.

È la versione Java della [C++ Academy](https://github.com/Layer8panic/CPP): stessa app, stesso tutor, stessa struttura.

## Il percorso

| # | Corso | Lezioni | Livello | Esecuzione del codice |
|---|---|---|---|---|
| 1 | Fondamenti | 31 | principiante assoluto | interprete Java didattico nel browser, tutor passo passo |
| 2 | Linguaggio, metodi e dati | 19 | base | JDK reale (javac + java) |
| 3 | Classi e oggetti | 14 | intermedio | JDK reale |
| 4 | Strutture di dati e file | 14 | avanzato | JDK reale |
| 5 | Interfacce grafiche ed eventi | 14 | avanzato | JDK reale (le finestre si compilano online e si aprono sul tuo computer) |
| 6 | Database e applicazioni web | 11 | avanzato | JDK reale (JDBC, XML e la logica web si eseguono online; servlet e JSP si leggono e si provano con Tomcat) |
| 7 | App Android | 10 | avanzato | JDK reale per la logica delle app; il codice Android si prova in Android Studio |
| 8 | Linguaggio Kotlin | 8 | avanzato | compilatore Kotlin reale (kotlinc) |

### Corrispondenza con il libro

| Capitolo del libro | Dove si trova |
|---|---|
| 1. Linguaggio Java: ambiente e JVM, identificatori e parole chiave, tipi, casting, operatori, output e input (Scanner, BufferedReader, Console), argomenti da riga di comando, bit e ternario, eccezioni, strutture di controllo, array, complessità | Corso 1 e Corso 2 (modulo «Java più da vicino»), javadoc nel Corso 3 |
| 2. Classi e oggetti: classi e UML, costruttori, riferimenti, static e singleton, information hiding, ereditarietà, Object e final, polimorfismo e collegamento dinamico, classi astratte, interfacce, librerie, stringhe | Corso 3 |
| 3. Strutture di dati e file: Vector, garbage collector, pila e Stack, coda e Queue, lista concatenata, albero binario, Collection framework e iteratori, hash table, flussi, file di testo, strutturati e ad accesso casuale, file e cartelle, StringTokenizer | Corso 4 |
| 4. Interfacce grafiche: interfaccia per l'utente, AWT e Swing, NetBeans, componenti, layout, ScrollPane e TabbedPane, Canvas, JavaFX | Corso 5, modulo 1 e lezioni su grafica e JavaFX |
| 5. Programmazione guidata dagli eventi: eventi e listener, finestre di dialogo, menu, JList, JTree, JTable, drag and drop, grafica 2D, immagini e suoni, MVC | Corso 5, moduli 2 e 3 |
| 6. Accesso ai database con JDBC: richiami di SQL, driver (anche Access), connessione, inserimento, cancellazione, aggiornamento, parametri e SQL injection, interrogazioni, metadati | Corso 6, modulo 1 (con il pattern DAO) |
| 7. Servlet e pagine JSP: client/server, server web e sua estensione, HTTP, servlet, moduli, sessioni, database in rete, JSP (tag, scriptlet, attivazione, parametri, database), XML e JSON, Tomcat e pacchetti WAR | Corso 6, modulo 2 |
| 8. Android e ambiente di sviluppo: informatica mobile, Android Studio, emulatori, prima app, componenti, strings.xml, messaggi, localizzazione, Activity e ciclo di vita | Corso 7, modulo 1 |
| 9. App per l'informatica mobile: ListView e Adapter, contatti e permessi, menu e file, condivisione, distribuzione, geolocalizzazione, smartwatch | Corso 7, modulo 2 |
| 10. Linguaggio Kotlin: sintassi, variabili, valori nulli, funzioni, controllo e array, liste e mappe, classi ed ereditarietà, app Android in Kotlin | Corso 8 |

Online il codice gira su una macchina senza schermo, senza rete e senza thread aggiuntivi: le finestre Swing e il disegno con Graphics si compilano ma non si aprono (l'app lo spiega e i passi guidati controllano che il codice compili). Per questo ogni lezione su grafica, database e web ha la parte di logica (eventi, modello MVC, query, HTTP, escape HTML, ciclo di vita) eseguibile e verificata da test.

Ogni lezione ha lo stesso ritmo: **capisci** (spiegazione breve con esempi eseguibili con un clic), **prova** (domande con spiegazione degli errori), **impara i termini** (le parole tecniche sono evidenziate nel testo: si toccano per leggerne la definizione; a fine lezione una scheda le riassume e il ripasso lampo della lezione dopo le richiede), **dimostra** (una sfida verificata da test automatici). Il Corso 1 ha in più un tutor che controlla ogni passo mentre scrivi e spiega gli errori in italiano.

### Il simulatore del Corso 1

Il Corso 1 gira su un **interprete Java scritto in JavaScript** (`js/interpreter.js`), che funziona anche offline. Si comporta come `javac` + JVM sul sottoinsieme del linguaggio usato nel corso:

- controlla i tipi come il compilatore vero: conversioni con perdita di dati (`int x = 3.5;`), variabili lette prima di avere un valore, `=` al posto di `==` in una condizione, codice irraggiungibile, `return` mancanti, costanti `final` modificate;
- esegue `System.out.print/println/printf`, `String.format`, `Scanner` (con la famosa trappola di `nextLine` dopo `nextInt`), `Math`, `Integer`, `Double`, `Character`, i metodi delle `String`, `switch` classico e con la freccia, tutti i cicli;
- stampa i numeri esattamente come Java (`10.0`, `1.0E7`, `0.1f`, overflow degli `int`, `long` a 64 bit, arrotondamento di `printf` HALF_UP);
- emula anche `==` tra `String`: un testo letto dalla tastiera è un oggetto nuovo, quindi `risposta == "si"` dà `false` come nel Java vero;
- le eccezioni (`ArithmeticException`, `InputMismatchException`, `StringIndexOutOfBoundsException`…) fermano il programma con la riga e la spiegazione in italiano.

I test confrontano l'interprete con il JDK vero: ogni soluzione del Corso 1 viene eseguita sia dall'interprete sia da `javac` + `java`, e gli output devono coincidere.

### Il compilatore online

Dal Corso 2 il codice viene compilato ed eseguito da un vero **JDK 25** tramite [Compiler Explorer](https://godbolt.org), con [Wandbox](https://wandbox.org) come riserva; nel Corso 8 dal compilatore **Kotlin** del [Kotlin Playground](https://play.kotlinlang.org) di JetBrains, con Compiler Explorer come riserva. Gli errori del compilatore e le eccezioni vengono tradotti e spiegati in italiano, mostrando anche il messaggio originale.

- `javac` parte con opzioni che dimezzano il suo tempo di avvio: un programma nuovo risponde in circa un secondo e mezzo (prima due e mezzo), uno Kotlin in uno o due secondi (prima dieci o più);
- «Verifica la soluzione» manda **una sola richiesta** per tutti i test della sfida: il programma viene compilato una volta e avviato da capo per ogni input. Utile anche quando un'intera classe lavora dietro lo stesso indirizzo di rete;
- se il servizio principale dà errore o tarda, parte da solo quello di riserva;
- gli esempi delle lezioni lanciati senza modifiche mostrano subito il loro output, che è già stato verificato con il JDK dai test: funzionano anche senza rete.

## Funzionalità

- **👣 Passo passo** (Corso 1): il programma avanza una riga alla volta, la riga in esecuzione è evidenziata e il riquadro **Memoria** mostra le variabili come scatole, con i valori che cambiano;
- **ripasso lampo**: ogni lezione si apre con una domanda su una lezione precedente, a turno sul linguaggio tecnico o sul codice;
- **📘 dizionario** dei termini del corso, con ricerca: raccoglie anche tutte le schede del linguaggio tecnico, con il termine inglese e la lezione in cui compare;
- errori gestiti: virgolette «curve» della tastiera del telefono corrette da sole, input sbagliati spiegati, cicli infiniti fermati, compilatore online irraggiungibile o sovraccarico segnalato con un messaggio chiaro, dati salvati rovinati ripristinati;
- progressi, XP, livelli, badge per modulo e per corso, attestato stampabile per ogni corso;
- mappa di tutti i corsi; la prima lezione di ogni corso è sempre aperta;
- timer di attenzione da 20 minuti con pausa consigliata (disattivabile);
- tema chiaro/scuro, alto contrasto, testo ingrandibile, modalità leggibile per la dislessia, riduzione delle animazioni, piena navigazione da tastiera e screen reader;
- layout a schede per smartphone, barra dei simboli di Java sopra la tastiera;
- veloce anche su rete mobile: all'apertura si scaricano circa 50 KB, il resto arriva quando serve;
- installabile come app (PWA): offline funzionano il Corso 1, le spiegazioni e gli esempi di tutti gli altri; dopo un aggiornamento si scaricano solo i file cambiati;
- argomenti da riga di comando nel riquadro dell'input (passati davvero a `main`);
- link diretti alle lezioni (`?c=c2&l=3`): aprono quella lezione anche se le precedenti non sono state completate, comodi per assegnare i compiti.

## Struttura del progetto

```text
index.html                 shell dell'app
css/app.css                stili (temi, accessibilità, layout responsive)
js/interpreter.js          interprete Java didattico (Corso 1)
js/remote.js               JDK e Kotlin reali online + spiegazioni degli errori e delle eccezioni in italiano
js/app.js                  app: tutor, editor, console, passo passo, ripasso, dizionario, progressi, timer
js/content/c1.js           lezioni del Corso 1 (passi guidati scritti a mano)
js/content/c2..cN.js       generati da content/ (non modificare a mano)
js/catalog.js              indice dei corsi (generato)
js/dizionario.js           termini del dizionario, scaricato solo quando si apre (generato)
content/NN-corso/*.md      lezioni dei corsi dal 2 in poi, in Markdown
content/glossario.json     voci di base del dizionario
tools/build.mjs            Markdown -> JS, nessuna dipendenza
tools/test-c1.mjs          Corso 1: ogni passo guidato risolto con la sua soluzione + fuzz dell'interprete
tools/test-content.mjs     compila ed esegue ogni esempio e ogni soluzione con javac e java
docs/FORMATO-LEZIONI.md    come scrivere una lezione
sw.js, manifest.webmanifest  PWA e funzionamento offline (l'elenco dei file con le impronte è scritto dalla build)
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

I progressi restano nel browser (`localStorage`). Dal Corso 2, quando premi Esegui o Verifica, il codice dell'editor e l'input vengono inviati a Compiler Explorer (o a Wandbox, la riserva) per la compilazione; nel Corso 8 al Kotlin Playground di JetBrains. Non viene inviato nient'altro: né nome, né progressi.
