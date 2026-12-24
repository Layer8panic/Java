---
id: c3-10
title: La classe Object: toString ed equals
goal: Conoscere la radice della gerarchia e sovrascrivere toString, equals e hashCode.
minutes: 20
---

## Tutte le classi discendono da Object
In Java ogni classe che non dichiara `extends` estende automaticamente **`Object`**, la radice di tutta la gerarchia: la **superclasse universale**. Per questo ogni oggetto ha già alcuni metodi, ereditati da `Object`:

| Metodo | Che cosa fa (versione di Object) |
|---|---|
| `toString()` | restituisce un testo del tipo `Punto@1b6d3586` |
| `equals(Object o)` | confronta i riferimenti, come `==` |
| `hashCode()` | un numero legato all'oggetto, usato da HashMap e HashSet |
| `getClass()` | la classe dell'oggetto |

Queste versioni di base servono a poco: di solito si **sovrascrivono** (*override*), cioè si riscrivono in una versione adatta alla classe. Il primo da sovrascrivere è `toString()`, perché `println` e la concatenazione con `+` lo chiamano da soli:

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

:::run
Premi **▶ Prova nell'editor**, cancella il metodo `toString` (con la sua annotazione) ed esegui: compare il testo di base, `Punto@…`. Poi riscrivilo tu, in modo che lo stesso punto si stampi come `Punto(3, -1)`.
expect: Il punto è Punto(3, -1)

```java solution
class Punto {
    private final int x, y;
    Punto(int x, int y) { this.x = x; this.y = y; }

    @Override
    public String toString() {
        return "Punto(" + x + ", " + y + ")";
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
:::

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

>! Regola: se sovrascrivi `equals`, sovrascrivi anche `hashCode` (il **codice hash**, un numero calcolato dal contenuto), in modo che oggetti uguali abbiano lo stesso hashCode. Altrimenti `HashSet` e `HashMap` (Corso 4) non li riconoscono come uguali.

:::quiz
? Perché `equals` riceve un `Object` e non un `Punto`?
+ Per sovrascrivere il metodo di Object, che ha esattamente questa firma
- Perché i punti sono oggetti
- Per velocità
> Con un parametro Punto creeresti un overload, non un override: le collezioni continuerebbero a usare la versione di Object.
:::

:::lessico
- **Superclasse universale** (root class): `Object`, la classe da cui discendono tutte le altre, direttamente o indirettamente.
- **Sovrascrivere** (to override): ridefinire in una sottoclasse un metodo ereditato, con la stessa firma.
- **Annotazione** (annotation): un'indicazione per il compilatore che inizia con `@`, come `@Override`.
- **Codice hash** (hash code): il numero calcolato da `hashCode()` che le tabelle hash usano per trovare in fretta un oggetto.
:::

## final: le ultime classi della gerarchia
La gerarchia parte da `Object` e scende verso classi sempre più specifiche. Alcune classi si trovano in fondo e **non possono avere sottoclassi**: sono dichiarate `final`. Una **classe final** è una **classe foglia** dell'albero; allo stesso modo un **metodo final** non può essere sovrascritto.

```java
final class Moneta { … }
class MonetaRara extends Moneta { … }    // errore: cannot inherit from final Moneta
```

Nella libreria standard sono `final`, per esempio, `String`, `Math`, `Integer` e le altre classi wrapper. Il motivo è la sicurezza: nessuno può creare una «String modificata» che si comporti in modo diverso dal previsto.

La parola `final` ha tre usi, sempre con lo stesso significato di «non si cambia più»:

| Dove | Significato |
|---|---|
| `final class C` | la classe non si può estendere |
| `final void m()` | il metodo non si può sovrascrivere nelle sottoclassi |
| `final int x` | l'attributo (o la variabile) riceve un valore una volta sola |

```java run
class Documento {
    private final String codice;          // assegnato una volta, nel costruttore

    Documento(String codice) { this.codice = codice; }

    final String intestazione() {          // le sottoclassi non lo possono cambiare
        return "DOC-" + codice;
    }

    String contenuto() { return "vuoto"; }
}

final class Fattura extends Documento {    // nessuno può estendere Fattura
    Fattura(String codice) { super(codice); }

    @Override
    String contenuto() { return "importi"; }
}

public class Main {
    public static void main(String[] args) {
        Fattura f = new Fattura("2026-15");
        System.out.println(f.intestazione() + ": " + f.contenuto());
    }
}
```

```output
DOC-2026-15: importi
```

:::quiz
? Perché non puoi scrivere `class MiaStringa extends String`?
- Perché String è un tipo primitivo
+ Perché String è una classe final
- Perché String non ha costruttori
> Le classi final chiudono la gerarchia: non hanno sottoclassi.
:::

:::lessico
- **Classe final** (final class): una classe che non può essere estesa; chiude un ramo della gerarchia.
- **Metodo final** (final method): un metodo che le sottoclassi non possono sovrascrivere.
- **Classe foglia** (leaf class): una classe senza sottoclassi, in fondo alla gerarchia.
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
