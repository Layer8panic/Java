---
id: c2-input
title: Input e output senza sorprese
goal: Formattare l'output con printf, leggere dati con Scanner controllando che siano validi e conoscere BufferedReader e Console.
minutes: 20
---

## printf e i segnaposto
`println` va bene per i messaggi semplici. Quando vuoi controllare come appaiono i numeri (quanti decimali, quanto spazio occupano) usi **printf**: scrivi un testo modello, la **stringa di formato**, con dei segnaposto, e dopo la virgola i valori che li sostituiscono, nell'ordine. Ogni segnaposto, che tecnicamente si chiama **specificatore di formato**, dice come scrivere il suo valore.

| Segnaposto | Per | Esempio |
|---|---|---|
| `%d` | interi | `printf("%d anni", 17)` |
| `%.2f` | decimali, 2 cifre | `printf("%.2f", 3.14159)` → 3,14 oppure 3.14 |
| `%s` | testi | `printf("Ciao %s", nome)` |
| `%5d`, `%-10s` | larghezza fissa | numeri allineati a destra, testi a sinistra |
| `%n` | a capo | come `\n` |

Virgola o punto? printf segue le **impostazioni locali** del computer, cioè le convenzioni del paese: su un PC italiano scrive `3,14`, qui online `3.14`. Per decidere tu, passa come primo argomento `Locale.ITALY` (virgola) o `Locale.US` (punto, utile per i file letti da altri programmi). Con `String.format` ottieni la stessa stringa senza stamparla.

```java run
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        System.out.printf(Locale.ITALY, "%-10s %6.2f euro%n", "Pane", 1.2);
        System.out.printf(Locale.ITALY, "%-10s %6.2f euro%n", "Latte", 0.99);
        System.out.printf(Locale.ITALY, "%-10s %6.2f euro%n", "Biscotti", 2.5);
        System.out.printf(Locale.US, "Totale: %.2f%n", 4.69);
    }
}
```

```output
Pane         1,20 euro
Latte        0,99 euro
Biscotti     2,50 euro
Totale: 4.69
```

:::quiz
? Che cosa stampa `System.out.printf("[%4d]", 7);`?
- [7]
+ [   7]
- [7   ]
> %4d occupa 4 caratteri e allinea il numero a destra; %-4d lo allineerebbe a sinistra.
:::

:::lessico
- **Stringa di formato** (format string): il testo modello di printf che contiene i segnaposto.
- **Specificatore di formato** (format specifier): un segnaposto come `%d` o `%.2f` che dice come scrivere un valore.
- **Impostazioni locali** (locale): le convenzioni di un paese per numeri, date e valute, come la virgola decimale in Italia.
:::

## Leggere senza bloccarsi
Con lo Scanner sai già usare `nextInt`, `nextDouble`, `next` e `nextLine`. Il problema è l'utente che scrive `dodici` al posto di `12`: `nextInt` lancia un'eccezione. Invece di correre ai ripari con try e catch, puoi **chiedere prima**. Controllare i dati prima di usarli si chiama **convalida dell'input**:

- `hasNextInt()`, `hasNextDouble()`: il prossimo valore è un numero di quel tipo?
- `hasNext()`: c'è ancora qualcosa da leggere?

Se la risposta è no, leggi il valore come testo con `next()` e decidi che cosa fare.

```java
Scanner in = new Scanner(System.in);
while (!in.hasNextInt()) {
    System.out.println("Non è un numero: " + in.next());
}
int eta = in.nextInt();
```

Ricorda anche la trappola già vista: dopo `nextInt` il ritorno a capo resta nel **buffer di input**, la zona dove aspettano i caratteri non ancora letti, e un `nextLine` subito dopo legge una riga vuota. Si risolve con un `nextLine()` in più.

:::quiz
? L'input è `ciao 5`. Il programma esegue `while (!in.hasNextInt()) in.next();` e poi `int n = in.nextInt();`. Quanto vale n?
+ 5
- 0
- Il programma va in errore
> «ciao» non è un intero: viene letto e scartato con next(), poi hasNextInt diventa vero.
:::

:::lessico
- **Convalida dell'input** (input validation): il controllo che i dati inseriti siano del tipo e nei limiti giusti prima di usarli.
- **Buffer di input** (input buffer): la zona di memoria dove restano i caratteri scritti dall'utente in attesa di essere letti.
:::

## BufferedReader e Console
Lo Scanner non è l'unico modo di leggere. Il **lettore bufferizzato**, la classe `BufferedReader`, legge una riga intera alla volta con `readLine()`, è più veloce con tanti dati ed è quello che userai per leggere i file nel Corso 4. Restituisce sempre testo, da convertire tu; alla **fine dell'input** restituisce `null`.

```java run stdin="3\n4"
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int a = Integer.parseInt(br.readLine().trim());   // readLine dà sempre testo
        int b = Integer.parseInt(br.readLine().trim());
        System.out.println("Somma: " + (a + b));
    }
}
```

```output
Somma: 7
```

La classe **Console** serve ai programmi a riga di comando: `System.console().readLine("Nome: ")` scrive la domanda e legge la risposta, e `readPassword` legge una password senza mostrarla sullo schermo. Funziona solo in un vero terminale: dentro un IDE o qui online `System.console()` restituisce `null`, quindi va sempre controllato.

:::run
Premi **▶ Prova nell'editor**, poi fai leggere al programma un terzo numero: con 3, 4 e 5 nel riquadro dell'input deve stampare `Somma: 12`.
input: 3\n4\n5
expect: Somma: 12

```java solution
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int a = Integer.parseInt(br.readLine().trim());
        int b = Integer.parseInt(br.readLine().trim());
        int c = Integer.parseInt(br.readLine().trim());
        System.out.println("Somma: " + (a + b + c));
    }
}
```
:::

:::lessico
- **Lettore bufferizzato** (BufferedReader): la classe che legge il testo una riga alla volta con `readLine()`.
- **Console** (console): la classe per dialogare con l'utente in un terminale, anche leggendo password nascoste.
- **Fine dell'input** (end of input): il punto in cui non ci sono più dati; `readLine()` restituisce `null`.
:::

## Sfida
:::sfida
Leggi valori dalla tastiera finché l'utente non scrive `stop`. Per ogni valore che non è un numero intero stampa `Ignorato: valore`. Alla fine stampa quanti numeri validi hai letto, la somma e la media con un decimale e il punto (`Locale.US`), oppure `Nessun numero valido`. Usa `hasNextInt()`.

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
- printf usa segnaposto: %d, %.2f, %s, larghezze come %5d, %n per andare a capo; Locale.US per il punto decimale.
- hasNextInt e hasNextDouble controllano l'input prima di leggerlo; next() scarta il valore sbagliato.
- BufferedReader legge righe intere con readLine (null a fine input); Console serve nei terminali e va controllata contro null.
:::
