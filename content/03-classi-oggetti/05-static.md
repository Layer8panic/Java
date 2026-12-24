---
id: c3-05
title: Attributi e metodi static
goal: Distinguere ciò che appartiene a ogni oggetto da ciò che appartiene alla classe.
minutes: 20
---

## Della classe o dell'oggetto?
Un attributo normale esiste **in ogni oggetto**: ogni studente ha il suo nome. È un **membro di istanza**. Un attributo `static` invece esiste **una volta sola**, nella classe, ed è condiviso da tutti gli oggetti. È un **membro statico**. Tipico esempio: un contatore degli oggetti creati. Con `static final` si ottiene una **costante di classe**, come `PREZZO` qui sotto.

```java run
class Biglietto {
    static int venduti = 0;        // uno solo, condiviso
    static final double PREZZO = 7.5;
    int numero;                    // uno per ogni biglietto

    Biglietto() {
        venduti++;
        numero = venduti;
    }

    static double incasso() {      // metodo della classe
        return venduti * PREZZO;
    }
}

public class Main {
    public static void main(String[] args) {
        Biglietto a = new Biglietto(), b = new Biglietto(), c = new Biglietto();
        System.out.println("Biglietto di b: n. " + b.numero);
        System.out.println("Venduti: " + Biglietto.venduti);
        System.out.println("Incasso: " + Biglietto.incasso());
    }
}
```

```output
Biglietto di b: n. 2
Venduti: 3
Incasso: 22.5
```

- gli elementi `static` si usano con il **nome della classe**: `Biglietto.venduti`, `Math.sqrt`, `Integer.parseInt`;
- un metodo `static` non ha un oggetto su cui lavorare: **non può** usare gli attributi normali né `this`;
- un metodo normale invece può usare anche quelli static.

:::quiz
? Perché `main` è static?
+ Perché la JVM lo chiama quando non esiste ancora nessun oggetto
- Perché è il metodo più importante
- Perché non restituisce niente
> Per chiamare un metodo normale servirebbe un oggetto; main deve poter partire prima di tutto.
:::

>! L'errore «non-static variable cannot be referenced from a static context» significa che stai usando un attributo normale dentro un metodo static (spesso dentro `main`). Soluzione: crea un oggetto e usa l'attributo attraverso quello.

## Classi di utilità e singleton
Una classe con soli metodi `static` è una **classe di utilità**: non serve creare oggetti, come `Math`. Per evitare che qualcuno li crei per sbaglio, si rende privato il costruttore:

```java run
class Conversioni {
    private Conversioni() { }   // nessuno può fare new Conversioni()

    static double kmInMiglia(double km) { return km * 0.621371; }
    static double celsiusInF(double c) { return c * 9 / 5 + 32; }
}

public class Main {
    public static void main(String[] args) {
        System.out.printf("%.2f miglia%n", Conversioni.kmInMiglia(42.195));
        System.out.println(Conversioni.celsiusInF(37) + " °F");
    }
}
```

```output
26.22 miglia
98.6 °F
```

> Esiste anche il caso opposto: una classe di cui deve esistere **un solo oggetto** (per esempio la configurazione del programma). Si chiama **singleton**: costruttore privato, un attributo `static` con l'unica istanza e un metodo `static` che la restituisce.

:::run
Premi **▶ Prova nell'editor** e aggiungi a `Conversioni` il metodo static `kmhInMs`, che trasforma i chilometri orari in metri al secondo (si divide per 3.6). In `main` stampa `Conversioni.kmhInMs(90) + " m/s"`.
expect: 25.0 m/s

```java solution
class Conversioni {
    private Conversioni() { }

    static double kmInMiglia(double km) { return km * 0.621371; }
    static double celsiusInF(double c) { return c * 9 / 5 + 32; }
    static double kmhInMs(double v) { return v / 3.6; }
}

public class Main {
    public static void main(String[] args) {
        System.out.printf("%.2f miglia%n", Conversioni.kmInMiglia(42.195));
        System.out.println(Conversioni.celsiusInF(37) + " °F");
        System.out.println(Conversioni.kmhInMs(90) + " m/s");
    }
}
```
:::

:::lessico
- **Membro statico** (static member): un attributo o un metodo che appartiene alla classe e non ai singoli oggetti.
- **Membro di istanza** (instance member): un attributo o un metodo legato a ogni singolo oggetto.
- **Classe di utilità** (utility class): una classe che raccoglie solo metodi statici di servizio, come Math.
- **Singleton** (singleton): lo schema di progetto che garantisce che di una classe esista un solo oggetto.
- **Costante di classe** (class constant): un campo static final, con un valore fisso condiviso da tutti.
:::

## Sfida
:::sfida
Scrivi la classe `Utente` con l'attributo `String nome`, un codice `int id` assegnato automaticamente in ordine (1, 2, 3…) da un contatore `static`, e il metodo `static int quanti()`. Il `main` legge dei nomi fino a `fine`, crea un utente per ognuno e stampa `id nome`; alla fine `Utenti: …`.

```java starter
import java.util.Scanner;

class Utente {
    // scrivi qui
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String n = in.next();
        while (!n.equals("fine")) {
            Utente u = new Utente(n);
            System.out.println(u.id + " " + u.nome);
            n = in.next();
        }
        System.out.println("Utenti: " + Utente.quanti());
    }
}
```

```test
ada
bob
cleo
fine
>>>
1 ada
2 bob
3 cleo
Utenti: 3
```

```test
fine
>>>
Utenti: 0
```

hint: `static int creati = 0;` e nel costruttore `creati++; id = creati;`
hint: `static int quanti() { return creati; }`

```java solution
import java.util.Scanner;

class Utente {
    static int creati = 0;
    String nome;
    int id;

    Utente(String nome) {
        this.nome = nome;
        creati++;
        id = creati;
    }

    static int quanti() {
        return creati;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String n = in.next();
        while (!n.equals("fine")) {
            Utente u = new Utente(n);
            System.out.println(u.id + " " + u.nome);
            n = in.next();
        }
        System.out.println("Utenti: " + Utente.quanti());
    }
}
```
:::

:::recap
- static = della classe, condiviso da tutti gli oggetti; si usa con NomeClasse.elemento.
- I metodi static non possono usare attributi normali né this.
- Le classi di utilità (come Math) hanno solo metodi static e costruttore privato.
- Singleton: una classe con un'unica istanza.
:::
