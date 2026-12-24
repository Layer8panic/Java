---
id: c4-07
title: L'albero binario di ricerca
goal: Costruire un albero binario di ricerca, inserire, cercare e visitare i nodi con la ricorsione.
minutes: 25
---

## Alberi binari
Un **albero binario** è fatto di nodi in cui ognuno ha al massimo due figli, **sinistro** e **destro**. Il nodo in cima è la **radice**; i nodi senza figli sono le **foglie**.

In un **albero binario di ricerca** (BST, *Binary Search Tree*) vale una regola: per ogni nodo, tutti i valori a sinistra sono **minori** e tutti quelli a destra sono **maggiori**. Inserendo 50, 30, 70, 20, 40, 60 si ottiene:

```text
            50
          /    \
        30      70
       /  \    /
     20    40 60
```

Cercare un valore è come il gioco «più alto o più basso»: a ogni nodo si scarta metà dell'albero. Con alberi bilanciati, in un milione di elementi bastano una ventina di confronti.

:::quiz
? Inserisci 10, 5, 15, 3 in un BST vuoto. Dove finisce il 3?
+ Figlio sinistro del 5
- Figlio destro del 5
- Figlio sinistro del 15
> 3 < 10 va a sinistra, arriva al 5; 3 < 5 va ancora a sinistra, dove il posto è libero.
:::

## Inserimento, ricerca e visite
Gli alberi si trattano in modo naturale con la **ricorsione**. La **visita in ordine** (sinistra, nodo, destra) elenca i valori ordinati: un sottoalbero è a sua volta un albero.

```java run
class NodoA {
    int val;
    NodoA sx, dx;
    NodoA(int val) { this.val = val; }
}

class AlberoBST {
    private NodoA radice;

    void inserisci(int x) { radice = ins(radice, x); }

    private NodoA ins(NodoA n, int x) {
        if (n == null) return new NodoA(x);          // posto libero trovato
        if (x < n.val) n.sx = ins(n.sx, x);
        else if (x > n.val) n.dx = ins(n.dx, x);
        return n;                                     // i duplicati vengono ignorati
    }

    boolean contiene(int x) {
        NodoA n = radice;
        while (n != null) {
            if (x == n.val) return true;
            n = x < n.val ? n.sx : n.dx;
        }
        return false;
    }

    void inOrdine(NodoA n, StringBuilder sb) {        // sinistra, nodo, destra
        if (n == null) return;
        inOrdine(n.sx, sb);
        sb.append(n.val).append(' ');
        inOrdine(n.dx, sb);
    }

    void preOrdine(NodoA n, StringBuilder sb) {       // nodo, sinistra, destra
        if (n == null) return;
        sb.append(n.val).append(' ');
        preOrdine(n.sx, sb);
        preOrdine(n.dx, sb);
    }

    int altezza(NodoA n) {
        if (n == null) return 0;
        return 1 + Math.max(altezza(n.sx), altezza(n.dx));
    }

    NodoA getRadice() { return radice; }
}

public class Main {
    public static void main(String[] args) {
        AlberoBST t = new AlberoBST();
        for (int x : new int[] { 50, 30, 70, 20, 40, 60 }) t.inserisci(x);
        StringBuilder a = new StringBuilder(), b = new StringBuilder();
        t.inOrdine(t.getRadice(), a);
        t.preOrdine(t.getRadice(), b);
        System.out.println("in ordine:  " + a);
        System.out.println("pre-ordine: " + b);
        System.out.println("contiene 40? " + t.contiene(40) + ", 45? " + t.contiene(45));
        System.out.println("altezza: " + t.altezza(t.getRadice()));
    }
}
```

```output
in ordine:  20 30 40 50 60 70 
pre-ordine: 50 30 20 40 70 60 
contiene 40? true, 45? false
altezza: 3
```

> La visita **in ordine** di un BST restituisce sempre i valori ordinati: è un modo di ordinare (*tree sort*). Nella libreria, `TreeSet` e `TreeMap` sono alberi di ricerca bilanciati automaticamente.

:::run
Premi **▶ Prova nell'editor** e aggiungi la visita **post-ordine** (sinistra, destra, nodo); stampala.
expect: 20 40 30 60 70 50

```java solution
class NodoA {
    int val;
    NodoA sx, dx;
    NodoA(int val) { this.val = val; }
}

class AlberoBST {
    private NodoA radice;

    void inserisci(int x) { radice = ins(radice, x); }

    private NodoA ins(NodoA n, int x) {
        if (n == null) return new NodoA(x);
        if (x < n.val) n.sx = ins(n.sx, x);
        else if (x > n.val) n.dx = ins(n.dx, x);
        return n;
    }

    void postOrdine(NodoA n, StringBuilder sb) {
        if (n == null) return;
        postOrdine(n.sx, sb);
        postOrdine(n.dx, sb);
        sb.append(n.val).append(' ');
    }

    NodoA getRadice() { return radice; }
}

public class Main {
    public static void main(String[] args) {
        AlberoBST t = new AlberoBST();
        for (int x : new int[] { 50, 30, 70, 20, 40, 60 }) t.inserisci(x);
        StringBuilder c = new StringBuilder();
        t.postOrdine(t.getRadice(), c);
        System.out.println("post-ordine: " + c);
    }
}
```
:::

:::lessico
- **Albero binario** (binary tree): una struttura in cui ogni nodo ha al massimo due figli, sinistro e destro.
- **Radice** (root): il nodo da cui parte l'albero, l'unico senza genitore.
- **Foglia** (leaf): un nodo che non ha figli.
- **Albero binario di ricerca** (binary search tree): un albero binario in cui a sinistra stanno i valori minori e a destra i maggiori di ogni nodo.
- **Visita in ordine** (in-order traversal): la visita che elenca sinistra, nodo, destra e restituisce i valori ordinati.
:::

## Sfida
:::sfida
Un dizionario di parole: inserisci le parole lette (fino a `fine`) in un BST di stringhe, confrontandole con `compareTo` e **contando** i duplicati. Poi stampa le parole in ordine alfabetico con il numero di volte, una per riga (`parola x2`), e infine il numero di parole diverse e l'altezza dell'albero.

```java starter
import java.util.Scanner;

class Nodo {
    String parola;
    int conta = 1;
    Nodo sx, dx;
    Nodo(String p) { parola = p; }
}

class Dizionario {
    private Nodo radice;
    private int diverse;

    void inserisci(String p) {
        // ricorsione con compareTo: < 0 sinistra, > 0 destra, 0 conta++
    }

    void stampa() {
        // visita in ordine
    }

    int diverse() { return diverse; }

    int altezza() {
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Dizionario d = new Dizionario();
        String p = in.next();
        while (!p.equals("fine")) {
            d.inserisci(p);
            p = in.next();
        }
        d.stampa();
        System.out.println("Diverse: " + d.diverse() + ", altezza: " + d.altezza());
    }
}
```

```test
gatto cane topo cane ape gatto cane
fine
>>>
ape x1
cane x3
gatto x2
topo x1
Diverse: 4, altezza: 3
```

```test
fine
>>>
Diverse: 0, altezza: 0
```

hint: `private Nodo ins(Nodo n, String p)`: se n è null fai `diverse++` e restituisci un nuovo nodo; altrimenti `int c = p.compareTo(n.parola);` e scendi a sinistra o destra, o incrementa `n.conta`.
hint: Per stampa e altezza servono metodi privati ricorsivi che ricevono un nodo, chiamati con la radice.

```java solution
import java.util.Scanner;

class Nodo {
    String parola;
    int conta = 1;
    Nodo sx, dx;
    Nodo(String p) { parola = p; }
}

class Dizionario {
    private Nodo radice;
    private int diverse;

    void inserisci(String p) { radice = ins(radice, p); }

    private Nodo ins(Nodo n, String p) {
        if (n == null) {
            diverse++;
            return new Nodo(p);
        }
        int c = p.compareTo(n.parola);
        if (c < 0) n.sx = ins(n.sx, p);
        else if (c > 0) n.dx = ins(n.dx, p);
        else n.conta++;
        return n;
    }

    void stampa() { stampa(radice); }

    private void stampa(Nodo n) {
        if (n == null) return;
        stampa(n.sx);
        System.out.println(n.parola + " x" + n.conta);
        stampa(n.dx);
    }

    int diverse() { return diverse; }

    int altezza() { return altezza(radice); }

    private int altezza(Nodo n) {
        if (n == null) return 0;
        return 1 + Math.max(altezza(n.sx), altezza(n.dx));
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Dizionario d = new Dizionario();
        String p = in.next();
        while (!p.equals("fine")) {
            d.inserisci(p);
            p = in.next();
        }
        d.stampa();
        System.out.println("Diverse: " + d.diverse() + ", altezza: " + d.altezza());
    }
}
```
:::

:::recap
- Albero binario: ogni nodo ha al massimo un figlio sinistro e uno destro.
- BST: a sinistra i minori, a destra i maggiori; la ricerca scarta metà a ogni passo.
- Visite ricorsive: in ordine (sx, nodo, dx) dà i valori ordinati; pre-ordine; post-ordine.
- Nella libreria: TreeSet e TreeMap sono alberi bilanciati.
:::
