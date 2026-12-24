---
id: c3-12
title: Classi astratte e interfacce
goal: Definire modelli incompleti con abstract e contratti con le interfacce.
minutes: 20
---

## Classi astratte
Nella sfida precedente `Forma` aveva un `area()` che restituiva 0: un valore senza senso, scritto solo per poter fare l'override. La soluzione corretta è dichiarare `Forma` **astratta**: una classe che non si può istanziare e che contiene metodi **astratti**, senza corpo, che le sottoclassi **devono** implementare.

```java run
abstract class Forma {
    abstract double area();             // nessun corpo: obbligatorio nelle sottoclassi

    String descrizione() {              // metodi normali sono permessi
        return String.format("%s di area %.2f", getClass().getSimpleName(), area());
    }
}

class Quadrato extends Forma {
    private final double lato;
    Quadrato(double lato) { this.lato = lato; }
    @Override double area() { return lato * lato; }
}

class Triangolo extends Forma {
    private final double base, altezza;
    Triangolo(double b, double h) { base = b; altezza = h; }
    @Override double area() { return base * altezza / 2; }
}

public class Main {
    public static void main(String[] args) {
        Forma[] f = { new Quadrato(3), new Triangolo(4, 5) };
        for (Forma x : f) {
            System.out.println(x.descrizione());
        }
        // Forma y = new Forma();   errore: Forma is abstract; cannot be instantiated
    }
}
```

```output
Quadrato di area 9.00
Triangolo di area 10.00
```

>! Se una sottoclasse concreta dimentica di implementare un metodo astratto, javac dà l'errore «is not abstract and does not override abstract method».

:::quiz
? Si può scrivere `new Forma()` se Forma è astratta?
- Sì, se ha un costruttore
+ No, una classe astratta non si istanzia
- Solo dentro main
> Si creano oggetti delle sottoclassi concrete; la classe astratta serve da modello comune.
:::

## Interfacce: un contratto
Un'**interfaccia** dichiara un insieme di metodi che una classe **promette** di avere, senza dire come. Una classe la **implementa** con `implements`. Un'interfaccia può anche contenere un **metodo predefinito**, scritto con `default` e già pronto, che chi implementa eredita. A differenza dell'ereditarietà, una classe può implementare **più interfacce**: è il modo in cui Java ottiene i vantaggi dell'ereditarietà multipla.

```java run
interface Pagabile {
    double importo();                   // implicitamente public abstract
}

interface Stampabile {
    String riga();
    default void stampa() {             // metodo con corpo di default (Java 8+)
        System.out.println(riga());
    }
}

class Fattura implements Pagabile, Stampabile {
    private final String cliente;
    private final double totale;
    Fattura(String cliente, double totale) { this.cliente = cliente; this.totale = totale; }
    public double importo() { return totale * 1.22; }    // con IVA
    public String riga() { return String.format("Fattura %s: %.2f", cliente, importo()); }
}

class Stipendio implements Pagabile {
    private final double netto;
    Stipendio(double netto) { this.netto = netto; }
    public double importo() { return netto; }
}

public class Main {
    public static void main(String[] args) {
        Pagabile[] uscite = { new Fattura("Rossi", 100), new Stipendio(1500) };
        double tot = 0;
        for (Pagabile p : uscite) {
            tot += p.importo();
        }
        System.out.printf("Da pagare: %.2f%n", tot);
        new Fattura("Bianchi", 50).stampa();
    }
}
```

```output
Da pagare: 1622.00
Fattura Bianchi: 61.00
```

| | Classe astratta | Interfaccia |
|---|---|---|
| quante se ne estendono/implementano | una sola | quante vuoi |
| attributi | sì | solo costanti |
| costruttori | sì | no |
| quando usarla | parte di implementazione comune | un ruolo, una capacità («si può pagare») |

> Le interfacce sono ovunque nella libreria di Java: `Comparable` (oggetti ordinabili), `Runnable` (codice da eseguire), `ActionListener` (risposta a un clic, nel Corso 5).

:::run
Premi **▶ Prova nell'editor** e aggiungi una terza spesa: la classe `Abbonamento`, che implementa `Pagabile` e ha un prezzo mensile e un numero di mesi. Metti nell'array un abbonamento da 10 euro per 3 mesi.
expect: Da pagare: 1652.00

```java solution
interface Pagabile {
    double importo();
}

interface Stampabile {
    String riga();
    default void stampa() {
        System.out.println(riga());
    }
}

class Fattura implements Pagabile, Stampabile {
    private final String cliente;
    private final double totale;
    Fattura(String cliente, double totale) { this.cliente = cliente; this.totale = totale; }

    public double importo() { return totale * 1.22; }
    public String riga() { return String.format("Fattura %s: %.2f", cliente, importo()); }
}

class Stipendio implements Pagabile {
    private final double netto;
    Stipendio(double netto) { this.netto = netto; }
    public double importo() { return netto; }
}

class Abbonamento implements Pagabile {
    private final double alMese;
    private final int mesi;
    Abbonamento(double alMese, int mesi) { this.alMese = alMese; this.mesi = mesi; }
    public double importo() { return alMese * mesi; }
}

public class Main {
    public static void main(String[] args) {
        Pagabile[] uscite = { new Fattura("Rossi", 100), new Stipendio(1500), new Abbonamento(10, 3) };
        double tot = 0;
        for (Pagabile p : uscite) {
            tot += p.importo();
        }
        System.out.printf("Da pagare: %.2f%n", tot);
        new Fattura("Bianchi", 50).stampa();
    }
}
```
:::

:::lessico
- **Classe astratta** (abstract class): una classe che non si può istanziare e che può dichiarare metodi senza corpo.
- **Metodo astratto** (abstract method): un metodo dichiarato senza corpo, che ogni sottoclasse concreta deve implementare.
- **Interfaccia** (interface): l'elenco dei metodi che una classe si impegna a fornire, come un contratto.
- **Implementazione** (implementation): la classe che fornisce il codice dei metodi di un'interfaccia, dichiarata con implements.
- **Metodo predefinito** (default method): un metodo con corpo dentro un'interfaccia, ereditato da chi la implementa.
:::

## Sfida
:::sfida
Scrivi l'interfaccia `Valutabile` con il metodo `int punteggio()`. Implementala in due classi: `Compito` (voto da 1 a 10: punteggio = voto · 10) e `Quiz` (risposte giuste e totali: punteggio = giuste · 100 / totali, divisione intera). Il `main` legge le prove (`C voto` oppure `Q giuste totali`) fino a `fine` e stampa la media dei punteggi (divisione intera) e la prova migliore.

```java starter
import java.util.ArrayList;
import java.util.Scanner;

// scrivi qui l'interfaccia e le due classi

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<Valutabile> prove = new ArrayList<>();
        String t = in.next();
        while (!t.equals("fine")) {
            if (t.equals("C")) prove.add(new Compito(in.nextInt()));
            else prove.add(new Quiz(in.nextInt(), in.nextInt()));
            t = in.next();
        }
        int somma = 0, best = 0;
        for (Valutabile v : prove) {
            somma += v.punteggio();
            best = Math.max(best, v.punteggio());
        }
        System.out.println("Media: " + somma / prove.size());
        System.out.println("Migliore: " + best);
    }
}
```

```test
C 7
Q 9 10
C 6
fine
>>>
Media: 73
Migliore: 90
```

```test
Q 1 3
fine
>>>
Media: 33
Migliore: 33
```

hint: `interface Valutabile { int punteggio(); }`
hint: `class Quiz implements Valutabile { … public int punteggio() { return giuste * 100 / totali; } }` (il metodo deve essere public).

```java solution
import java.util.ArrayList;
import java.util.Scanner;

interface Valutabile {
    int punteggio();
}

class Compito implements Valutabile {
    private final int voto;
    Compito(int voto) { this.voto = voto; }
    public int punteggio() { return voto * 10; }
}

class Quiz implements Valutabile {
    private final int giuste, totali;
    Quiz(int giuste, int totali) { this.giuste = giuste; this.totali = totali; }
    public int punteggio() { return giuste * 100 / totali; }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<Valutabile> prove = new ArrayList<>();
        String t = in.next();
        while (!t.equals("fine")) {
            if (t.equals("C")) prove.add(new Compito(in.nextInt()));
            else prove.add(new Quiz(in.nextInt(), in.nextInt()));
            t = in.next();
        }
        int somma = 0, best = 0;
        for (Valutabile v : prove) {
            somma += v.punteggio();
            best = Math.max(best, v.punteggio());
        }
        System.out.println("Media: " + somma / prove.size());
        System.out.println("Migliore: " + best);
    }
}
```
:::

:::recap
- Una classe abstract non si istanzia e può avere metodi abstract, che le sottoclassi concrete devono implementare.
- Un'interfaccia è un contratto di metodi; una classe può implementarne più di una (implements A, B).
- I metodi di un'interfaccia sono public: nella classe vanno implementati come public.
- I metodi default hanno un corpo e si ereditano.
:::
