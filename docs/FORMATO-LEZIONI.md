# Come si scrive una lezione

Le lezioni dal Corso 2 in poi sono file **Markdown** in `content/NN-nome-corso/`. Lo script `tools/build.mjs` le trasforma nei file `js/content/cN.js` caricati dall'app; `tools/test-content.mjs` compila con javac ogni esempio e ogni soluzione, li esegue con java e confronta gli output.

Ogni lezione è pensata per **una sessione di attenzione di circa 20 minuti**: 2–3 sezioni di spiegazione, 2–3 domande, una sfida finale.

## Struttura del corso

`content/NN-nome/course.json`:

```json
{
  "id": "c9", "title": "Titolo", "icon": "🧪", "level": "Avanzato",
  "desc": "Descrizione mostrata nella home.",
  "skills": ["competenze elencate sull'attestato"],
  "modules": [
    { "t": "Nome modulo", "icon": "🧩", "badge": "Nome badge", "files": ["01-lezione.md", "02-altra.md"] }
  ]
}
```

L'ordine dei file nel JSON è l'ordine delle lezioni. L'id di ogni lezione è generato (`c9-01`, `c9-02`…) a meno che non sia indicato nel front matter: **non cambiarlo** dopo la pubblicazione, perché i progressi degli studenti sono salvati per id. Le lezioni aggiunte a un corso già pubblicato devono avere un `id:` esplicito nel front matter (per esempio `id: c6-jsp`), altrimenti la numerazione automatica delle lezioni successive cambierebbe.

Un corso in Kotlin ha in più `"lang": "kotlin"`: l'editor diventa `Main.kt`, il pulsante ▶ usa il compilatore Kotlin e i test compilano esempi e soluzioni con `kotlinc` (blocchi ```` ```kotlin run ````, ```` ```kotlin starter ````, ```` ```kotlin solution ````).

## Struttura di una lezione

````markdown
---
title: Titolo della lezione
goal: Obiettivo in una frase.
minutes: 20
---

## Prima sezione
Testo in Markdown: **grassetto**, *corsivo*, `codice`, [link](https://...), elenchi, tabelle.

> Una nota (riquadro azzurro).
>! Un avvertimento (riquadro giallo).

```java run
// programma completo (public class Main { public static void main… }):
// compare il pulsante «▶ Prova nell'editor»
```

```output
output atteso dell'esempio precedente (mostrato e verificato dai test)
```

```java run stdin="riga 1\nriga 2"
// esempio che legge input con lo Scanner
```

```java run noverify
// esempio non deterministico (thread, tempi, numeri casuali): viene solo compilato
```

```java run errore
// esempio che termina apposta con un'eccezione: l'output viene verificato, ma l'app lo lancia sempre online
```

```java
// codice solo da leggere (non compilato)
```

```java editor
// codice caricato nell'editor quando lo studente arriva a questa sezione
```

:::quiz
? Testo della domanda (si può includere un blocco ```java)
- risposta sbagliata
  ! spiegazione mostrata se lo studente sceglie questa risposta
+ risposta giusta (una sola)
- altra risposta sbagliata
> spiegazione mostrata dopo la risposta giusta
:::

:::run
Consegna di un passo «esegui e osserva».
input: 150\n40
expect: testo che deve comparire nell'output
:::

:::lessico
- **Termine italiano** (termine inglese): spiegazione in una frase, da scrivere dopo che l'argomento è stato spiegato.
- **Altro termine** (other term): un'altra spiegazione.
:::

:::sfida
Consegna della sfida finale.

```java starter
// codice di partenza (può anche non compilare)
```

```test
input riga 1
input riga 2
>>>
output atteso
```

```test
>>>
output atteso con input vuoto
```

hint: primo suggerimento
hint: secondo suggerimento

```java solution
// soluzione completa: viene compilata ed eseguita su tutti i test
```
:::

:::recap
- punto 1 del riepilogo
- punto 2
:::
````

## Il linguaggio tecnico

Ogni lezione ha almeno una scheda `:::lessico` (la build si ferma se manca): va messa **dopo** la spiegazione dell'argomento, perché prima si capisce con parole semplici e poi si impara il nome preciso. Ogni riga ha il termine in grassetto, il termine inglese tra parentesi e una spiegazione di almeno 15 caratteri; nella stessa lezione un termine non si ripete. Il termine deve comparire nel testo della sezione (anche al plurale): lì l'app lo trasforma in un pulsante che mostra la definizione. A fine lezione tutti i termini compaiono in un'unica scheda, il ripasso lampo della lezione successiva ne chiede uno, e il dizionario 📘 li raccoglie tutti. Se un termine non compare nel testo, l'app aggiunge da sola una riga «In gergo tecnico» alla sezione più vicina, ma è meglio nominarlo nella spiegazione.

Se una spiegazione è seguita da una domanda o da un esercizio della stessa sezione, l'app li mostra insieme, senza il pulsante «Ho capito»: conviene quindi chiudere ogni sezione con una verifica. Una lezione ha di solito tre sezioni.

La riga `input:` di un passo `:::run` è l'input da tastiera usato da «Fallo per me» e dai test (`\n` separa le righe); `args:` sono gli argomenti da riga di comando (`args: Ada 16 "Reggio Emilia"`).

## Note su Java

Ogni esempio eseguibile è un programma completo. La classe con `main` può chiamarsi come si vuole e può essere `public`: prima di compilare, sia l'app sia i test tolgono `public` dalle classi di primo livello, così il nome del file non conta. I test usano JDK 21, l'app online JDK 25: nelle lezioni si usa solo ciò che esiste già in Java 21 (le novità successive vanno in esempi `noverify` o in blocchi solo da leggere).

## Verifica

```text
npm run build     # rigenera js/catalog.js e js/content/*.js
npm test          # compila ed esegue tutto (serve un JDK >= 21)
```

Un esempio `java run` seguito dal suo blocco `output` è «verificato»: se lo studente lo lancia senza modificarlo, l'app mostra subito quell'output senza andare in rete. Per questo i test controllano che l'esempio finisca senza errori.

I test riproducono le condizioni del compilatore online: sistema in ASCII (`LC_ALL=C`), stack di 136 KB, tutte le prove di una sfida in un colpo solo. I programmi Kotlin vengono compilati tutti insieme con un solo avvio di `kotlinc`.

Il confronto degli output ignora gli spazi a fine riga e le righe vuote finali. Ogni esecuzione dei test avviene in una cartella vuota tutta sua dentro `.cache/run` (come online), quindi i programmi che scrivono file devono crearli e rileggerli nella stessa esecuzione.

## Note sui passi «esegui»

Quando la consegna contiene **▶ Prova nell'editor**, l'app la trasforma in un pulsante che carica l'**ultimo esempio eseguibile scritto prima del passo**, nella stessa sezione. Se nella sezione non ce n'è nessuno la build si ferma. Finché lo studente non lo modifica, l'app gli ricorda che quello è solo il punto di partenza.

L'app mostra tutta la spiegazione di una sezione e poi i suoi esercizi, quindi dopo una domanda o un passo «esegui» non si può scrivere altro testo: la build si ferma e chiede di spostarlo prima, o di aprire una nuova sezione `##`.

Se il passo chiede di modificare l'esempio, scrivi dentro il blocco `:::run` la versione modificata in un blocco ```` ```java solution ````: è quella che carica «Fallo per me», e i test verificano che il suo output contenga `expect`. Altrimenti il pulsante «Fallo per me» di un passo `:::run` carica nell'editor l'esempio `java run` della **stessa sezione** il cui output contiene il testo di `expect` (o l'ultimo esempio della sezione) e lo esegue. Metti quindi sempre l'esempio giusto prima del blocco `:::run`: se nessun esempio della sezione stampa il testo di `expect` la build si ferma, perché il passo non si potrebbe completare con «Fallo per me».

Per i programmi grafici (Swing, Graphics) che online non possono aprire finestre usa al posto di `expect` la riga `compila: testo`: il passo è superato quando javac accetta il codice e il codice contiene `testo` (che può mancare; spazi e maiuscole non contano). Gli esempi grafici si scrivono come ```` ```java run noverify ````: i test li compilano senza eseguirli. Il codice che richiede librerie esterne al JDK (JavaFX, Jakarta Servlet, Android) va in blocchi ```` ```java ```` solo da leggere.

Il ripasso lampo all'inizio di ogni lezione riusa le domande `:::quiz` delle lezioni precedenti: scrivi domande che si capiscono anche da sole (evita «E se…», «il programma qui sopra», ecc., che vengono escluse dal ripasso). Se una domanda parla per forza di un esempio della sua lezione, comincia la riga con `?*` invece di `?`: resta lì e il ripasso non la ripropone.

