---
id: c4-02
title: Eccezioni personalizzate e try-with-resources
goal: Creare le proprie classi di eccezione e chiudere le risorse in modo sicuro.
minutes: 20
---

## Creare un'eccezione
Quando una classe deve segnalare un errore del suo dominio, conviene un'**eccezione personalizzata**, con un nome che spiega il problema. Per **lanciare** un'eccezione si usa `throw`. Basta estendere `Exception` (checked) o `RuntimeException` (unchecked):

```java run
class SaldoInsufficienteException extends Exception {
    private final double mancante;

    SaldoInsufficienteException(double mancante) {
        super(String.format("mancano %.2f euro", mancante));   // il messaggio di getMessage()
        this.mancante = mancante;
    }

    double getMancante() { return mancante; }
}

class Conto {
    private double saldo;

    void versa(double x) {
        if (x <= 0) throw new IllegalArgumentException("importo non positivo: " + x);
        saldo += x;
    }

    void preleva(double x) throws SaldoInsufficienteException {
        if (x > saldo) throw new SaldoInsufficienteException(x - saldo);
        saldo -= x;
    }

    double getSaldo() { return saldo; }
}

public class Main {
    public static void main(String[] args) {
        Conto c = new Conto();
        c.versa(50);
        try {
            c.preleva(30);
            c.preleva(45);
            System.out.println("mai stampato");
        } catch (SaldoInsufficienteException e) {
            System.out.println("Rifiutato: " + e.getMessage());
        }
        try {
            c.versa(-3);
        } catch (IllegalArgumentException e) {
            System.out.println("Errore: " + e.getMessage());
        }
        System.out.println("Saldo: " + c.getSaldo());
    }
}
```

```output
Rifiutato: mancano 25.00 euro
Errore: importo non positivo: -3.0
Saldo: 20.0
```

> Regola pratica: **checked** se chi chiama può rimediare (il saldo può non bastare, è normale), **unchecked** se il chiamante ha sbagliato a usare il metodo (un importo negativo non ha senso).

:::quiz
? Che cosa fa `super(messaggio)` nel costruttore di un'eccezione?
+ Imposta il testo che restituirà getMessage()
- Lancia subito l'eccezione
- Stampa il messaggio
> Il costruttore di Exception memorizza il messaggio; l'eccezione si lancia solo con throw.
:::

## finally e try-with-resources
Le risorse aperte (file, connessioni) vanno **sempre chiuse**, anche quando c'è un errore. Il **blocco finally** viene eseguito in ogni caso:

```java
BufferedReader r = null;
try {
    r = new BufferedReader(new FileReader("dati.txt"));
    System.out.println(r.readLine());
} catch (IOException e) {
    System.out.println("Errore: " + e.getMessage());
} finally {
    if (r != null) {
        try { r.close(); } catch (IOException e) { }   // anche close può fallire
    }
}
```

Scomodo, vero? Dal Java 7 c'è il **try con risorse** (*try-with-resources*), che funziona con ogni **risorsa chiudibile**, cioè ogni classe che implementa `AutoCloseable`: le risorse dichiarate tra parentesi dopo `try` vengono chiuse **automaticamente**, in ordine inverso, alla fine del blocco.

```java run
import java.io.*;

public class Main {
    public static void main(String[] args) {
        try (PrintWriter out = new PrintWriter(new FileWriter("saluti.txt"))) {
            out.println("ciao");
            out.println("hola");
        } catch (IOException e) {
            System.out.println("Scrittura fallita: " + e.getMessage());
        }

        try (BufferedReader r = new BufferedReader(new FileReader("saluti.txt"))) {
            String riga;
            while ((riga = r.readLine()) != null) {
                System.out.println("letto: " + riga);
            }
        } catch (IOException e) {
            System.out.println("Lettura fallita: " + e.getMessage());
        }

        try (BufferedReader r = new BufferedReader(new FileReader("non-esiste.txt"))) {
            System.out.println(r.readLine());
        } catch (FileNotFoundException e) {
            System.out.println("File non trovato");
        } catch (IOException e) {
            System.out.println("Altro errore");
        }
    }
}
```

```output
letto: ciao
letto: hola
File non trovato
```

> Funziona con qualunque classe che implementa l'interfaccia `AutoCloseable`. È il modo corretto di lavorare con i file: lo userai in tutto il modulo sui flussi.

:::run
Premi **▶ Prova nell'editor** sul primo esempio: aggiungi un prelievo di 20 dopo il versamento negativo. Riesce? Stampa il saldo finale.
expect: Saldo: 0.0

```java solution
class SaldoInsufficienteException extends Exception {
    private final double mancante;

    SaldoInsufficienteException(double mancante) {
        super(String.format("mancano %.2f euro", mancante));
        this.mancante = mancante;
    }

    double getMancante() { return mancante; }
}

class Conto {
    private double saldo;

    void versa(double x) {
        if (x <= 0) throw new IllegalArgumentException("importo non positivo: " + x);
        saldo += x;
    }

    void preleva(double x) throws SaldoInsufficienteException {
        if (x > saldo) throw new SaldoInsufficienteException(x - saldo);
        saldo -= x;
    }

    double getSaldo() { return saldo; }
}

public class Main {
    public static void main(String[] args) {
        Conto c = new Conto();
        c.versa(50);
        try {
            c.preleva(30);
            c.preleva(45);
        } catch (SaldoInsufficienteException e) {
            System.out.println("Rifiutato: " + e.getMessage());
        }
        try {
            c.versa(-3);
        } catch (IllegalArgumentException e) {
            System.out.println("Errore: " + e.getMessage());
        }
        try {
            c.preleva(20);
        } catch (SaldoInsufficienteException e) {
            System.out.println("Rifiutato: " + e.getMessage());
        }
        System.out.println("Saldo: " + c.getSaldo());
    }
}
```
:::

:::lessico
- **Eccezione personalizzata** (custom exception): una classe di eccezione scritta dal programmatore estendendo Exception o RuntimeException.
- **Lanciare** (throw): l'istruzione che solleva un'eccezione creata con new.
- **Blocco finally** (finally block): il blocco eseguito sempre alla fine di un try, che ci sia stata o no un'eccezione.
- **Try con risorse** (try-with-resources): la forma di try che chiude da sola le risorse aperte, come i file.
- **Risorsa chiudibile** (AutoCloseable): un oggetto con il metodo close, che si può usare in un try con risorse.
:::

## Sfida
:::sfida
Scrivi l'eccezione checked `VotoNonValidoException` e il metodo `static int controlla(String s) throws VotoNonValidoException`, che restituisce il voto se è un intero da 1 a 10, altrimenti lancia l'eccezione con il messaggio `voto fuori scala: X` (se è un numero) oppure `non è un voto: X` (se non lo è). Il main legge i voti fino a `fine`, stampa l'errore per quelli non validi e la media dei validi con 2 decimali (oppure `Nessun voto valido`).

```java starter
import java.util.Scanner;

// scrivi qui VotoNonValidoException

public class Main {
    // scrivi qui controlla

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int somma = 0, n = 0;
        String s = in.next();
        while (!s.equals("fine")) {
            try {
                somma += controlla(s);
                n++;
            } catch (VotoNonValidoException e) {
                System.out.println(e.getMessage());
            }
            s = in.next();
        }
        if (n == 0) System.out.println("Nessun voto valido");
        else System.out.printf("Media: %.2f%n", (double) somma / n);
    }
}
```

```test
7 11 otto 6 0 9
fine
>>>
voto fuori scala: 11
non è un voto: otto
voto fuori scala: 0
Media: 7.33
```

```test
x
fine
>>>
non è un voto: x
Nessun voto valido
```

hint: `class VotoNonValidoException extends Exception { VotoNonValidoException(String m) { super(m); } }`
hint: Dentro controlla: cattura la `NumberFormatException` di `Integer.parseInt` e lancia al suo posto `new VotoNonValidoException("non è un voto: " + s)`.

```java solution
import java.util.Scanner;

class VotoNonValidoException extends Exception {
    VotoNonValidoException(String messaggio) {
        super(messaggio);
    }
}

public class Main {
    static int controlla(String s) throws VotoNonValidoException {
        int v;
        try {
            v = Integer.parseInt(s);
        } catch (NumberFormatException e) {
            throw new VotoNonValidoException("non è un voto: " + s);
        }
        if (v < 1 || v > 10) {
            throw new VotoNonValidoException("voto fuori scala: " + v);
        }
        return v;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int somma = 0, n = 0;
        String s = in.next();
        while (!s.equals("fine")) {
            try {
                somma += controlla(s);
                n++;
            } catch (VotoNonValidoException e) {
                System.out.println(e.getMessage());
            }
            s = in.next();
        }
        if (n == 0) System.out.println("Nessun voto valido");
        else System.out.printf("Media: %.2f%n", (double) somma / n);
    }
}
```
:::

:::recap
- Un'eccezione personalizzata estende Exception (checked) o RuntimeException (unchecked); super(msg) imposta il messaggio.
- Si lancia con throw new …; un metodo che lancia una checked la dichiara con throws.
- finally viene eseguito sempre: serve a liberare le risorse.
- try (risorsa) { … } chiude da solo le risorse AutoCloseable: è il modo standard per i file.
:::
