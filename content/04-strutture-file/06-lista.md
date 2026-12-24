---
id: c4-06
title: La lista concatenata
goal: Costruire una lista di nodi collegati da riferimenti e scorrerla, inserire e cancellare.
minutes: 25
---

## Nodi e riferimenti
In un array gli elementi stanno uno accanto all'altro. In una **lista concatenata** (*linked list*) ogni elemento è un **nodo** separato nello heap che contiene il dato e il **riferimento al nodo successivo**. L'ultimo nodo punta a `null`. Visitare tutti i nodi seguendo i riferimenti si chiama **attraversamento**.

```text
 testa
   │
   ▼
 ┌────┬───┐    ┌────┬───┐    ┌────┬──────┐
 │ 12 │ ●─┼──▶ │ 7  │ ●─┼──▶ │ 30 │ null │
 └────┴───┘    └────┴───┘    └────┴──────┘
```

Vantaggi: inserire o togliere in testa costa sempre poco, non serve spostare niente e la lista cresce di un nodo alla volta. Svantaggio: per arrivare all'elemento *i* bisogna scorrere i nodi dall'inizio.

Per togliere un nodo non si cancella niente: lo si «salta», collegando il nodo prima direttamente a quello dopo.

:::quiz
?* Nel disegno vuoi togliere il 7. Quale riferimento devi cambiare?
- Quello del 7, che deve puntare a `null`
  ! Il 12 continuerebbe a puntare al 7, e il 30 si perderebbe.
- La testa, che deve puntare al 30
  ! Così perderesti anche il 12.
+ Quello del 12, che deve puntare al 30
> Dopo la modifica nessuno punta più al 7: ci penserà il garbage collector.
:::

## Una lista di interi
In Java un nodo è una classe con due attributi: il dato e `next`, il riferimento al nodo successivo.

```java run
class Nodo {
    int dato;
    Nodo next;
    Nodo(int dato, Nodo next) { this.dato = dato; this.next = next; }
}

class Lista {
    private Nodo testa;
    private int size;

    void aggiungiInTesta(int x) {
        testa = new Nodo(x, testa);
        size++;
    }

    void aggiungiInFondo(int x) {
        Nodo nuovo = new Nodo(x, null);
        if (testa == null) {
            testa = nuovo;
        } else {
            Nodo p = testa;
            while (p.next != null) p = p.next;   // arriva all'ultimo
            p.next = nuovo;
        }
        size++;
    }

    boolean rimuovi(int x) {                     // toglie la prima occorrenza
        if (testa == null) return false;
        if (testa.dato == x) { testa = testa.next; size--; return true; }
        Nodo p = testa;
        while (p.next != null && p.next.dato != x) p = p.next;
        if (p.next == null) return false;
        p.next = p.next.next;                    // «salta» il nodo: il GC lo eliminerà
        size--;
        return true;
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder("[");
        for (Nodo p = testa; p != null; p = p.next) {
            sb.append(p.dato);
            if (p.next != null) sb.append(" → ");
        }
        return sb.append("]").toString();
    }

    int size() { return size; }
}

public class Main {
    public static void main(String[] args) {
        Lista l = new Lista();
        l.aggiungiInFondo(7);
        l.aggiungiInFondo(30);
        l.aggiungiInTesta(12);
        System.out.println(l + " size " + l.size());
        System.out.println(l.rimuovi(7) + " " + l.rimuovi(99));
        System.out.println(l + " size " + l.size());
    }
}
```

```output
[12 → 7 → 30] size 3
true false
[12 → 30] size 2
```

>! L'errore tipico è dimenticare il caso della lista vuota (`testa == null`): accedere a `testa.next` lancia `NullPointerException`.

:::run
Premi **▶ Prova nell'editor** e aggiungi alla classe `Lista` il metodo `int somma()` che scorre i nodi; stampa la somma della lista finale.
expect: 42

```java solution
class Nodo {
    int dato;
    Nodo next;
    Nodo(int dato, Nodo next) { this.dato = dato; this.next = next; }
}

class Lista {
    private Nodo testa;
    private int size;

    void aggiungiInTesta(int x) {
        testa = new Nodo(x, testa);
        size++;
    }

    void aggiungiInFondo(int x) {
        Nodo nuovo = new Nodo(x, null);
        if (testa == null) {
            testa = nuovo;
        } else {
            Nodo p = testa;
            while (p.next != null) p = p.next;
            p.next = nuovo;
        }
        size++;
    }

    boolean rimuovi(int x) {
        if (testa == null) return false;
        if (testa.dato == x) { testa = testa.next; size--; return true; }
        Nodo p = testa;
        while (p.next != null && p.next.dato != x) p = p.next;
        if (p.next == null) return false;
        p.next = p.next.next;
        size--;
        return true;
    }

    int somma() {
        int s = 0;
        for (Nodo p = testa; p != null; p = p.next) s += p.dato;
        return s;
    }

    int size() { return size; }
}

public class Main {
    public static void main(String[] args) {
        Lista l = new Lista();
        l.aggiungiInFondo(7);
        l.aggiungiInFondo(30);
        l.aggiungiInTesta(12);
        l.rimuovi(7);
        System.out.println(l.somma());
    }
}
```
:::

## LinkedList nella libreria
`java.util.LinkedList` è una lista doppiamente concatenata (ogni nodo conosce anche il precedente). Implementa sia `List` sia `Deque`, quindi si usa anche come pila o coda:

```java run
import java.util.LinkedList;

public class Main {
    public static void main(String[] args) {
        LinkedList<String> l = new LinkedList<>();
        l.add("b");
        l.addFirst("a");
        l.addLast("c");
        System.out.println(l + " primo=" + l.getFirst() + " ultimo=" + l.getLast());
        l.removeFirst();
        System.out.println(l);
    }
}
```

```output
[a, b, c] primo=a ultimo=c
[b, c]
```

:::run
Premi **▶ Prova nell'editor** e togli anche l'ultimo elemento, con il metodo gemello di `removeFirst`. Poi stampa la lista e, dopo uno spazio, quanti elementi ha.
expect: [b] 1

```java solution
import java.util.LinkedList;

public class Main {
    public static void main(String[] args) {
        LinkedList<String> l = new LinkedList<>();
        l.add("b");
        l.addFirst("a");
        l.addLast("c");
        System.out.println(l + " primo=" + l.getFirst() + " ultimo=" + l.getLast());
        l.removeFirst();
        System.out.println(l);
        l.removeLast();
        System.out.println(l + " " + l.size());
    }
}
```
:::

:::lessico
- **Lista concatenata** (linked list): una sequenza di nodi in cui ognuno contiene un dato e il riferimento al successivo.
- **Nodo** (node): l'elemento di una struttura collegata, con il dato e i riferimenti ad altri nodi.
- **Testa** (head): il riferimento al primo nodo della lista.
- **Lista doppiamente concatenata** (doubly linked list): una lista in cui ogni nodo conosce sia il successivo sia il precedente.
- **Attraversamento** (traversal): la visita di tutti i nodi seguendo i riferimenti dal primo all'ultimo.
:::

## Sfida
:::sfida
Completa la lista **ordinata**: `inserisci` mette ogni numero al posto giusto in ordine crescente (anche i duplicati), `invertita()` restituisce una stringa con gli elementi dal più grande al più piccolo separati da spazio, **senza** usare array o ArrayList (suggerimento: ricorsione). Il main legge numeri fino a 0.

```java starter
import java.util.Scanner;

class Nodo {
    int dato;
    Nodo next;
    Nodo(int dato, Nodo next) { this.dato = dato; this.next = next; }
}

class ListaOrdinata {
    private Nodo testa;

    void inserisci(int x) {
        // trova il punto giusto e collega il nuovo nodo
    }

    String crescente() {
        StringBuilder sb = new StringBuilder();
        for (Nodo p = testa; p != null; p = p.next) sb.append(p.dato).append(' ');
        return sb.toString().trim();
    }

    String invertita() {
        return "";
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ListaOrdinata l = new ListaOrdinata();
        int x = in.nextInt();
        while (x != 0) {
            l.inserisci(x);
            x = in.nextInt();
        }
        System.out.println(l.crescente());
        System.out.println(l.invertita());
    }
}
```

```test
5 2 9 2 7 0
>>>
2 2 5 7 9
9 7 5 2 2
```

```test
0
>>>


```

```test
-3 4 0
>>>
-3 4
4 -3
```

hint: Inserimento: se la lista è vuota o `x <= testa.dato`, il nuovo nodo diventa la testa. Altrimenti avanza con `p` finché `p.next != null && p.next.dato < x`.
hint: Ricorsione: `inv(Nodo p)` restituisce `""` se p è null, altrimenti `inv(p.next) + " " + p.dato`; alla fine fai `trim()`.

```java solution
import java.util.Scanner;

class Nodo {
    int dato;
    Nodo next;
    Nodo(int dato, Nodo next) { this.dato = dato; this.next = next; }
}

class ListaOrdinata {
    private Nodo testa;

    void inserisci(int x) {
        if (testa == null || x <= testa.dato) {
            testa = new Nodo(x, testa);
            return;
        }
        Nodo p = testa;
        while (p.next != null && p.next.dato < x) p = p.next;
        p.next = new Nodo(x, p.next);
    }

    String crescente() {
        StringBuilder sb = new StringBuilder();
        for (Nodo p = testa; p != null; p = p.next) sb.append(p.dato).append(' ');
        return sb.toString().trim();
    }

    private String inv(Nodo p) {
        if (p == null) return "";
        return inv(p.next) + " " + p.dato;
    }

    String invertita() {
        return inv(testa).trim();
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ListaOrdinata l = new ListaOrdinata();
        int x = in.nextInt();
        while (x != 0) {
            l.inserisci(x);
            x = in.nextInt();
        }
        System.out.println(l.crescente());
        System.out.println(l.invertita());
    }
}
```
:::

:::recap
- Una lista concatenata è fatta di nodi: dato + riferimento al successivo; l'ultimo punta a null.
- Si scorre con for (Nodo p = testa; p != null; p = p.next).
- Inserire o togliere significa cambiare i riferimenti next; occhio alla lista vuota.
- java.util.LinkedList: lista doppia, usabile anche come pila e coda.
:::
