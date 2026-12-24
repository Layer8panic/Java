---
id: c3-03
title: Creare oggetti: i costruttori
goal: Inizializzare gli oggetti con i costruttori, anche più di uno.
minutes: 20
---

## Il metodo costruttore
Riempire gli attributi uno per uno dopo `new` è scomodo e rischioso: è facile dimenticarne uno. Il **costruttore** è un metodo speciale che `new` esegue da solo per preparare l'oggetto. Creare un oggetto con `new` si chiama **istanziazione**:

```java run
class Studente {
    String nome;
    int eta;

    Studente(String nome, int eta) {      // costruttore
        this.nome = nome;
        this.eta = eta;
    }

    void presentati() {
        System.out.println("Sono " + nome + " e ho " + eta + " anni");
    }
}

public class Main {
    public static void main(String[] args) {
        Studente s1 = new Studente("Ada", 16);
        Studente s2 = new Studente("Linus", 17);
        s1.presentati();
        s2.presentati();
    }
}
```

```output
Sono Ada e ho 16 anni
Sono Linus e ho 17 anni
```

Il costruttore:

- ha **lo stesso nome della classe**;
- **non ha tipo di ritorno**, nemmeno `void`;
- riceve i valori iniziali come parametri.

>! Se scrivi `void Studente(…)`, Java lo considera un metodo normale e non un costruttore: `new Studente("Ada", 16)` allora non si compila.

:::quiz
? Quale di queste righe è un costruttore della classe Punto?
- `void Punto(int x, int y) { … }`
  ! Con void diventa un metodo qualsiasi.
+ `Punto(int x, int y) { … }`
- `Punto crea(int x, int y) { … }`
> Stesso nome della classe e nessun tipo di ritorno.
:::

## Il costruttore di default e l'overloading
Se non scrivi nessun costruttore, Java ne aggiunge uno **vuoto** (il **costruttore di default**): per questo `new Cane()` funzionava. Appena ne scrivi uno tu, quello vuoto sparisce. Puoi però scriverne **più di uno**, con parametri diversi (overloading), e un costruttore può chiamarne un altro con `this(…)`: è il **concatenamento dei costruttori**.

```java run
class Orario {
    int ore, minuti;

    Orario(int ore, int minuti) {
        this.ore = ore;
        this.minuti = minuti;
    }

    Orario(int ore) {
        this(ore, 0);              // chiama l'altro costruttore
    }

    Orario() {
        this(0, 0);
    }

    String testo() {
        return String.format("%02d:%02d", ore, minuti);
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Orario(9, 5).testo());
        System.out.println(new Orario(14).testo());
        System.out.println(new Orario().testo());
    }
}
```

```output
09:05
14:00
00:00
```

> `this(…)` deve essere la **prima** istruzione del costruttore.

:::run
Premi **▶ Prova nell'editor** e aggiungi un quarto costruttore, `Orario(Orario altro)`, che copia un altro orario usando `this(…)`. In `main` crea `Orario a = new Orario(23, 59);` e stampa `new Orario(a).testo()`.
expect: 23:59

```java solution
class Orario {
    int ore, minuti;

    Orario(int ore, int minuti) {
        this.ore = ore;
        this.minuti = minuti;
    }

    Orario(int ore) {
        this(ore, 0);
    }

    Orario() {
        this(0, 0);
    }

    Orario(Orario altro) {
        this(altro.ore, altro.minuti);
    }

    String testo() {
        return String.format("%02d:%02d", ore, minuti);
    }
}

public class Main {
    public static void main(String[] args) {
        Orario a = new Orario(23, 59);
        System.out.println(new Orario(a).testo());
    }
}
```
:::

:::lessico
- **Costruttore** (constructor): il metodo speciale, con lo stesso nome della classe, eseguito quando si crea un oggetto.
- **Istanziazione** (instantiation): la creazione di un nuovo oggetto con l'operatore new.
- **Costruttore di default** (default constructor): il costruttore senza parametri che Java aggiunge se la classe non ne dichiara nessuno.
- **Concatenamento dei costruttori** (constructor chaining): la chiamata di un costruttore da un altro della stessa classe con this(...).
:::

## Sfida
:::sfida
Scrivi la classe `Frazione` con attributi `num` e `den`, un costruttore `Frazione(int num, int den)` e un costruttore `Frazione(int intero)` che crea `intero/1`. Aggiungi `double valore()` e `String testo()` che restituisce per esempio `3/4`. Il `main` legge numeratore e denominatore.

```java starter
import java.util.Scanner;

class Frazione {
    // scrivi qui
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Frazione f = new Frazione(in.nextInt(), in.nextInt());
        Frazione g = new Frazione(5);
        System.out.println(f.testo() + " = " + f.valore());
        System.out.println(g.testo() + " = " + g.valore());
    }
}
```

```test
3
4
>>>
3/4 = 0.75
5/1 = 5.0
```

```test
1
8
>>>
1/8 = 0.125
5/1 = 5.0
```

hint: Nel secondo costruttore: `this(intero, 1);`
hint: `double valore() { return (double) num / den; }`

```java solution
import java.util.Scanner;

class Frazione {
    int num, den;

    Frazione(int num, int den) {
        this.num = num;
        this.den = den;
    }

    Frazione(int intero) {
        this(intero, 1);
    }

    double valore() {
        return (double) num / den;
    }

    String testo() {
        return num + "/" + den;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Frazione f = new Frazione(in.nextInt(), in.nextInt());
        Frazione g = new Frazione(5);
        System.out.println(f.testo() + " = " + f.valore());
        System.out.println(g.testo() + " = " + g.valore());
    }
}
```
:::

:::recap
- Il costruttore ha il nome della classe, nessun tipo di ritorno, e viene chiamato da new.
- Se non ne scrivi nessuno, Java aggiunge un costruttore vuoto; se ne scrivi uno, quello vuoto sparisce.
- Più costruttori con parametri diversi; this(…) chiama un altro costruttore e va scritto per primo.
:::
