---
title: La classe Object: toString ed equals
goal: Conoscere la radice della gerarchia e sovrascrivere toString, equals e hashCode.
minutes: 20
---

## Tutte le classi discendono da Object
In Java ogni classe che non dichiara `extends` estende automaticamente **`Object`**, la radice di tutta la gerarchia. Per questo ogni oggetto ha già alcuni metodi, ereditati da `Object`:

| Metodo | Che cosa fa (versione di Object) |
|---|---|
| `toString()` | restituisce un testo del tipo `Punto@1b6d3586` |
| `equals(Object o)` | confronta i riferimenti, come `==` |
| `hashCode()` | un numero legato all'oggetto, usato da HashMap e HashSet |
| `getClass()` | la classe dell'oggetto |

Queste versioni di base servono a poco: di solito si **sovrascrivono** (*override*) con una versione adatta alla classe.

## toString
`println` e la concatenazione con `+` chiamano automaticamente `toString()`. Sovrascriverlo rende gli oggetti stampabili:

```java run
class Punto {
    private final int x, y;
    Punto(int x, int y) { this.x = x; this.y = y; }

    @Override
    public String toString() {
        return "(" + x + ", " + y + ")";
    }
}

public class Main {
    public static void main(String[] args) {
        Punto p = new Punto(3, -1);
        System.out.println(p);
        System.out.println("Il punto è " + p);
    }
}
```

```output
(3, -1)
Il punto è (3, -1)
```

> `@Override` è un'**annotazione**: dice al compilatore «sto sovrascrivendo un metodo della superclasse». Se sbagli nome o parametri (per esempio `tostring`), javac segnala l'errore invece di creare per sbaglio un metodo nuovo. Usala sempre.

## equals e hashCode
Per confrontare il contenuto di due oggetti si sovrascrive `equals`. Il parametro è un `Object`: bisogna controllare che sia del tipo giusto e poi convertirlo. Con `instanceof` e una variabile (Java 16+) si fa in un colpo:

```java run
import java.util.Objects;

class Punto {
    private final int x, y;
    Punto(int x, int y) { this.x = x; this.y = y; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Punto altro)) return false;
        return x == altro.x && y == altro.y;
    }

    @Override
    public int hashCode() {
        return Objects.hash(x, y);
    }
}

public class Main {
    public static void main(String[] args) {
        Punto a = new Punto(1, 2), b = new Punto(1, 2), c = new Punto(2, 1);
        System.out.println(a == b);
        System.out.println(a.equals(b));
        System.out.println(a.equals(c));
        System.out.println(a.equals("ciao"));
        System.out.println(a.hashCode() == b.hashCode());
    }
}
```

```output
false
true
false
false
true
```

>! Regola: se sovrascrivi `equals`, sovrascrivi anche `hashCode`, in modo che oggetti uguali abbiano lo stesso hashCode. Altrimenti `HashSet` e `HashMap` (Corso 4) non li riconoscono come uguali.

:::quiz
? Perché `equals` riceve un `Object` e non un `Punto`?
+ Per sovrascrivere il metodo di Object, che ha esattamente questa firma
- Perché i punti sono oggetti
- Per velocità
> Con un parametro Punto creeresti un overload, non un override: le collezioni continuerebbero a usare la versione di Object.
:::

:::run
Premi **▶ Prova nell'editor** sul primo esempio e togli il metodo `toString` (con l'annotazione). Esegui: vedrai il testo di base `Punto@…`. Poi rimettilo.
expect: (3, -1)
:::

## Sfida
:::sfida
Completa la classe `Moneta` (valore in centesimi e anno): `toString()` deve restituire per esempio `50 cent (2019)`; due monete sono `equals` se hanno lo stesso valore (l'anno non conta); scrivi anche `hashCode` coerente. Il `main` legge due monete (valore e anno ciascuna).

```java starter
import java.util.Scanner;

class Moneta {
    private final int centesimi;
    private final int anno;

    Moneta(int centesimi, int anno) {
        this.centesimi = centesimi;
        this.anno = anno;
    }

    // toString, equals, hashCode
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Moneta a = new Moneta(in.nextInt(), in.nextInt());
        Moneta b = new Moneta(in.nextInt(), in.nextInt());
        System.out.println(a + " e " + b);
        System.out.println(a.equals(b) ? "Stesso valore" : "Valori diversi");
    }
}
```

```test
50
2019
50
2002
>>>
50 cent (2019) e 50 cent (2002)
Stesso valore
```

```test
20
2010
10
2010
>>>
20 cent (2010) e 10 cent (2010)
Valori diversi
```

hint: `@Override public String toString() { return centesimi + " cent (" + anno + ")"; }`
hint: In equals: `if (!(o instanceof Moneta m)) return false; return centesimi == m.centesimi;` e `hashCode` restituisce `Integer.hashCode(centesimi)`.

```java solution
import java.util.Scanner;

class Moneta {
    private final int centesimi;
    private final int anno;

    Moneta(int centesimi, int anno) {
        this.centesimi = centesimi;
        this.anno = anno;
    }

    @Override
    public String toString() {
        return centesimi + " cent (" + anno + ")";
    }

    @Override
    public boolean equals(Object o) {
        if (!(o instanceof Moneta m)) return false;
        return centesimi == m.centesimi;
    }

    @Override
    public int hashCode() {
        return Integer.hashCode(centesimi);
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Moneta a = new Moneta(in.nextInt(), in.nextInt());
        Moneta b = new Moneta(in.nextInt(), in.nextInt());
        System.out.println(a + " e " + b);
        System.out.println(a.equals(b) ? "Stesso valore" : "Valori diversi");
    }
}
```
:::

:::recap
- Ogni classe estende Object, direttamente o indirettamente.
- toString() viene usato da println e dal +: sovrascrivilo per stampare gli oggetti.
- equals(Object o) confronta il contenuto; hashCode va sovrascritto insieme a equals.
- @Override fa controllare al compilatore che stai davvero sovrascrivendo un metodo.
:::
