---
id: c3-07
title: Programmi a oggetti e array di oggetti
goal: Gestire collezioni di oggetti e distribuire i compiti tra più classi.
minutes: 20
---

## Array e liste di oggetti
Un array può contenere oggetti: è un **array di oggetti**. Attenzione: `new Prodotto[3]` crea un array di **3 riferimenti nulli**, non tre prodotti: ogni elemento va creato con `new`.

```java run
class Prodotto {
    private String nome;
    private double prezzo;

    Prodotto(String nome, double prezzo) {
        this.nome = nome;
        this.prezzo = prezzo;
    }

    String getNome() { return nome; }
    double getPrezzo() { return prezzo; }
}

public class Main {
    public static void main(String[] args) {
        Prodotto[] catalogo = new Prodotto[3];
        catalogo[0] = new Prodotto("Penna", 1.20);
        catalogo[1] = new Prodotto("Quaderno", 2.50);
        catalogo[2] = new Prodotto("Zaino", 34.90);

        Prodotto caro = catalogo[0];
        double totale = 0;
        for (Prodotto p : catalogo) {
            totale += p.getPrezzo();
            if (p.getPrezzo() > caro.getPrezzo()) {
                caro = p;
            }
        }
        System.out.printf("Totale: %.2f%n", totale);
        System.out.println("Il più caro: " + caro.getNome());
    }
}
```

```output
Totale: 38.60
Il più caro: Zaino
```

>! Se dimentichi di creare un elemento, `catalogo[i].getNome()` lancia `NullPointerException`: l'elemento vale ancora `null`.

Quando il numero di oggetti cambia, si usa `ArrayList<Prodotto>`, esattamente come hai fatto con le String.

:::quiz
? `Prodotto[] v = new Prodotto[5];` Quanti oggetti Prodotto esistono dopo questa riga?
+ Nessuno: ci sono 5 riferimenti null
- 5
- 1
> L'array contiene riferimenti; gli oggetti vanno creati uno per uno con new.
:::

## Dividere i compiti tra classi
Un programma a oggetti ben progettato ha classi diverse con responsabilità diverse, che lavorano insieme chiamandosi i metodi: la **collaborazione tra classi**. Per esempio una **classe contenitore** `Carrello` che **contiene** dei prodotti e sa calcolare il totale: è una relazione di **composizione** («ha un»).

```java run
import java.util.ArrayList;

class Prodotto {
    private final String nome;
    private final double prezzo;
    Prodotto(String nome, double prezzo) { this.nome = nome; this.prezzo = prezzo; }
    String getNome() { return nome; }
    double getPrezzo() { return prezzo; }
}

class Carrello {
    private final ArrayList<Prodotto> righe = new ArrayList<>();

    void aggiungi(Prodotto p) { righe.add(p); }

    double totale() {
        double t = 0;
        for (Prodotto p : righe) {
            t += p.getPrezzo();
        }
        return t;
    }

    int quanti() { return righe.size(); }
}

public class Main {
    public static void main(String[] args) {
        Carrello c = new Carrello();
        c.aggiungi(new Prodotto("Libro", 18));
        c.aggiungi(new Prodotto("Penne", 3.5));
        System.out.println(c.quanti() + " articoli, totale " + c.totale());
    }
}
```

```output
2 articoli, totale 21.5
```

> `final` su un attributo vuol dire che, una volta impostato nel costruttore, non cambia più. Un oggetto con tutti gli attributi final si dice **immutabile**, come le String.

:::run
Premi **▶ Prova nell'editor** e dai al carrello un compito in più: il metodo `Prodotto piuCaro()`, che scorre le righe e restituisce il prodotto con il prezzo più alto. In `main` stampa `"Il più caro: "` e il suo nome.
expect: Il più caro: Libro

```java solution
import java.util.ArrayList;

class Prodotto {
    private final String nome;
    private final double prezzo;
    Prodotto(String nome, double prezzo) { this.nome = nome; this.prezzo = prezzo; }
    String getNome() { return nome; }
    double getPrezzo() { return prezzo; }
}

class Carrello {
    private final ArrayList<Prodotto> righe = new ArrayList<>();

    void aggiungi(Prodotto p) { righe.add(p); }

    double totale() {
        double t = 0;
        for (Prodotto p : righe) {
            t += p.getPrezzo();
        }
        return t;
    }

    Prodotto piuCaro() {
        Prodotto caro = righe.get(0);
        for (Prodotto p : righe) {
            if (p.getPrezzo() > caro.getPrezzo()) {
                caro = p;
            }
        }
        return caro;
    }

    int quanti() { return righe.size(); }
}

public class Main {
    public static void main(String[] args) {
        Carrello c = new Carrello();
        c.aggiungi(new Prodotto("Libro", 18));
        c.aggiungi(new Prodotto("Penne", 3.5));
        System.out.println(c.quanti() + " articoli, totale " + c.totale());
        System.out.println("Il più caro: " + c.piuCaro().getNome());
    }
}
```
:::

:::lessico
- **Array di oggetti** (array of objects): un array i cui elementi sono riferimenti a oggetti, inizialmente tutti null.
- **Responsabilità** (responsibility): il compito che una classe svolge nel programma.
- **Collaborazione tra classi** (class collaboration): il lavoro comune di più classi che si chiamano i metodi a vicenda.
- **Classe contenitore** (container class): una classe che gestisce un elenco di altri oggetti, come un registro di studenti.
:::

## Sfida
:::sfida
Il programma legge dei dischi rigidi, uno per riga, nel formato `modello capacitàGB prezzo`, fino a `fine`. Completa la classe `Disco` con il metodo `double prezzoPerGB()` e stampa il modello con il **miglior rapporto prezzo/GB** (il più basso) e il suo valore con 4 decimali.

```java starter
import java.util.ArrayList;
import java.util.Scanner;

class Disco {
    private final String modello;
    private final int capacita;
    private final double prezzo;

    Disco(String modello, int capacita, double prezzo) {
        this.modello = modello;
        this.capacita = capacita;
        this.prezzo = prezzo;
    }

    String getModello() { return modello; }
    // scrivi prezzoPerGB()
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<Disco> dischi = new ArrayList<>();
        String m = in.next();
        while (!m.equals("fine")) {
            dischi.add(new Disco(m, in.nextInt(), in.nextDouble()));
            m = in.next();
        }
        // trova e stampa il migliore
    }
}
```

```test
DiscoA 1000 49.90
DiscoB 2000 79.90
DiscoC 500 29.90
fine
>>>
Migliore: DiscoB
Prezzo per GB: 0.0400
```

```test
Unico 4000 99.00
fine
>>>
Migliore: Unico
Prezzo per GB: 0.0248
```

hint: `double prezzoPerGB() { return prezzo / capacita; }`
hint: Parti da `Disco best = dischi.get(0);` e confronta con un for-each. Poi `System.out.printf("Prezzo per GB: %.4f%n", best.prezzoPerGB());`

```java solution
import java.util.ArrayList;
import java.util.Scanner;

class Disco {
    private final String modello;
    private final int capacita;
    private final double prezzo;

    Disco(String modello, int capacita, double prezzo) {
        this.modello = modello;
        this.capacita = capacita;
        this.prezzo = prezzo;
    }

    String getModello() { return modello; }

    double prezzoPerGB() { return prezzo / capacita; }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<Disco> dischi = new ArrayList<>();
        String m = in.next();
        while (!m.equals("fine")) {
            dischi.add(new Disco(m, in.nextInt(), in.nextDouble()));
            m = in.next();
        }
        Disco best = dischi.get(0);
        for (Disco d : dischi) {
            if (d.prezzoPerGB() < best.prezzoPerGB()) {
                best = d;
            }
        }
        System.out.println("Migliore: " + best.getModello());
        System.out.printf("Prezzo per GB: %.4f%n", best.prezzoPerGB());
    }
}
```
:::

:::recap
- new Tipo[n] crea n riferimenti null: ogni oggetto va creato con new.
- ArrayList<Classe> gestisce elenchi di oggetti di lunghezza variabile.
- Composizione: un oggetto ne contiene altri («ha un»), e ogni classe ha la sua responsabilità.
- final sugli attributi li rende immodificabili dopo il costruttore.
:::
