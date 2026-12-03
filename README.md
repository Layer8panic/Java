# Java Academy · da zero a esperto

Corso completo e interattivo di **Java in italiano**, che funziona nel browser senza installare nulla. Parte da chi non ha mai scritto una riga di codice e arriva fino al livello esperto: oggetti, collezioni, stream, generics, concorrenza, JVM e Java moderno.

Lezioni da **circa 20 minuti**, la durata di una sessione di attenzione piena: ogni lezione si completa in una seduta, e un timer propone una pausa di 5 minuti ogni 20.

È la versione Java della [C++ Academy](https://github.com/Layer8panic/CPP): stessa app, stesso tutor, stessa struttura.

## Il percorso

| # | Corso | Lezioni | Livello | Esecuzione del codice |
|---|---|---|---|---|
| 1 | Fondamenti | 29 | principiante assoluto | interprete Java didattico nel browser, tutor passo passo |
| 2 | Metodi e dati | 14 | base | JDK reale (javac + java) |

I corsi successivi (programmazione a oggetti, eccezioni e file, collezioni e algoritmi, Java moderno e professionale, avanzato, esperto) seguono lo stesso formato e si aggiungono come cartelle in `content/`.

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
