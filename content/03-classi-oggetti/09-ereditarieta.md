---
id: c3-09
title: L'ereditarietà
goal: Creare sottoclassi che ereditano attributi e metodi, usando extends e super.
minutes: 20
---

## Una classe che ne estende un'altra
Spesso classi diverse hanno una parte in comune: uno studente e un docente sono entrambi persone. Con l'**ereditarietà** scrivi la parte comune una volta, in una **superclasse**, e la riusi nelle **sottoclassi**, che aggiungono solo ciò che hanno in più.

```java run
class Persona {
    protected String nome;
    protected int eta;

    Persona(String nome, int eta) {
        this.nome = nome;
        this.eta = eta;
    }

    String descrizione() {
        return nome + ", " + eta + " anni";
    }
}

class Studente extends Persona {        // Studente È UNA Persona
    private String classe;

    Studente(String nome, int eta, String classe) {
        super(nome, eta);                 // costruttore della superclasse
        this.classe = classe;
    }

    String getClasse() { return classe; }
}

public class Main {
    public static void main(String[] args) {
        Studente s = new Studente("Ada", 16, "3B");
        System.out.println(s.descrizione());   // metodo ereditato
        System.out.println(s.getClasse());     // metodo nuovo
    }
}
```

```output
Ada, 16 anni
3B
```

- `extends` dichiara la superclasse: la sottoclasse **eredita** i suoi attributi e metodi (non i costruttori);
- `super(…)` è la **chiamata alla superclasse**: esegue il suo costruttore e deve essere la **prima** istruzione;
- `protected` rende un attributo visibile anche alle sottoclassi.

> Sottoclasse e superclasse sono legate dalla **relazione «è un»**: uno studente **è una** persona. Se la frase non ha senso (un motore è un'automobile?), l'ereditarietà è sbagliata: serve la composizione («ha un»).

:::quiz
? Quale coppia descrive bene un'ereditarietà?
+ Quadrato extends Figura
- Automobile extends Motore
  ! Un'automobile ha un motore, non è un motore: composizione.
- Classe extends Studente
> Un quadrato è una figura.
:::

## Gerarchie e vantaggi
Le classi formano una **gerarchia di classi**, ad albero. Java ammette **ereditarietà singola**: ogni classe estende **una sola** superclasse (l'ereditarietà multipla, presente in altri linguaggi, in Java si ottiene in parte con le interfacce).

```text
          Veicolo
         /       \
   Automobile   Bicicletta
       |
    Taxi
```

Vantaggi: il codice comune è scritto **una volta**, una correzione nella superclasse vale per tutte le sottoclassi, e il progetto rispecchia le relazioni reali.

```java run
class Veicolo {
    protected int velocita;
    void accelera(int quanto) { velocita += quanto; }
}

class Bicicletta extends Veicolo {
    void suona() { System.out.println("Drin drin!"); }
}

class Automobile extends Veicolo {
    protected int passeggeri;
}

class Taxi extends Automobile {
    double tariffa(int km) { return 3.0 + km * 1.2; }
}

public class Main {
    public static void main(String[] args) {
        Taxi t = new Taxi();
        t.accelera(40);                    // da Veicolo
        t.passeggeri = 2;                  // da Automobile
        System.out.println(t.velocita + " km/h, " + t.passeggeri + " passeggeri, " + t.tariffa(10) + " euro");
        Bicicletta b = new Bicicletta();
        b.accelera(15);
        b.suona();
    }
}
```

```output
40 km/h, 2 passeggeri, 15.0 euro
Drin drin!
```

:::run
Premi **▶ Prova nell'editor** e aggiungi alla gerarchia un `Autobus`, che estende `Veicolo` e ha in più l'attributo `posti`. In `main` crea un autobus da 52 posti, fallo accelerare di 50 e stampa `Autobus: 52 posti a 50 km/h` usando i suoi attributi.
expect: Autobus: 52 posti a 50 km/h

```java solution
class Veicolo {
    protected int velocita;
    void accelera(int quanto) { velocita += quanto; }
}

class Bicicletta extends Veicolo {
    void suona() { System.out.println("Drin drin!"); }
}

class Autobus extends Veicolo {
    protected int posti;
}

class Automobile extends Veicolo {
    protected int passeggeri;
}

class Taxi extends Automobile {
    double tariffa(int km) { return 3.0 + km * 1.2; }
}

public class Main {
    public static void main(String[] args) {
        Taxi t = new Taxi();
        t.accelera(40);
        t.passeggeri = 2;
        System.out.println(t.velocita + " km/h, " + t.passeggeri + " passeggeri, " + t.tariffa(10) + " euro");

        Autobus a = new Autobus();
        a.posti = 52;
        a.accelera(50);
        System.out.println("Autobus: " + a.posti + " posti a " + a.velocita + " km/h");
    }
}
```
:::

:::lessico
- **Ereditarietà** (inheritance): il meccanismo per cui una classe riceve attributi e metodi di un'altra e può aggiungerne di nuovi.
- **Superclasse** (superclass, parent class): la classe da cui un'altra eredita.
- **Sottoclasse** (subclass, child class): la classe che estende un'altra con la parola chiave extends.
- **Gerarchia di classi** (class hierarchy): l'albero formato dalle classi legate dall'ereditarietà.
- **Chiamata alla superclasse** (super): la parola chiave che richiama il costruttore o un metodo della superclasse.
- **Relazione «è un»** (is-a relationship): il legame tra sottoclasse e superclasse: un oggetto della sottoclasse è anche della superclasse.
:::

## Sfida
:::sfida
Scrivi la classe `Cerchio` (attributo `raggio`, metodo `double area()`) e la sottoclasse `Cilindro extends Cerchio` con l'attributo `altezza` e il metodo `double volume()` che usa `area()` della superclasse. Il `main` legge raggio e altezza e stampa area di base e volume con 2 decimali.

```java starter
import java.util.Scanner;

// scrivi qui Cerchio e Cilindro

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Cilindro c = new Cilindro(in.nextDouble(), in.nextDouble());
        System.out.printf("Area di base: %.2f%n", c.area());
        System.out.printf("Volume: %.2f%n", c.volume());
    }
}
```

```test
2
10
>>>
Area di base: 12.57
Volume: 125.66
```

```test
1
1
>>>
Area di base: 3.14
Volume: 3.14
```

hint: Nel costruttore di Cilindro: `super(raggio); this.altezza = altezza;`
hint: `double volume() { return area() * altezza; }` e l'area usa `Math.PI * raggio * raggio`.

```java solution
import java.util.Scanner;

class Cerchio {
    protected double raggio;

    Cerchio(double raggio) {
        this.raggio = raggio;
    }

    double area() {
        return Math.PI * raggio * raggio;
    }
}

class Cilindro extends Cerchio {
    private double altezza;

    Cilindro(double raggio, double altezza) {
        super(raggio);
        this.altezza = altezza;
    }

    double volume() {
        return area() * altezza;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Cilindro c = new Cilindro(in.nextDouble(), in.nextDouble());
        System.out.printf("Area di base: %.2f%n", c.area());
        System.out.printf("Volume: %.2f%n", c.volume());
    }
}
```
:::

:::recap
- class B extends A: B eredita attributi e metodi di A e ne aggiunge altri.
- super(…) chiama il costruttore della superclasse, come prima istruzione.
- protected: visibile anche alle sottoclassi.
- Ereditarietà singola in Java; usala solo per relazioni «è un».
:::
