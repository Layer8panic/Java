---
id: c4-10
title: I flussi di input e output
goal: Capire i flussi di byte e di caratteri, i buffer e le classi principali di java.io.
minutes: 20
---

## Che cos'è un flusso
In Java ogni scambio di dati con l'esterno passa da un **flusso** (*stream*): una sequenza di dati che scorre da una **sorgente** (tastiera, file, rete) verso il programma, oppure dal programma verso una **destinazione** (schermo, file). Il programma legge o scrive un pezzo alla volta, senza sapere che cosa c'è dall'altra parte.

Le classi di `java.io` sono divise in due famiglie: il **flusso di caratteri** per il testo e il **flusso di byte** per i dati binari, come le immagini:

| | Input | Output | Unità |
|---|---|---|---|
| flussi di **byte** | `InputStream` | `OutputStream` | byte (immagini, dati binari) |
| flussi di **caratteri** | `Reader` | `Writer` | char (testo, con la codifica UTF-8) |

`System.in` è un `InputStream`, `System.out` un `PrintStream`: li usi dal primo giorno.

:::quiz
? Devi copiare una foto da una cartella a un'altra. Quale famiglia di flussi usi?
- `Reader` e `Writer`
  ! Proverebbero a leggere i byte come se fossero lettere, e la foto si rovinerebbe.
+ `InputStream` e `OutputStream`
- È uguale, un file è un file
> Una foto è una sequenza di byte, non un testo: va copiata byte per byte, senza interpretarla.
:::

## Flussi «a strati»
Le classi si **combinano**, secondo lo schema del **decoratore**: un flusso base si collega alla sorgente, altri flussi intorno aggiungono funzioni. È lo schema che hai già visto con `new BufferedReader(new InputStreamReader(System.in))`:

```text
 file ──▶ FileReader ──▶ BufferedReader ──▶ programma
          (caratteri)     (buffer, readLine)
```

| Classe | Aggiunge |
|---|---|
| `FileReader` / `FileWriter` | collegamento a un file di testo |
| `BufferedReader` / `BufferedWriter` | un buffer in memoria: meno accessi al disco, `readLine()` |
| `PrintWriter` | `print`, `println`, `printf` come System.out |
| `FileInputStream` / `FileOutputStream` | collegamento a un file di byte |
| `DataInputStream` / `DataOutputStream` | leggere e scrivere `int`, `double`, `String`… in binario |
| `ObjectInputStream` / `ObjectOutputStream` | leggere e scrivere oggetti interi |

> Il **buffer** è un'area di memoria che raccoglie i dati e li trasferisce a blocchi. Scrivere un carattere alla volta direttamente sul disco sarebbe lentissimo.

:::quiz
? Per scrivere righe di testo in un file con println, quale combinazione è corretta?
+ new PrintWriter(new FileWriter("a.txt"))
- new PrintWriter(new FileInputStream("a.txt"))
- new BufferedReader(new FileWriter("a.txt"))
> FileWriter apre il file in scrittura come caratteri, PrintWriter aggiunge println.
:::

## Scrivere e rileggere un file di testo
```java run
import java.io.*;

public class Main {
    public static void main(String[] args) {
        try (PrintWriter out = new PrintWriter(new BufferedWriter(new FileWriter("tabellina.txt")))) {
            for (int i = 1; i <= 5; i++) {
                out.printf("7 x %d = %d%n", i, 7 * i);
            }
        } catch (IOException e) {
            System.out.println("Errore in scrittura: " + e.getMessage());
            return;
        }

        int righe = 0;
        try (BufferedReader in = new BufferedReader(new FileReader("tabellina.txt"))) {
            String riga;
            while ((riga = in.readLine()) != null) {   // null = fine del file
                righe++;
                System.out.println(righe + ": " + riga);
            }
        } catch (IOException e) {
            System.out.println("Errore in lettura: " + e.getMessage());
        }

        File f = new File("tabellina.txt");
        System.out.println(f.getName() + " esiste: " + f.exists() + ", byte: " + f.length());
    }
}
```

```output
1: 7 x 1 = 7
2: 7 x 2 = 14
3: 7 x 3 = 21
4: 7 x 4 = 28
5: 7 x 5 = 35
tabellina.txt esiste: true, byte: 54
```

> 54 byte su Linux, dove l'a capo è un solo carattere (`\n`). Su Windows `%n` scrive due caratteri (`\r\n`) e i byte diventano 59.

>! Se dimentichi di chiudere un writer, il buffer potrebbe non essere mai scritto sul disco e il file resta vuoto. Con try-with-resources la chiusura è automatica.

`new FileWriter("f.txt")` **sovrascrive** il file; `new FileWriter("f.txt", true)` scrive **in coda** (*append*).

> I file creati qui stanno sul server di Compiler Explorer e spariscono dopo l'esecuzione. Sul tuo computer finiscono nella cartella da cui lanci il programma.

:::run
Premi **▶ Prova nell'editor** e, dopo la lettura, riapri il file in modalità append (`new FileWriter("tabellina.txt", true)`) per aggiungere `fine`. Poi stampa la nuova lunghezza.
expect: byte: 59

```java solution
import java.io.*;

public class Main {
    public static void main(String[] args) {
        try (PrintWriter out = new PrintWriter(new BufferedWriter(new FileWriter("tabellina.txt")))) {
            for (int i = 1; i <= 5; i++) {
                out.printf("7 x %d = %d%n", i, 7 * i);
            }
        } catch (IOException e) {
            System.out.println("Errore in scrittura: " + e.getMessage());
            return;
        }
        try (PrintWriter out = new PrintWriter(new FileWriter("tabellina.txt", true))) {
            out.println("fine");
        } catch (IOException e) {
            System.out.println("Errore: " + e.getMessage());
        }
        File f = new File("tabellina.txt");
        System.out.println("byte: " + f.length());
    }
}
```
:::

:::lessico
- **Flusso** (stream): una sequenza di dati che scorre da una sorgente a una destinazione, letta o scritta in ordine.
- **Flusso di caratteri** (character stream): un flusso che tratta testo, gestito da classi come Reader e Writer.
- **Flusso di byte** (byte stream): un flusso che tratta dati binari, gestito da InputStream e OutputStream.
- **Buffer** (buffer): una zona di memoria che raccoglie i dati per leggerli o scriverli a blocchi, più velocemente.
- **Decoratore** (decorator): uno schema in cui un oggetto avvolge un altro per aggiungergli funzioni, come i flussi a strati.
:::

## Sfida
:::sfida
Copia «filtrata»: leggi righe da tastiera fino a una riga vuota (o fine dell'input) e scrivile nel file `diario.txt`. Poi rileggi il file e stampa solo le righe che contengono la parola cercata (la **prima** riga dell'input, da non salvare), con il loro numero di riga nel file. Alla fine stampa `Trovate: N`.

```java starter
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader tastiera = new BufferedReader(new InputStreamReader(System.in));
        String cerca = tastiera.readLine();
        // 1) scrivi le righe successive in diario.txt
        // 2) rileggi diario.txt e stampa le righe che contengono cerca
    }
}
```

```test
java
oggi ho studiato java
poi sono uscito
domani ripasso java e le eccezioni

>>>
1: oggi ho studiato java
3: domani ripasso java e le eccezioni
Trovate: 2
```

```test
gatto
nessun animale qui
>>>
Trovate: 0
```

hint: Ciclo di scrittura: `while ((r = tastiera.readLine()) != null && !r.isEmpty()) out.println(r);` dentro un try-with-resources con PrintWriter.
hint: Nella rilettura tieni un contatore di riga e usa `riga.contains(cerca)`.

```java solution
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader tastiera = new BufferedReader(new InputStreamReader(System.in));
        String cerca = tastiera.readLine();
        try (PrintWriter out = new PrintWriter(new FileWriter("diario.txt"))) {
            String r;
            while ((r = tastiera.readLine()) != null && !r.isEmpty()) {
                out.println(r);
            }
        }
        int n = 0, trovate = 0;
        try (BufferedReader in = new BufferedReader(new FileReader("diario.txt"))) {
            String riga;
            while ((riga = in.readLine()) != null) {
                n++;
                if (riga.contains(cerca)) {
                    trovate++;
                    System.out.println(n + ": " + riga);
                }
            }
        }
        System.out.println("Trovate: " + trovate);
    }
}
```
:::

:::recap
- Flusso = sequenza di dati da una sorgente o verso una destinazione.
- Byte: InputStream/OutputStream. Caratteri: Reader/Writer.
- I flussi si combinano: new BufferedReader(new FileReader(...)), new PrintWriter(new FileWriter(...)).
- readLine() restituisce null a fine file; FileWriter(nome, true) aggiunge in coda.
- Chiudi sempre i flussi: try-with-resources.
:::
