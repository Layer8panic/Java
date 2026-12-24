---
id: c4-03
title: Memoria, garbage collector e Vector
goal: Capire dove vivono variabili e oggetti, che cosa fa il garbage collector e le differenze tra array, Vector e ArrayList.
minutes: 15
---

## Stack e heap
La JVM usa due zone di memoria principali:

- lo **stack**, dove ogni chiamata di metodo ha il suo spazio con le **variabili locali** e i parametri. Quando il metodo finisce, il suo spazio sparisce;
- lo **heap**, dove vivono tutti gli **oggetti** creati con `new` (anche array e stringhe). Le variabili di tipo classe sullo stack contengono solo il **riferimento** all'oggetto.

```text
     STACK (main)                    HEAP
  ┌──────────────────┐        ┌──────────────────────┐
  │ int n = 3        │        │ int[] {4, 8, 15}     │
  │ int[] v ─────────┼──────▶ │                      │
  │ String s ────────┼──────▶ │ "ciao"               │
  └──────────────────┘        └──────────────────────┘
```

:::quiz
? In un metodo scrivi `int[] v = new int[1000];`. Dove stanno i mille numeri?
- Nello stack, insieme a `v`
  ! Nello stack c'è solo `v`, cioè il riferimento.
+ Nello heap, come tutto ciò che si crea con `new`
- Metà nello stack e metà nello heap
> Quando il metodo finisce, `v` sparisce dallo stack. I numeri restano nello heap finché qualcuno non libera quella memoria: lo vedi subito.
:::

## Il garbage collector
In Java gli oggetti non si distruggono a mano. Quando un oggetto non è più raggiungibile da nessun riferimento, diventa **spazzatura**: il **garbage collector** (GC, in italiano **raccoglitore di rifiuti**) prima o poi libera quella memoria in automatico.

```java run
public class Main {
    public static void main(String[] args) {
        StringBuilder a = new StringBuilder("primo");
        StringBuilder b = a;          // due riferimenti, un solo oggetto
        a = new StringBuilder("secondo");
        b = null;                     // ora "primo" non è raggiungibile: è spazzatura
        System.out.println(a);

        Runtime rt = Runtime.getRuntime();
        for (int i = 0; i < 100_000; i++) {
            String tmp = "giro " + i; // ogni giro crea un oggetto che diventa subito spazzatura
        }
        System.gc();                  // un suggerimento alla JVM, non un ordine
        long usata = rt.totalMemory() - rt.freeMemory();
        System.out.println("Memoria usata sotto i 512 MB? " + (usata < 512L * 1024 * 1024));
    }
}
```

```output
secondo
Memoria usata sotto i 512 MB? true
```

> Il GC evita i due errori più tipici del C++: dimenticare di liberare memoria (*memory leak*) e usare memoria già liberata. In cambio non sai **quando** la memoria verrà liberata.

:::quiz
? Quando un oggetto diventa idoneo per il garbage collector?
- Quando il metodo che l'ha creato finisce
+ Quando nessun riferimento raggiungibile punta più a lui
- Quando si chiama System.gc()
> Se un riferimento all'oggetto viene restituito o salvato altrove, l'oggetto sopravvive al metodo che l'ha creato.
:::

## Array, Vector e ArrayList
Un array ha dimensione **fissa**. Le collezioni che crescono riservano spazio in anticipo: lo spazio riservato è la **capacità**, che può essere più grande del numero di elementi. Per collezioni che crescono, Java ha due classi quasi uguali in `java.util`:

| | `Vector` | `ArrayList` |
|---|---|---|
| dimensione | cresce da sola | cresce da sola |
| sincronizzata (sicura con più thread) | sì, quindi più lenta | no, più veloce |
| età | Java 1.0, classe storica | Java 1.2, Collection framework |
| quando usarla | codice vecchio | **sempre**, nei programmi nuovi |

I metodi principali sono gli stessi: `add`, `get`, `set`, `remove`, `size`, `contains`, `indexOf`.

```java run
import java.util.Vector;

public class Main {
    public static void main(String[] args) {
        Vector<String> v = new Vector<>();
        v.add("rosso");
        v.add("verde");
        v.add(0, "blu");                 // inserisce in testa
        System.out.println(v + " size=" + v.size() + " capacità=" + v.capacity());
        v.remove("verde");
        System.out.println(v.firstElement() + " " + v.lastElement() + " " + v.contains("verde"));
    }
}
```

```output
[blu, rosso, verde] size=3 capacità=10
blu rosso false
```

`size` è il numero di elementi; `capacity` lo spazio già riservato. Quando si riempie, l'array interno viene sostituito da uno più grande e copiato: è il trucco di tutte le strutture «che crescono».

:::run
Premi **▶ Prova nell'editor** e sostituisci `Vector` con `ArrayList` (anche nell'import). Togli `capacity()` e `firstElement()`/`lastElement()`, che ArrayList non ha: usa `get(0)` e `get(size() - 1)`.
expect: blu rosso false

```java solution
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<String> v = new ArrayList<>();
        v.add("rosso");
        v.add("verde");
        v.add(0, "blu");
        System.out.println(v + " size=" + v.size());
        v.remove("verde");
        System.out.println(v.get(0) + " " + v.get(v.size() - 1) + " " + v.contains("verde"));
    }
}
```
:::

## I metodi storici di Vector
`Vector` è una **classe storica**: nei programmi più vecchi, e in molti libri, trovi i suoi metodi originali, con nomi diversi ma lo stesso effetto di quelli moderni:

| Metodo storico | Equivalente moderno | Che cosa fa |
|---|---|---|
| `addElement(x)` | `add(x)` | aggiunge in fondo |
| `insertElementAt(x, i)` | `add(i, x)` | inserisce in posizione i |
| `elementAt(i)` | `get(i)` | legge l'elemento in posizione i |
| `setElementAt(x, i)` | `set(i, x)` | sostituisce l'elemento in posizione i |
| `removeElementAt(i)` | `remove(i)` | toglie l'elemento in posizione i |
| `removeElement(x)` | `remove(x)` | toglie la prima occorrenza di x |
| `removeAllElements()` | `clear()` | svuota il vettore |
| `firstElement()`, `lastElement()` | `get(0)`, `get(size() - 1)` | primo e ultimo |

```java run
import java.util.Vector;

public class Main {
    public static void main(String[] args) {
        Vector<Integer> vertici = new Vector<>(4, 2);     // capacità iniziale 4, cresce di 2 alla volta
        for (int i = 1; i <= 5; i++) vertici.addElement(i * 10);
        vertici.insertElementAt(5, 0);
        vertici.setElementAt(99, 2);
        vertici.removeElementAt(3);
        System.out.println(vertici + " elementAt(1)=" + vertici.elementAt(1) + " capacità=" + vertici.capacity());
    }
}
```

```output
[5, 10, 99, 40, 50] elementAt(1)=10 capacità=6
```

:::quiz
? Quale riga moderna fa la stessa cosa di `v.insertElementAt(5, 0)`?
+ `v.add(0, 5);`
- `v.add(5, 0);`
  ! Così il valore è 0 e la posizione 5: nei metodi moderni la posizione viene prima.
- `v.set(0, 5);`
  ! `set` sostituisce l'elemento che c'è già, non ne inserisce uno nuovo.
> Attenzione all'ordine: nei metodi storici prima il valore e poi la posizione, in quelli moderni il contrario.
:::

:::lessico
- **Stack** (stack memory): la zona di memoria che contiene le variabili locali e le chiamate dei metodi.
- **Heap** (heap memory): la zona di memoria in cui vengono creati gli oggetti con new.
- **Raccoglitore di rifiuti** (garbage collector): il componente della JVM che libera la memoria degli oggetti non più raggiungibili.
- **Capacità** (capacity): lo spazio riservato in un Vector o in un ArrayList, che può essere maggiore del numero di elementi.
- **Classe storica** (legacy class): una classe delle prime versioni di Java, come Vector, ancora disponibile ma sostituita da alternative più moderne.
:::

## Sfida
:::sfida
Costruisci il tuo «vettore che cresce». Completa la classe `ListaInteri` con un array interno che parte da capacità 2 e **raddoppia** quando è pieno. `aggiungi` inserisce in fondo, `get` lancia `IndexOutOfBoundsException` con messaggio `indice X` per indici non validi. Il main legge comandi (`A n` aggiunge, `G i` stampa l'elemento) fino a `fine`, poi stampa `size` e `capacità`.

```java starter
import java.util.Scanner;

class ListaInteri {
    private int[] dati = new int[2];
    private int size = 0;

    void aggiungi(int x) {
        // se dati è pieno, crea un array doppio e copia
    }

    int get(int i) {
        return 0;
    }

    int size() { return size; }
    int capacita() { return dati.length; }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ListaInteri l = new ListaInteri();
        String c = in.next();
        while (!c.equals("fine")) {
            int n = in.nextInt();
            if (c.equals("A")) {
                l.aggiungi(n);
            } else {
                try {
                    System.out.println(l.get(n));
                } catch (IndexOutOfBoundsException e) {
                    System.out.println("Errore: " + e.getMessage());
                }
            }
            c = in.next();
        }
        System.out.println("size=" + l.size() + " capacità=" + l.capacita());
    }
}
```

```test
A 5 A 6 A 7 G 2 G 3 A 8 A 9
fine
>>>
7
Errore: indice 3
size=5 capacità=8
```

```test
G 0
fine
>>>
Errore: indice 0
size=0 capacità=2
```

hint: `if (size == dati.length) dati = java.util.Arrays.copyOf(dati, dati.length * 2);` poi `dati[size++] = x;`
hint: In get: `if (i < 0 || i >= size) throw new IndexOutOfBoundsException("indice " + i);`

```java solution
import java.util.Arrays;
import java.util.Scanner;

class ListaInteri {
    private int[] dati = new int[2];
    private int size = 0;

    void aggiungi(int x) {
        if (size == dati.length) {
            dati = Arrays.copyOf(dati, dati.length * 2);
        }
        dati[size++] = x;
    }

    int get(int i) {
        if (i < 0 || i >= size) {
            throw new IndexOutOfBoundsException("indice " + i);
        }
        return dati[i];
    }

    int size() { return size; }
    int capacita() { return dati.length; }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ListaInteri l = new ListaInteri();
        String c = in.next();
        while (!c.equals("fine")) {
            int n = in.nextInt();
            if (c.equals("A")) {
                l.aggiungi(n);
            } else {
                try {
                    System.out.println(l.get(n));
                } catch (IndexOutOfBoundsException e) {
                    System.out.println("Errore: " + e.getMessage());
                }
            }
            c = in.next();
        }
        System.out.println("size=" + l.size() + " capacità=" + l.capacita());
    }
}
```
:::

:::recap
- Stack: variabili locali dei metodi. Heap: tutti gli oggetti creati con new.
- Il garbage collector libera gli oggetti non più raggiungibili; System.gc() è solo un suggerimento.
- Vector e ArrayList crescono da sole; ArrayList è la scelta moderna, Vector è sincronizzata e storica.
- Dietro le quinte crescono copiando i dati in un array più grande.
:::
