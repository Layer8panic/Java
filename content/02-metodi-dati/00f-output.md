---
id: c2-output
title: Gestione dell'output: print, println e printf
goal: Stampare dati di tipo diverso in modo ordinato, con larghezze, allineamenti, decimali e formato italiano.
minutes: 20
---

## Tre modi di stampare
`System.out` è il **flusso di output standard**, cioè la console. Ha tre metodi principali:

| Metodo | Che cosa fa |
|---|---|
| `print(x)` | stampa x e resta sulla stessa riga |
| `println(x)` | stampa x e va a capo (senza argomenti va solo a capo) |
| `printf(formato, valori…)` | stampa un testo con dei **segnaposto** riempiti dai valori |

Con `print` e `println` si possono stampare valori di qualunque tipo; con il `+` si uniscono testi e numeri. Attenzione all'ordine: il `+` si calcola da sinistra a destra.

```java run
public class Main {
    public static void main(String[] args) {
        int a = 3, b = 4;
        System.out.print("Somma: ");
        System.out.println(a + b);
        System.out.println("Somma: " + a + b);     // testo + 3 → "Somma: 3", poi + 4 → "Somma: 34"
        System.out.println("Somma: " + (a + b));   // le parentesi fanno calcolare prima la somma
        System.out.println(a + b + " è la somma"); // prima 3 + 4 = 7, poi il testo
        System.err.println("Questo va sul flusso degli errori");
    }
}
```

```output
Somma: 7
Somma: 34
Somma: 7
7 è la somma
```

> `System.err` è un secondo flusso, riservato ai messaggi di errore. Nella console di solito compare in rosso e, come vedi, non fa parte dell'output normale del programma.

:::lessico
- **Standard output** (stdout, System.out): il flusso su cui il programma scrive i risultati, di solito la console.
- **Standard error** (stderr, System.err): il flusso separato per i messaggi di errore.
- **Concatenazione** (concatenation): l'unione di testi con `+`, calcolata da sinistra a destra.
:::

## printf: i segnaposto
Con `printf` il testo contiene dei **specificatori di formato**, che iniziano con `%`:

| Specificatore | Per | Esempio | Risultato |
|---|---|---|---|
| `%d` | interi | `printf("%d", 42)` | `42` |
| `%f` | decimali (6 cifre) | `printf("%f", 3.5)` | `3.500000` |
| `%.2f` | decimali con 2 cifre | `printf("%.2f", 3.14159)` | `3.14` |
| `%e` | notazione esponenziale | `printf("%.2e", 12345.0)` | `1.23e+04` |
| `%s` | testi (e qualsiasi oggetto) | `printf("%s", "Ada")` | `Ada` |
| `%c` | un carattere | `printf("%c", 'J')` | `J` |
| `%b` | booleani | `printf("%b", true)` | `true` |
| `%n` | a capo | | |
| `%%` | il simbolo % | `printf("%d%%", 50)` | `50%` |

Tra `%` e la lettera si possono mettere la **larghezza** e alcune opzioni:

| Formato | Effetto | `printf("[…]", 42)` |
|---|---|---|
| `%5d` | larghezza 5, allineato a destra | `[   42]` |
| `%-5d` | larghezza 5, allineato a sinistra | `[42   ]` |
| `%05d` | larghezza 5, zeri davanti | `[00042]` |
| `%+d` | segno sempre visibile | `[+42]` |

Con le larghezze si costruiscono tabelle ben incolonnate:

```java run
public class Main {
    public static void main(String[] args) {
        String[] nomi = { "Anna", "Bartolomeo", "Ci" };
        double[] medie = { 8.25, 6.5, 9.0 };
        System.out.printf("%-12s|%6s%n", "Studente", "Media");
        System.out.println("-".repeat(19));
        for (int i = 0; i < nomi.length; i++) {
            System.out.printf("%-12s|%6.2f%n", nomi[i], medie[i]);
        }
        System.out.printf("Promossi: %d su %d (%d%%)%n", 3, 3, 100);
        String riga = String.format("%03d-%s", 7, "B");   // come printf, ma restituisce il testo
        System.out.println(riga);
    }
}
```

```output
Studente    | Media
-------------------
Anna        |  8.25
Bartolomeo  |  6.50
Ci          |  9.00
Promossi: 3 su 3 (100%)
007-B
```

:::quiz
? Che cosa stampa `System.out.printf("[%-4s]", "ab");`?
- `[  ab]`
+ `[ab  ]`
- `[ab]`
> Il segno meno allinea a sinistra; la larghezza 4 aggiunge due spazi a destra.
:::

:::lessico
- **Specificatore di formato** (format specifier): un segnaposto come `%d` o `%.2f` che dice come stampare un valore.
- **Larghezza di campo** (field width): il numero minimo di caratteri occupati da un valore stampato, completato con spazi.
- **Allineamento** (alignment): la posizione del valore nel campo, a destra (predefinito) o a sinistra con `-`.
:::

## Il formato italiano
`printf` usa le convenzioni della **lingua del computer**: su un PC configurato in italiano scrive `3,50`, su un server inglese `3.50`. Per un risultato sempre uguale si indica la lingua con un oggetto `Locale`:

```java run
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        double prezzo = 1234567.891;
        System.out.println(String.format(Locale.ITALY, "%,.2f euro", prezzo));
        System.out.println(String.format(Locale.US, "%,.2f dollars", prezzo));
        System.out.printf(Locale.ITALY, "%.1f%n", 2.25);
    }
}
```

```output
1.234.567,89 euro
1,234,567.89 dollars
2,3
```

L'opzione `,` aggiunge i **separatori delle migliaia**: in Italia il punto, nei paesi anglosassoni la virgola. E i decimali vengono **arrotondati**: 2.25 con una cifra diventa 2,3.

:::run
Premi **▶ Prova nell'editor** sulla tabella degli studenti e aggiungi una colonna `Voti` larga 5 e allineata a destra, con il numero di voti di ogni studente (4, 6, 5).
expect: Anna        |  8.25|    4

```java solution
public class Main {
    public static void main(String[] args) {
        String[] nomi = { "Anna", "Bartolomeo", "Ci" };
        double[] medie = { 8.25, 6.5, 9.0 };
        int[] voti = { 4, 6, 5 };
        System.out.printf("%-12s|%6s|%5s%n", "Studente", "Media", "Voti");
        System.out.println("-".repeat(25));
        for (int i = 0; i < nomi.length; i++) {
            System.out.printf("%-12s|%6.2f|%5d%n", nomi[i], medie[i], voti[i]);
        }
    }
}
```
:::

:::lessico
- **Localizzazione** (locale): le convenzioni di un paese per numeri, date e valute, rappresentate in Java da un oggetto `Locale`.
- **Separatore delle migliaia** (grouping separator): il simbolo che divide le cifre a gruppi di tre, punto in Italia e virgola negli Stati Uniti.
:::

## Sfida
:::sfida
Stampa uno **scontrino**. Leggi righe `prodotto quantità prezzo` fino a `fine` e stampa per ognuna il nome allineato a sinistra in 12 caratteri, la quantità in 3 caratteri, il prezzo unitario e l'importo in 8 caratteri con 2 decimali (formato `Locale.ITALY`). Poi una riga di 33 trattini e il totale, con `TOTALE` in 23 caratteri e l'importo in 10.

```java starter
import java.util.Locale;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        double totale = 0;
        String nome = in.next();
        while (!nome.equals("fine")) {
            int q = in.nextInt();
            double prezzo = in.nextDouble();
            // stampa la riga e aggiorna il totale
            nome = in.next();
        }
        // stampa la riga di trattini e il totale
    }
}
```

```test
pane 2 1.5
latte 1 1.29
biscotti 3 2.1
fine
>>>
pane          2    1,50    3,00
latte         1    1,29    1,29
biscotti      3    2,10    6,30
---------------------------------
TOTALE                      10,59
```

```test
mozzarella 10 0.99
fine
>>>
mozzarella   10    0,99    9,90
---------------------------------
TOTALE                       9,90
```

hint: `System.out.printf(Locale.ITALY, "%-12s%3d%8.2f%8.2f%n", nome, q, prezzo, q * prezzo);`
hint: Il totale: `System.out.printf(Locale.ITALY, "%-23s%10.2f%n", "TOTALE", totale);`

```java solution
import java.util.Locale;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        double totale = 0;
        String nome = in.next();
        while (!nome.equals("fine")) {
            int q = in.nextInt();
            double prezzo = in.nextDouble();
            double importo = q * prezzo;
            System.out.printf(Locale.ITALY, "%-12s%3d%8.2f%8.2f%n", nome, q, prezzo, importo);
            totale += importo;
            nome = in.next();
        }
        System.out.println("-".repeat(33));
        System.out.printf(Locale.ITALY, "%-23s%10.2f%n", "TOTALE", totale);
    }
}
```
:::

:::recap
- `print` resta sulla riga, `println` va a capo, `printf` usa i segnaposto; `System.err` è il flusso degli errori.
- Il `+` si calcola da sinistra: `"x" + a + b` attacca i numeri, `"x" + (a + b)` li somma.
- Segnaposto: `%d`, `%f`, `%.2f`, `%e`, `%s`, `%c`, `%b`, `%n`, `%%`; larghezze `%5d`, `%-10s`, `%05d`.
- `String.format` restituisce il testo invece di stamparlo.
- `Locale.ITALY` per virgola decimale e punto delle migliaia.
:::
