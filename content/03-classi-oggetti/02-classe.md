---
id: c3-02
title: Dichiarare una classe
goal: Scrivere attributi e metodi con parametri e valori di ritorno, e usare this.
minutes: 20
---

## Attributi e metodi
Una classe ben scritta raccoglie i dati di un concetto e le operazioni su quei dati:

```java run
class Rettangolo {
    double base;
    double altezza;

    double area() {
        return base * altezza;
    }

    double perimetro() {
        return 2 * (base + altezza);
    }

    void scala(double fattore) {
        base *= fattore;
        altezza *= fattore;
    }

    boolean quadrato() {
        return base == altezza;
    }
}

public class Main {
    public static void main(String[] args) {
        Rettangolo r = new Rettangolo();
        r.base = 4;
        r.altezza = 2.5;
        System.out.println("Area: " + r.area());
        System.out.println("Perimetro: " + r.perimetro());
        r.scala(2);
        System.out.println("Dopo lo scaling: " + r.base + " x " + r.altezza);
        System.out.println("Quadrato? " + r.quadrato());
    }
}
```

```output
Area: 10.0
Perimetro: 13.0
Dopo lo scaling: 8.0 x 5.0
Quadrato? false
```

Attributi e metodi insieme sono i **membri della classe**. Gli attributi sono variabili **visibili in tutti i metodi** della classe, e ogni oggetto ha la sua copia. Hanno un valore iniziale automatico (0, false, null), a differenza delle variabili locali.

:::quiz
?* Dentro il metodo `area()`, a che cosa si riferisce `base`?
+ All'attributo base dell'oggetto su cui è stato chiamato il metodo
- A una variabile locale di area()
- Al primo rettangolo creato nel programma
> r.area() usa la base di r; un altro rettangolo userebbe la sua.
:::

## La parola this
Dentro un metodo, il **riferimento this** indica **l'oggetto su cui il metodo sta lavorando**. Serve soprattutto quando un parametro ha lo stesso nome di un attributo:

```java run
class Contatore {
    int valore;
    String nome;

    void imposta(String nome, int valore) {
        this.nome = nome;       // attributo = parametro
        this.valore = valore;
    }

    void incrementa() {
        valore++;               // qui this è sottinteso
    }

    void mostra() {
        System.out.println(nome + ": " + valore);
    }
}

public class Main {
    public static void main(String[] args) {
        Contatore visite = new Contatore();
        visite.imposta("Visite", 10);
        visite.incrementa();
        visite.incrementa();
        visite.mostra();
    }
}
```

```output
Visite: 12
```

>! Senza `this`, la riga `nome = nome;` assegnerebbe il parametro a sé stesso e l'attributo resterebbe `null`. È un errore classico, e javac non lo segnala.

:::run
Premi **▶ Prova nell'editor**, togli `this.` dalla riga `this.nome = nome;` ed esegui: compare `null: 12`. Rimetti `this.`, poi crea un secondo contatore, `download`, con il nome «Download» e il valore 5, incrementalo una volta e mostralo.
expect: Download: 6

```java solution
class Contatore {
    int valore;
    String nome;

    void imposta(String nome, int valore) {
        this.nome = nome;
        this.valore = valore;
    }

    void incrementa() {
        valore++;
    }

    void mostra() {
        System.out.println(nome + ": " + valore);
    }
}

public class Main {
    public static void main(String[] args) {
        Contatore visite = new Contatore();
        visite.imposta("Visite", 10);
        visite.incrementa();
        visite.incrementa();
        visite.mostra();

        Contatore download = new Contatore();
        download.imposta("Download", 5);
        download.incrementa();
        download.mostra();
    }
}
```
:::

:::lessico
- **Attributo** (field, instance variable): una variabile dichiarata nella classe, di cui ogni oggetto ha la propria copia.
- **Metodo** (method): un'operazione definita nella classe, che lavora sugli attributi dell'oggetto.
- **Membri della classe** (class members): l'insieme di attributi e metodi dichiarati in una classe.
- **Riferimento this** (this reference): la parola che, dentro un metodo, indica l'oggetto su cui il metodo è stato chiamato.
:::

## Il diagramma delle classi UML
Prima di scrivere il codice, le classi si **progettano** su carta. Lo standard per disegnarle è **UML** (*Unified Modeling Language*), e il disegno si chiama **diagramma delle classi**. Una classe è un rettangolo diviso in tre parti: nome, attributi, metodi.

```text
┌──────────────────────────────┐
│          Rettangolo          │  ← nome della classe
├──────────────────────────────┤
│ - base : double              │  ← attributi:  visibilità nome : tipo
│ - altezza : double           │
├──────────────────────────────┤
│ + area() : double            │  ← metodi:  visibilità nome(parametri) : tipo restituito
│ + scala(fattore : double)    │
│ + quadrato() : boolean       │
└──────────────────────────────┘
```

| Simbolo | Visibilità in Java |
|---|---|
| `+` | `public` |
| `-` | `private` |
| `#` | `protected` |
| `~` | nessun modificatore (visibile nel package) |

I membri `static` si **sottolineano**. Tra le classi si disegnano le **relazioni**:

```text
 Studente ──────▶ Corso          associazione: uno studente conosce i suoi corsi
 Auto ◆──────── Motore           composizione: il motore fa parte dell'auto
 Studente ──────▷ Persona        ereditarietà: uno studente è una persona (triangolo vuoto)
```

La relazione tra auto e motore si chiama **composizione**: l'oggetto è fatto di altri oggetti. Progettare con UML aiuta a ragionare per **astrazione**: di un oggetto del mondo reale si tengono solo le caratteristiche utili al problema. Per un registro di classe uno studente ha nome e voti; il colore degli occhi non serve.

:::quiz
? Nel diagramma UML trovi `- saldo : double`. Come lo scrivi in Java?
+ `private double saldo;`
- `public double saldo;`
- `double saldo();`
> Il meno indica private; il tipo viene dopo i due punti.
:::

:::lessico
- **UML** (Unified Modeling Language): il linguaggio grafico standard per progettare e documentare i programmi a oggetti.
- **Diagramma delle classi** (class diagram): il disegno UML che mostra classi, attributi, metodi e relazioni.
- **Astrazione** (abstraction): la scelta di rappresentare di un oggetto reale solo le caratteristiche utili al problema.
- **Visibilità** (visibility, access modifier): chi può usare un membro della classe: public (+), private (-), protected (#), package (~).
- **Composizione** (composition): la relazione in cui un oggetto è formato da altri oggetti che non esistono senza di lui.
:::

## Sfida
:::sfida
Scrivi la classe `Termometro` con l'attributo `double gradi` e i metodi: `void imposta(double gradi)`, `double fahrenheit()` (F = C · 9 / 5 + 32) e `String descrizione()` che restituisce `freddo` sotto i 10 gradi, `caldo` sopra i 25, altrimenti `mite`. Il `main` legge una temperatura e stampa `°F: …` e la descrizione.

```java starter
import java.util.Scanner;

class Termometro {
    // scrivi qui
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Termometro t = new Termometro();
        t.imposta(in.nextDouble());
        System.out.println("°F: " + t.fahrenheit());
        System.out.println(t.descrizione());
    }
}
```

```test
30
>>>
°F: 86.0
caldo
```

```test
20
>>>
°F: 68.0
mite
```

```test
-5
>>>
°F: 23.0
freddo
```

hint: `void imposta(double gradi) { this.gradi = gradi; }`
hint: `String descrizione() { if (gradi < 10) return "freddo"; … }`

```java solution
import java.util.Scanner;

class Termometro {
    double gradi;

    void imposta(double gradi) {
        this.gradi = gradi;
    }

    double fahrenheit() {
        return gradi * 9 / 5 + 32;
    }

    String descrizione() {
        if (gradi < 10) {
            return "freddo";
        }
        if (gradi > 25) {
            return "caldo";
        }
        return "mite";
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Termometro t = new Termometro();
        t.imposta(in.nextDouble());
        System.out.println("°F: " + t.fahrenheit());
        System.out.println(t.descrizione());
    }
}
```
:::

:::recap
- Gli attributi sono visibili in tutti i metodi della classe; ogni oggetto ne ha una copia.
- I metodi possono avere parametri e valori di ritorno, come i metodi static.
- this indica l'oggetto corrente: this.nome = nome; distingue attributo e parametro.
:::
