---
id: c4-01
title: Le eccezioni a fondo
goal: Conoscere la gerarchia delle eccezioni, distinguere checked e unchecked e usare throws.
minutes: 20
---

## Che cos'è un'eccezione
Un'**eccezione** è un oggetto che Java crea quando qualcosa va storto durante l'esecuzione: una divisione per zero, un indice fuori dall'array, un file che non esiste. L'eccezione viene **lanciata** e risale le chiamate di metodo finché qualcuno non la **cattura** con `catch`. Se nessuno la cattura, il programma si ferma e stampa lo *stack trace*.

Tutte le eccezioni sono classi organizzate in una gerarchia:

```text
Throwable
├── Error                  errori gravi della JVM (StackOverflowError, OutOfMemoryError)
└── Exception
    ├── IOException        problemi di input/output     ┐ checked:
    │   └── FileNotFoundException                        ┘ vanno gestite o dichiarate
    └── RuntimeException   errori di programmazione     ┐ unchecked:
        ├── ArithmeticException                          │ il compilatore
        ├── NullPointerException                         │ non obbliga
        ├── ArrayIndexOutOfBoundsException               │ a gestirle
        ├── IllegalArgumentException                     │
        │   └── NumberFormatException                    │
        └── ClassCastException                           ┘
```

:::quiz
? Un metodo lancia un'eccezione e nessuno la cattura, nemmeno `main`. Che cosa succede?
- Java la ignora e passa alla riga dopo
+ Il programma si ferma e stampa lo stack trace
- Java riprova la stessa istruzione
> L'eccezione risale tutte le chiamate. Se arriva oltre `main` senza trovare un `catch`, il programma finisce lì.
:::

## Checked e unchecked
- Le eccezioni **checked** o **eccezioni controllate** (come `IOException`) segnalano problemi esterni che il programma non può evitare: il disco pieno, un file mancante. Il compilatore **obbliga** a gestirle con `try`/`catch` oppure a dichiararle con `throws`.
- Le eccezioni **unchecked** o **eccezioni non controllate** (le `RuntimeException`) di solito sono **errori nel codice**: invece di catturarle, conviene correggere il programma (controllare l'indice, il divisore, il `null`).

:::quiz
? `NumberFormatException` è checked o unchecked?
- Checked, va sempre gestita
+ Unchecked: è una RuntimeException
- Non è un'eccezione, è un Error
> Deriva da IllegalArgumentException, che deriva da RuntimeException. Si cattura spesso lo stesso, perché dipende da quello che scrive l'utente.
:::

## throws: passare la responsabilità
Un metodo che non vuole gestire un'eccezione checked la dichiara con `throws`: sarà chi lo chiama a occuparsene. L'eccezione risale lo *stack* delle chiamate: è la **propagazione**.

```java run
import java.io.IOException;

public class Main {
    static int leggiEta(String testo) throws IOException {
        if (testo.isBlank()) {
            throw new IOException("dato mancante");
        }
        return Integer.parseInt(testo.trim());     // può lanciare NumberFormatException
    }

    static void elabora(String testo) throws IOException {   // non la gestisce: la passa su
        int eta = leggiEta(testo);
        System.out.println("Età: " + eta);
    }

    public static void main(String[] args) {
        String[] dati = { "17", "  ", "diciotto", "42" };
        for (String d : dati) {
            try {
                elabora(d);
            } catch (IOException e) {
                System.out.println("Errore di lettura: " + e.getMessage());
            } catch (NumberFormatException e) {
                System.out.println("Non è un numero: " + e.getMessage());
            }
        }
    }
}
```

```output
Età: 17
Errore di lettura: dato mancante
Non è un numero: For input string: "diciotto"
Età: 42
```

:::run
Premi **▶ Prova nell'editor** e aggiungi ai dati la stringa `"-5"`. Poi fai in modo che `leggiEta` lanci `IllegalArgumentException("età negativa")` per i numeri negativi e catturala nel main.
expect: età negativa

```java solution
import java.io.IOException;

public class Main {
    static int leggiEta(String testo) throws IOException {
        if (testo.isBlank()) {
            throw new IOException("dato mancante");
        }
        int eta = Integer.parseInt(testo.trim());
        if (eta < 0) {
            throw new IllegalArgumentException("età negativa");
        }
        return eta;
    }

    static void elabora(String testo) throws IOException {
        int eta = leggiEta(testo);
        System.out.println("Età: " + eta);
    }

    public static void main(String[] args) {
        String[] dati = { "17", "  ", "diciotto", "42", "-5" };
        for (String d : dati) {
            try {
                elabora(d);
            } catch (IOException e) {
                System.out.println("Errore di lettura: " + e.getMessage());
            } catch (NumberFormatException e) {
                System.out.println("Non è un numero: " + e.getMessage());
            } catch (IllegalArgumentException e) {
                System.out.println("Errore: " + e.getMessage());
            }
        }
    }
}
```
:::

## Multi-catch e ordine dei catch
Se due eccezioni si gestiscono allo stesso modo, si uniscono con `|` in una **cattura multipla**:

```java run
public class Main {
    static void calcola(String a, String b) {
        try {
            System.out.println(Integer.parseInt(a) / Integer.parseInt(b));
        } catch (NumberFormatException | ArithmeticException e) {
            System.out.println("Calcolo impossibile: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        calcola("10", "2");
        calcola("10", "0");
        calcola("dieci", "2");
    }
}
```

```output
5
Calcolo impossibile: / by zero
Calcolo impossibile: For input string: "dieci"
```

>! I `catch` vengono provati dall'alto in basso: prima le eccezioni **più specifiche**, poi quelle generali.

:::quiz
? Dopo un `try` scrivi prima `catch (Exception e)` e poi `catch (NumberFormatException e)`. Che cosa succede?
- Java sceglie comunque il catch più adatto
+ Non si compila: il primo cattura già tutto e il secondo è irraggiungibile
- Vengono eseguiti tutti e due
> `NumberFormatException` è una `Exception`, quindi si fermerebbe sempre al primo `catch`. Basta scambiarli.
:::

:::lessico
- **Eccezione** (exception): un oggetto che segnala un evento anomalo durante l'esecuzione e interrompe il flusso normale.
- **Eccezione controllata** (checked exception): un'eccezione che il compilatore obbliga a gestire o a dichiarare con throws.
- **Eccezione non controllata** (unchecked exception): un'eccezione, sottoclasse di RuntimeException, che il compilatore non obbliga a gestire.
- **Propagazione** (exception propagation): il passaggio dell'eccezione al metodo chiamante quando non viene gestita.
- **Cattura multipla** (multi-catch): un blocco catch che gestisce più tipi di eccezione separati da |.
:::

## Sfida
:::sfida
Il programma legge righe con due valori, `a b`, fino a `fine`, e stampa `a / b` (divisione intera). Gestisci tutti gli errori senza far fermare il programma: per un valore non numerico stampa `Valore non valido`, per una divisione per zero `Divisione per zero`, per una riga con un solo valore `Manca un valore`. Alla fine stampa quante righe sono andate bene.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int ok = 0;
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            String[] p = riga.trim().split("\\s+");
            // calcola p[0] / p[1] gestendo gli errori
            riga = in.nextLine();
        }
        System.out.println("Corrette: " + ok);
    }
}
```

```test
10 3
8 0
sette 2
5
9 3
fine
>>>
3
Divisione per zero
Valore non valido
Manca un valore
3
Corrette: 2
```

```test
fine
>>>
Corrette: 0
```

hint: Metti calcolo e stampa in un `try` e aggiungi tre `catch`: `NumberFormatException`, `ArithmeticException`, `ArrayIndexOutOfBoundsException`.
hint: `ok++` va dentro il try, dopo la stampa: così conta solo le righe riuscite.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int ok = 0;
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            String[] p = riga.trim().split("\\s+");
            try {
                int a = Integer.parseInt(p[0]);
                int b = Integer.parseInt(p[1]);
                System.out.println(a / b);
                ok++;
            } catch (NumberFormatException e) {
                System.out.println("Valore non valido");
            } catch (ArithmeticException e) {
                System.out.println("Divisione per zero");
            } catch (ArrayIndexOutOfBoundsException e) {
                System.out.println("Manca un valore");
            }
            riga = in.nextLine();
        }
        System.out.println("Corrette: " + ok);
    }
}
```
:::

:::recap
- Le eccezioni sono oggetti: Throwable → Error ed Exception → RuntimeException.
- Checked (IOException…): vanno catturate o dichiarate con throws. Unchecked (RuntimeException): errori di programmazione.
- throws nella firma passa l'eccezione a chi chiama il metodo.
- catch dal più specifico al più generale; il multi-catch unisce più tipi con |.
:::
