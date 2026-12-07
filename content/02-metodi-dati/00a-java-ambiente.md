---
id: c2-java
title: Java, l'ambiente di sviluppo e le fasi di un programma
goal: Conoscere le caratteristiche di Java, gli strumenti per programmare e le fasi con cui nasce un programma.
minutes: 20
---

## Benvenuto nel Corso 2
Da qui in avanti il tuo codice viene compilato da un **vero compilatore Java** (`javac` del JDK 25) ed eseguito da una vera JVM, gli stessi che useresti sul tuo computer. Due differenze rispetto al Corso 1:

- premi **▶ Esegui** quando vuoi compilare: il controllo non avviene più mentre scrivi;
- se il programma legge dati con lo `Scanner`, scrivili **prima** nel riquadro **⌨️ Input del programma**, una riga per valore.

Gli errori di `javac` sono in inglese: l'app li traduce e li spiega in italiano, ma ti mostra anche il messaggio originale. Imparare a leggerli è un'abilità da professionista.

Il primo modulo riprende il linguaggio dal Corso 1 e lo completa: tutti i tipi, tutte le conversioni, tutti gli operatori, input e output al completo.

:::quiz
? Dal Corso 2, quando il programma usa lo Scanner, dove si scrivono i dati?
- Nella console mentre il programma gira
  ! Il compilatore online esegue il programma tutto in una volta: l'input va preparato prima.
+ Nel riquadro «Input del programma», prima di premere Esegui
- Direttamente nel codice, dopo `nextInt()`
> Il JDK online riceve programma e input insieme, poi restituisce l'output.
:::

## Le caratteristiche di Java
Java è nato nel 1995 alla Sun Microsystems (oggi fa parte di Oracle), da un gruppo guidato da James Gosling. Oggi è uno dei linguaggi più usati al mondo: gira sui server delle banche, nelle app Android, nei programmi aziendali. I motivi stanno in poche caratteristiche:

| Caratteristica | Che cosa vuol dire, in pratica |
|---|---|
| **orientato agli oggetti** | il programma è fatto di oggetti che collaborano (lo vedrai a fondo nel Corso 3) |
| **portabile** | lo stesso programma compilato gira su Windows, macOS, Linux senza modifiche |
| **memoria gestita da sola** | gli oggetti che non servono più vengono eliminati in automatico dal *garbage collector* |
| **robusto** | controlla i tipi già durante la compilazione e gestisce gli errori con le eccezioni |
| **sicuro** | il programma gira dentro la JVM, che controlla che cosa può fare |
| **ricco di librerie** | migliaia di classi pronte: testi, date, file, rete, grafica, database |

La portabilità nasce da come funziona la compilazione:

```text
 Main.java ──javac──▶ Main.class (bytecode) ──▶ JVM di Windows
                                            ──▶ JVM di macOS
                                            ──▶ JVM di Linux
```

`javac` non produce istruzioni per un processore preciso, ma **bytecode**: un codice intermedio che ogni **JVM** (*Java Virtual Machine*) sa eseguire. Il motto è *write once, run anywhere*: scrivi una volta, esegui ovunque.

:::quiz
? Perché lo stesso file `.class` funziona su sistemi operativi diversi?
- Perché javac produce una versione diversa per ogni sistema
+ Perché contiene bytecode, eseguito dalla JVM installata su ogni sistema
- Perché Java non ha bisogno di essere compilato
> La parte che cambia da un sistema all'altro è la JVM, non il programma.
:::

:::lessico
- **Portabilità** (portability): la proprietà di un programma di funzionare su sistemi diversi senza essere modificato.
- **Bytecode** (bytecode): il codice intermedio contenuto nei file `.class`, uguale per tutti i sistemi.
- **Macchina virtuale** (virtual machine): un programma che si comporta come un computer e ne esegue le istruzioni; per Java è la JVM.
- **Garbage collector** (garbage collector): la parte della JVM che libera la memoria degli oggetti non più usati.
:::

## L'ambiente di programmazione
Per programmare in Java servono tre cose che spesso si confondono:

| Sigla | Nome | Contiene | Serve a |
|---|---|---|---|
| **JVM** | Java Virtual Machine | la macchina virtuale | eseguire il bytecode |
| **JRE** | Java Runtime Environment | JVM + librerie standard | far girare programmi già pronti |
| **JDK** | Java Development Kit | JRE + strumenti di sviluppo | **scrivere** programmi |

Gli strumenti principali del JDK, tutti da riga di comando:

| Comando | Che cosa fa |
|---|---|
| `javac` | compila i file `.java` in `.class` |
| `java` | avvia la JVM ed esegue un programma |
| `javadoc` | genera la documentazione HTML dai commenti `/** */` |
| `jar` | impacchetta più classi in un unico file `.jar` |
| `jshell` | prova istruzioni al volo, senza classe né `main` |

Le **librerie** (le classi pronte di Java) sono raggruppate in **package**: `java.lang` (String, Math, System), `java.util` (Scanner, ArrayList), `java.io` (file)… L'insieme delle classi e dei metodi che puoi usare si chiama **API**.

Nei progetti veri si usa un **IDE** (*Integrated Development Environment*), un programma che mette insieme editor, compilatore, esecuzione e debugger. I più diffusi per Java sono **IntelliJ IDEA**, **Eclipse**, **NetBeans** e **Visual Studio Code**. Tutti offrono il completamento automatico, segnalano gli errori mentre scrivi e permettono di eseguire passo passo.

:::quiz
? Sul computer della scuola vuoi scrivere e compilare programmi Java. Che cosa devi installare?
- Solo la JVM
- Solo il JRE
+ Il JDK
> Il JDK contiene il compilatore javac; il JRE serve solo a eseguire programmi già compilati.
:::

:::lessico
- **JDK** (Java Development Kit): il pacchetto per sviluppare: compilatore, JVM, librerie e strumenti.
- **JRE** (Java Runtime Environment): l'ambiente per eseguire programmi Java già compilati, senza strumenti di sviluppo.
- **IDE** (Integrated Development Environment): un programma che riunisce editor, compilatore, esecuzione e debugger.
- **API** (Application Programming Interface): l'insieme delle classi e dei metodi messi a disposizione da una libreria.
- **Package** (package): un gruppo di classi con un nome comune, come `java.util`.
:::

## Struttura di un programma e fasi di sviluppo
Ogni programma Java ha la stessa struttura, dall'esterno verso l'interno:

```text
package scuola;                 ← (facoltativo) il package a cui appartiene la classe
import java.util.Scanner;       ← le classi di libreria da usare
public class Main {             ← la classe: il contenitore del codice
    static final int MAX = 10;  ← attributi e costanti della classe
    static int doppio(int x) {  ← altri metodi
        return x * 2;
    }
    public static void main(String[] args) {   ← il punto di partenza
        ...
    }
}
```

```java run
import java.util.Arrays;

public class Main {
    static final int MAX = 3;

    static int doppio(int x) {
        return x * 2;
    }

    public static void main(String[] args) {
        int[] v = new int[MAX];
        for (int i = 0; i < MAX; i++) {
            v[i] = doppio(i + 1);
        }
        System.out.println(Arrays.toString(v));
    }
}
```

```output
[2, 4, 6]
```

Un programma non nasce scrivendo codice. Passa per una serie di **fasi**:

1. **Analisi**: capire il problema. Quali dati entrano, quali risultati devono uscire, quali vincoli ci sono.
2. **Progettazione**: scrivere l'algoritmo (a parole, in pseudocodice o con un diagramma di flusso) e scegliere le classi.
3. **Codifica**: tradurre l'algoritmo in Java con l'editor.
4. **Compilazione**: `javac` controlla e traduce; si correggono gli errori di sintassi.
5. **Esecuzione e test**: si prova il programma con dati scelti apposta, compresi i casi limite e i dati sbagliati.
6. **Debug**: si cercano e correggono gli errori trovati nei test, poi si ricompila.
7. **Documentazione**: commenti, javadoc e manuale per chi userà o modificherà il programma.
8. **Manutenzione**: correzioni e miglioramenti dopo la consegna.

> Le fasi 3-6 si ripetono a ciclo molte volte: si scrive un pezzo, si compila, si prova, si corregge.

:::run
Premi **▶ Prova nell'editor** sull'esempio e cambia `MAX` in 5: l'array diventa più lungo senza toccare il resto del codice.
expect: [2, 4, 6, 8, 10]

```java solution
import java.util.Arrays;

public class Main {
    static final int MAX = 5;

    static int doppio(int x) {
        return x * 2;
    }

    public static void main(String[] args) {
        int[] v = new int[MAX];
        for (int i = 0; i < MAX; i++) {
            v[i] = doppio(i + 1);
        }
        System.out.println(Arrays.toString(v));
    }
}
```
:::

:::lessico
- **Analisi** (requirements analysis): la fase in cui si capiscono i dati in ingresso, i risultati attesi e i vincoli del problema.
- **Pseudocodice** (pseudocode): l'algoritmo scritto in linguaggio quasi naturale, prima di tradurlo in un linguaggio di programmazione.
- **Codifica** (coding): la traduzione dell'algoritmo nelle istruzioni di un linguaggio.
- **Manutenzione** (maintenance): le correzioni e i miglioramenti fatti a un programma dopo che è stato consegnato.
:::

## Sfida
:::sfida
Uno strumento da programmatori: leggi un sorgente Java riga per riga fino alla riga `FINE` e conta le righe **vuote** (solo spazi), le righe di **commento** e le righe di **codice**. Una riga è di commento se, tolti gli spazi, inizia con `//`, oppure se si trova dentro un commento `/* … */` (comprese le righe dove il commento si apre e si chiude). Per semplicità i commenti a blocco occupano righe intere.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int vuote = 0, commenti = 0, codice = 0;
        boolean dentroBlocco = false;
        String riga = in.nextLine();
        while (!riga.equals("FINE")) {
            String t = riga.trim();
            // classifica la riga
            riga = in.nextLine();
        }
        System.out.println("Codice: " + codice);
        System.out.println("Commenti: " + commenti);
        System.out.println("Vuote: " + vuote);
    }
}
```

```test
/**
 * Programma di prova
 */
public class Prova {

    // stampa un saluto
    public static void main(String[] args) {
        System.out.println("Ciao");
    }
}
FINE
>>>
Codice: 5
Commenti: 4
Vuote: 1
```

```test
/* una riga sola */
int x = 1;

FINE
>>>
Codice: 1
Commenti: 1
Vuote: 1
```

hint: Controlla nell'ordine: se sei `dentroBlocco` è un commento (e se la riga contiene `*/` esci dal blocco); se `t.isEmpty()` è vuota; se inizia con `//` è un commento; se inizia con `/*` è un commento e, se non contiene anche `*/`, entri nel blocco.
hint: Tutto il resto è codice.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int vuote = 0, commenti = 0, codice = 0;
        boolean dentroBlocco = false;
        String riga = in.nextLine();
        while (!riga.equals("FINE")) {
            String t = riga.trim();
            if (dentroBlocco) {
                commenti++;
                if (t.contains("*/")) {
                    dentroBlocco = false;
                }
            } else if (t.isEmpty()) {
                vuote++;
            } else if (t.startsWith("//")) {
                commenti++;
            } else if (t.startsWith("/*")) {
                commenti++;
                if (!t.contains("*/")) {
                    dentroBlocco = true;
                }
            } else {
                codice++;
            }
            riga = in.nextLine();
        }
        System.out.println("Codice: " + codice);
        System.out.println("Commenti: " + commenti);
        System.out.println("Vuote: " + vuote);
    }
}
```
:::

:::recap
- Java è orientato agli oggetti, portabile grazie a bytecode e JVM, robusto e ricco di librerie.
- JVM esegue, JRE serve per eseguire, JDK serve per sviluppare (javac, java, javadoc, jar, jshell).
- Un IDE (IntelliJ IDEA, Eclipse, NetBeans, VS Code) riunisce editor, compilatore e debugger.
- Struttura: package, import, classe, attributi, metodi, main.
- Fasi: analisi, progettazione, codifica, compilazione, test, debug, documentazione, manutenzione.
:::
