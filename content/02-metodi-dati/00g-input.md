---
id: c2-input
title: Gestione dell'input: Scanner, BufferedReader e Console
goal: Leggere dati dalla tastiera con i tre strumenti di Java e controllare che l'utente abbia scritto dati validi.
minutes: 20
---

## Lo Scanner, completo
Lo `Scanner` legge il flusso di **input standard** (`System.in`) dividendolo in **token**, separati da spazi e a capo. Ha un metodo per ogni tipo, e per ognuno un metodo `hasNext…` che controlla **senza leggere** se il prossimo token è del tipo giusto:

| Legge | Controlla prima |
|---|---|
| `nextInt()`, `nextLong()` | `hasNextInt()`, `hasNextLong()` |
| `nextDouble()` | `hasNextDouble()` |
| `nextBoolean()` | `hasNextBoolean()` |
| `next()` (una parola) | `hasNext()` |
| `nextLine()` (il resto della riga) | `hasNextLine()` |

Con `hasNextInt` si costruisce un input **robusto**: se l'utente scrive una parola al posto di un numero, la si scarta e si chiede di nuovo, invece di far fermare il programma con una `InputMismatchException`.

```java run stdin="dieci\n-3\n12\n"
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int eta = -1;
        while (eta < 0) {
            System.out.print("Età: ");
            if (in.hasNextInt()) {
                eta = in.nextInt();
                if (eta < 0) System.out.println("L'età non può essere negativa");
            } else {
                System.out.println("«" + in.next() + "» non è un numero");   // scarta il token sbagliato
            }
        }
        System.out.println("Hai " + eta + " anni");
    }
}
```

```output
Età: «dieci» non è un numero
Età: L'età non può essere negativa
Età: Hai 12 anni
```

> Lo Scanner legge i decimali secondo la lingua del computer: in italiano vuole `3,5`, in inglese `3.5`. Con `in.useLocale(Locale.US)` accetta sempre il punto, con `Locale.ITALY` sempre la virgola.

:::quiz
? Che cosa succede se si chiama `in.nextInt()` e l'utente ha scritto `ciao`?
- Restituisce 0
+ Lancia InputMismatchException
- Aspetta un altro valore
> Per evitarlo si controlla prima con hasNextInt().
:::

:::lessico
- **Input robusto** (robust input): una lettura che non fa fermare il programma con dati sbagliati, ma li segnala e li richiede.
- **Lettura anticipata** (lookahead): il controllo del prossimo dato senza consumarlo, come fanno i metodi `hasNext…`.
- **InputMismatchException** (InputMismatchException): l'eccezione lanciata dallo Scanner quando il token non è del tipo richiesto.
:::

## BufferedReader: una riga alla volta
L'altro modo classico, quello di molti libri e dei programmi più vecchi, combina due classi di `java.io`:

- `InputStreamReader` trasforma i byte della tastiera in caratteri;
- `BufferedReader` li raccoglie in un **buffer** e restituisce una riga intera con `readLine()`.

Tutto arriva come testo: i numeri si ricavano con `Integer.parseInt` o `Double.parseDouble`. `readLine()` può lanciare `IOException`, che va dichiarata con `throws` o gestita; a fine input restituisce `null`.

```java run stdin="Anna\n16\n7.5\n"
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader tastiera = new BufferedReader(new InputStreamReader(System.in));
        System.out.print("Nome: ");
        String nome = tastiera.readLine();
        System.out.print("Età: ");
        int eta = Integer.parseInt(tastiera.readLine().trim());
        System.out.print("Media: ");
        double media = Double.parseDouble(tastiera.readLine().trim());
        System.out.println();
        System.out.println(nome + ", " + eta + " anni, media " + media);
    }
}
```

```output
Nome: Età: Media: 
Anna, 16 anni, media 7.5
```

| | Scanner | BufferedReader |
|---|---|---|
| legge | token di ogni tipo | righe di testo |
| conversione | automatica (`nextInt`) | a mano (`parseInt`) |
| velocità | buona | ottima, adatto a grandi quantità di dati |
| errori | `InputMismatchException` | `NumberFormatException` nel parse, `IOException` |

:::lessico
- **InputStreamReader** (InputStreamReader): la classe che converte un flusso di byte in un flusso di caratteri.
- **Lettura per righe** (line-based input): la lettura del testo una riga intera alla volta, con `readLine()`.
- **NumberFormatException** (NumberFormatException): l'eccezione lanciata da `parseInt` o `parseDouble` quando il testo non è un numero.
:::

## La classe Console
Per i programmi lanciati da terminale Java offre anche la classe `Console`, che ha un vantaggio unico: legge le **password senza mostrarle** sullo schermo.

```java run noverify
import java.io.Console;

public class Main {
    public static void main(String[] args) {
        Console c = System.console();
        if (c == null) {
            System.out.println("Nessuna console: il programma non è stato avviato da un terminale");
            return;
        }
        String utente = c.readLine("Utente: ");
        char[] password = c.readPassword("Password: ");   // i caratteri non compaiono mentre scrivi
        c.printf("Benvenuto %s (%d caratteri di password)%n", utente, password.length);
        java.util.Arrays.fill(password, ' ');             // cancella la password dalla memoria
    }
}
```

> `System.console()` restituisce `null` quando il programma non è collegato a un terminale vero: dentro molti IDE e nei compilatori online come questo. Per questo il controllo `if (c == null)` è obbligatorio. Provalo sul tuo computer con `java Main.java` dal terminale.

:::run
Premi **▶ Prova nell'editor** sull'esempio dello Scanner e cambialo in modo che accetti solo età da 0 a 120: per i valori fuori scala stampa `Età non valida` e richiede. Prova con l'input `150` e poi `40`.
expect: Hai 40 anni
input: 150\n40

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int eta = -1;
        while (eta < 0 || eta > 120) {
            System.out.print("Età: ");
            if (in.hasNextInt()) {
                eta = in.nextInt();
                if (eta < 0 || eta > 120) System.out.println("Età non valida");
            } else {
                System.out.println("«" + in.next() + "» non è un numero");
            }
        }
        System.out.println("Hai " + eta + " anni");
    }
}
```
:::

:::lessico
- **Console** (Console): la classe di `java.io` collegata al terminale, che può leggere password senza mostrarle.
- **Input nascosto** (masked input): una lettura in cui i caratteri digitati non compaiono sullo schermo, come con `readPassword`.
:::

## Sfida
:::sfida
Leggi valori dalla tastiera finché l'utente non scrive `stop`. Per ogni valore che non è un numero intero stampa `Ignorato: valore`. Alla fine stampa quanti numeri validi hai letto, la somma e la media con un decimale (`Locale.US`), oppure `Nessun numero valido`. Usa `hasNextInt()`.

```java starter
import java.util.Locale;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = 0;
        long somma = 0;
        // leggi fino a stop
    }
}
```

```test
5
sette
10
3.5
-3
stop
>>>
Ignorato: sette
Ignorato: 3.5
Numeri: 3
Somma: 12
Media: 4.0
```

```test
ciao
stop
>>>
Ignorato: ciao
Nessun numero valido
```

hint: `while (true) { if (in.hasNextInt()) { … } else { String t = in.next(); if (t.equals("stop")) break; System.out.println("Ignorato: " + t); } }`
hint: La media: `System.out.printf(Locale.US, "Media: %.1f%n", (double) somma / n);`

```java solution
import java.util.Locale;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = 0;
        long somma = 0;
        while (true) {
            if (in.hasNextInt()) {
                somma += in.nextInt();
                n++;
            } else {
                String t = in.next();
                if (t.equals("stop")) break;
                System.out.println("Ignorato: " + t);
            }
        }
        if (n == 0) {
            System.out.println("Nessun numero valido");
        } else {
            System.out.println("Numeri: " + n);
            System.out.println("Somma: " + somma);
            System.out.printf(Locale.US, "Media: %.1f%n", (double) somma / n);
        }
    }
}
```
:::

:::recap
- Scanner: `nextInt`, `nextDouble`, `next`, `nextLine`…; i metodi `hasNext…` controllano il prossimo token senza leggerlo.
- Input robusto: `hasNextInt()` + scarto del token sbagliato con `next()`.
- BufferedReader + InputStreamReader leggono righe con `readLine()` (null a fine input); i numeri con `parseInt`.
- Console legge anche le password senza mostrarle; `System.console()` può essere null.
:::
