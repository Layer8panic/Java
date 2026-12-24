---
id: c3-11
title: Il polimorfismo
goal: Sovrascrivere metodi, usare riferimenti della superclasse e capire il collegamento dinamico.
minutes: 20
---

## Overriding: stesso metodo, comportamento diverso
Una sottoclasse può riscrivere un metodo ereditato, con la stessa firma: lo hai già fatto con `toString`. È la **ridefinizione** del metodo, in inglese *overriding*. Con `super.metodo()` si può comunque usare la versione della superclasse:

```java run
class Dipendente {
    protected String nome;
    protected double stipendioBase;

    Dipendente(String nome, double stipendioBase) {
        this.nome = nome;
        this.stipendioBase = stipendioBase;
    }

    double stipendio() { return stipendioBase; }

    @Override
    public String toString() { return nome + ": " + stipendio(); }
}

class Manager extends Dipendente {
    private double bonus;

    Manager(String nome, double base, double bonus) {
        super(nome, base);
        this.bonus = bonus;
    }

    @Override
    double stipendio() { return super.stipendio() + bonus; }
}

public class Main {
    public static void main(String[] args) {
        Dipendente[] staff = {
            new Dipendente("Bob", 1500),
            new Manager("Ada", 2000, 700),
            new Dipendente("Cleo", 1600)
        };
        double totale = 0;
        for (Dipendente d : staff) {
            System.out.println(d);            // chiama lo stipendio() giusto
            totale += d.stipendio();
        }
        System.out.println("Totale: " + totale);
    }
}
```

```output
Bob: 1500.0
Ada: 2700.0
Cleo: 1600.0
Totale: 5800.0
```

Ecco il **polimorfismo** («molte forme»): l'array è di tipo `Dipendente`, ma quando chiami `d.stipendio()` Java esegue la versione **dell'oggetto reale**. Per Ada, che è un `Manager`, viene usata quella con il bonus.

> Questo meccanismo si chiama **collegamento dinamico** (*dynamic binding*): la scelta del metodo da eseguire avviene durante l'esecuzione, in base all'oggetto, non al tipo della variabile.

:::quiz
? `Dipendente d = new Manager("Ada", 2000, 700);` Quale stipendio() esegue `d.stipendio()`?
- Quello di Dipendente, perché d è di tipo Dipendente
+ Quello di Manager, perché l'oggetto è un Manager
- Nessuno: non si compila
> Il tipo della variabile decide che cosa si può chiamare; l'oggetto decide quale versione viene eseguita.
:::

## Overriding e overloading
Non confonderli:

| | Overriding | Overloading |
|---|---|---|
| dove | sottoclasse | stessa classe (o sottoclasse) |
| firma | **uguale** | parametri **diversi** |
| scelta | durante l'esecuzione (oggetto) | durante la compilazione (argomenti) |

Per questo si parla di due tipi di **collegamento** (*binding*) tra una chiamata e il metodo che verrà eseguito:

- **collegamento statico** (*early binding*): deciso dal compilatore guardando i tipi degli argomenti; vale per l'overloading e per i metodi `static`, `private` e `final`;
- **collegamento dinamico** (*late binding*): deciso durante l'esecuzione guardando l'oggetto reale; vale per i metodi sovrascritti. È il cuore del polimorfismo.

:::quiz
? `Strumento` ha il metodo `void suona()`. La sottoclasse `Chitarra` aggiunge `void suona(int volume)`. Che cos'è?
- Overriding, perché è in una sottoclasse
  ! Per ridefinire un metodo la firma deve essere identica, parametri compresi.
+ Overloading, perché i parametri sono diversi
- Un errore: il nome è già usato
> `Chitarra` si ritrova con due metodi `suona`: quello ereditato, senza parametri, e quello nuovo con il volume.
:::

## Casting tra classi e instanceof
Una variabile della superclasse può contenere un oggetto della sottoclasse (*upcasting*, automatico). Per usare i metodi specifici della sottoclasse serve una **conversione verso il basso** (*downcasting*) esplicita, preceduta da un **controllo del tipo** con `instanceof`:

```java run
class Animale {
    String verso() { return "..."; }
}

class Gatto extends Animale {
    @Override String verso() { return "Miao"; }
    void faLeFusa() { System.out.println("Rrrr"); }
}

class Cane extends Animale {
    @Override String verso() { return "Bau"; }
}

public class Main {
    public static void main(String[] args) {
        Animale[] zoo = { new Gatto(), new Cane(), new Gatto() };
        for (Animale a : zoo) {
            System.out.print(a.verso() + " ");
            if (a instanceof Gatto g) {    // controllo e conversione insieme
                g.faLeFusa();
            } else {
                System.out.println();
            }
        }
    }
}
```

```output
Miao Rrrr
Bau 
Miao Rrrr
```

>! Un cast sbagliato come `(Gatto) new Cane()` si compila ma durante l'esecuzione lancia `ClassCastException`. Per questo si controlla prima con `instanceof`.

:::run
Premi **▶ Prova nell'editor** e aggiungi una classe `Mucca` con il verso `Muu`; mettine una nello zoo.
expect: Muu

```java solution
class Animale {
    String verso() { return "..."; }
}

class Gatto extends Animale {
    @Override String verso() { return "Miao"; }
    void faLeFusa() { System.out.println("Rrrr"); }
}

class Cane extends Animale {
    @Override String verso() { return "Bau"; }
}

class Mucca extends Animale {
    @Override String verso() { return "Muu"; }
}

public class Main {
    public static void main(String[] args) {
        Animale[] zoo = { new Gatto(), new Cane(), new Gatto(), new Mucca() };
        for (Animale a : zoo) {
            System.out.print(a.verso() + " ");
            if (a instanceof Gatto g) {
                g.faLeFusa();
            } else {
                System.out.println();
            }
        }
    }
}
```
:::

:::lessico
- **Polimorfismo** (polymorphism): la capacità di uno stesso messaggio di produrre comportamenti diversi a seconda dell'oggetto che lo riceve.
- **Ridefinizione** (overriding): la nuova versione, scritta nella sottoclasse, di un metodo ereditato.
- **Collegamento dinamico** (dynamic binding): la scelta del metodo da eseguire fatta durante l'esecuzione, in base al tipo reale dell'oggetto.
- **Conversione verso il basso** (downcasting): il cast da un tipo superclasse a un tipo sottoclasse, da controllare con instanceof.
- **Controllo del tipo** (instanceof): l'operatore che verifica se un oggetto appartiene a una certa classe.
:::

## Sfida
:::sfida
Completa le sottoclassi di `Forma`: `Rettangolo` (base, altezza) e `Cerchio` (raggio), che sovrascrivono `area()` e `nome()`. Il `main` legge le forme (`R base altezza` oppure `C raggio`) fino a `fine` e stampa per ognuna `nome: area` con 2 decimali, poi l'area totale.

```java starter
import java.util.ArrayList;
import java.util.Scanner;

class Forma {
    double area() { return 0; }
    String nome() { return "forma"; }
}

// scrivi qui Rettangolo e Cerchio

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<Forma> forme = new ArrayList<>();
        String t = in.next();
        while (!t.equals("fine")) {
            if (t.equals("R")) {
                forme.add(new Rettangolo(in.nextDouble(), in.nextDouble()));
            } else {
                forme.add(new Cerchio(in.nextDouble()));
            }
            t = in.next();
        }
        double tot = 0;
        for (Forma f : forme) {
            System.out.printf("%s: %.2f%n", f.nome(), f.area());
            tot += f.area();
        }
        System.out.printf("Totale: %.2f%n", tot);
    }
}
```

```test
R 3 4
C 1
fine
>>>
rettangolo: 12.00
cerchio: 3.14
Totale: 15.14
```

```test
C 2
fine
>>>
cerchio: 12.57
Totale: 12.57
```

hint: `class Rettangolo extends Forma { … @Override double area() { return base * altezza; } @Override String nome() { return "rettangolo"; } }`
hint: Il cerchio: `Math.PI * raggio * raggio` e nome `cerchio`.

```java solution
import java.util.ArrayList;
import java.util.Scanner;

class Forma {
    double area() { return 0; }
    String nome() { return "forma"; }
}

class Rettangolo extends Forma {
    private final double base, altezza;
    Rettangolo(double base, double altezza) { this.base = base; this.altezza = altezza; }
    @Override double area() { return base * altezza; }
    @Override String nome() { return "rettangolo"; }
}

class Cerchio extends Forma {
    private final double raggio;
    Cerchio(double raggio) { this.raggio = raggio; }
    @Override double area() { return Math.PI * raggio * raggio; }
    @Override String nome() { return "cerchio"; }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<Forma> forme = new ArrayList<>();
        String t = in.next();
        while (!t.equals("fine")) {
            if (t.equals("R")) {
                forme.add(new Rettangolo(in.nextDouble(), in.nextDouble()));
            } else {
                forme.add(new Cerchio(in.nextDouble()));
            }
            t = in.next();
        }
        double tot = 0;
        for (Forma f : forme) {
            System.out.printf("%s: %.2f%n", f.nome(), f.area());
            tot += f.area();
        }
        System.out.printf("Totale: %.2f%n", tot);
    }
}
```
:::

:::recap
- Overriding: la sottoclasse riscrive un metodo con la stessa firma; super.metodo() chiama la versione originale.
- Polimorfismo: una variabile della superclasse può contenere oggetti delle sottoclassi, e il metodo eseguito è quello dell'oggetto (collegamento dinamico).
- Overloading = parametri diversi, scelto in compilazione; overriding = stessa firma, scelto in esecuzione.
- instanceof controlla il tipo prima di un downcasting; un cast sbagliato lancia ClassCastException.
:::
