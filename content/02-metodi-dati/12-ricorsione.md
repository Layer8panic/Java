---
id: c2-12
title: La ricorsione
goal: Risolvere problemi con metodi che chiamano sé stessi.
minutes: 20
---

## Un metodo che chiama sé stesso
Un metodo **ricorsivo** risolve un problema chiamando sé stesso su una versione **più piccola** dello stesso problema. Esempio classico, il fattoriale: 5! = 5 · 4 · 3 · 2 · 1, cioè 5! = 5 · 4!

```java run
public class Main {
    static long fattoriale(int n) {
        if (n <= 1) {           // caso base: la risposta è immediata
            return 1;
        }
        return n * fattoriale(n - 1);   // passo ricorsivo: problema più piccolo
    }

    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) {
            System.out.println(i + "! = " + fattoriale(i));
        }
        System.out.println("20! = " + fattoriale(20));
    }
}
```

```output
1! = 1
2! = 2
3! = 6
4! = 24
5! = 120
20! = 2432902008176640000
```

Ogni metodo ricorsivo ha due ingredienti:

1. il **caso base**: un caso così semplice che la risposta è immediata;
2. il **passo ricorsivo**: una chiamata su un problema più piccolo, che si avvicina al caso base.

> Abbiamo usato `long` perché il fattoriale cresce velocissimo: 13! non entra più in un `int`.

:::quiz
? Che cosa succede se in un metodo ricorsivo manca il caso base?
- Il metodo restituisce 0
+ Si chiama all'infinito finché la memoria delle chiamate si esaurisce: StackOverflowError
- Il compilatore lo segnala come errore
> Ogni chiamata occupa un po' di memoria (lo stack): senza caso base le chiamate non finiscono mai.
:::

## Come lavora: la pila delle chiamate
Quando `fattoriale(3)` chiama `fattoriale(2)`, la prima chiamata resta **in attesa**. Le chiamate si impilano e poi si risolvono a ritroso:

```text
fattoriale(3) = 3 * fattoriale(2)
                    fattoriale(2) = 2 * fattoriale(1)
                                        fattoriale(1) = 1      ← caso base
                    fattoriale(2) = 2 * 1 = 2
fattoriale(3) = 3 * 2 = 6
```

Questa pila si chiama **pila delle chiamate** (*call stack*). Se il caso base manca, le chiamate non finiscono mai, la pila si riempie e Java si ferma con un **traboccamento della pila**, lo `StackOverflowError`. È la stessa pila che vedi nello *stack trace* quando un programma Java si ferma per un'eccezione.

```java editor
public class Main {
    static long fattoriale(int n) {
        // qui manca il caso base
        return n * fattoriale(n - 1);
    }

    public static void main(String[] args) {
        System.out.println("5! = " + fattoriale(5));
    }
}
```

:::run
Nell'editor c'è il fattoriale **senza** caso base: eseguilo e guarda lo `StackOverflowError`. Poi aggiungi il caso base (se `n <= 1` restituisci 1) e riesegui.
expect: 5! = 120

```java solution
public class Main {
    static long fattoriale(int n) {
        if (n <= 1) {
            return 1;
        }
        return n * fattoriale(n - 1);
    }

    public static void main(String[] args) {
        System.out.println("5! = " + fattoriale(5));
    }
}
```
:::

## Ricorsione su testi e numeri
La ricorsione è naturale per tutto ciò che si può definire «in termini di sé stesso»:

```java run
public class Main {
    static int sommaCifre(int n) {
        if (n < 10) {
            return n;
        }
        return n % 10 + sommaCifre(n / 10);
    }

    static boolean palindromo(String s) {
        if (s.length() <= 1) {
            return true;
        }
        if (s.charAt(0) != s.charAt(s.length() - 1)) {
            return false;
        }
        return palindromo(s.substring(1, s.length() - 1));
    }

    static int potenza(int base, int esp) {
        if (esp == 0) {
            return 1;
        }
        return base * potenza(base, esp - 1);
    }

    public static void main(String[] args) {
        System.out.println(sommaCifre(2024));
        System.out.println(palindromo("radar") + " " + palindromo("java"));
        System.out.println(potenza(2, 10));
    }
}
```

```output
8
true false
1024
```

>! La ricorsione è elegante ma non sempre efficiente: la versione ricorsiva «ingenua» di Fibonacci ricalcola gli stessi valori milioni di volte. Quando un ciclo basta, il ciclo è spesso la scelta migliore. Nel Corso 4 vedrai gli alberi, dove la ricorsione è invece la strada naturale.

:::quiz
?* `sommaCifre(2024)` risolve il problema chiamando sé stesso. Con quale valore?
+ `sommaCifre(202)`
- `sommaCifre(2023)`
- `sommaCifre(4)`
  ! 4 è l'ultima cifra, quella che viene sommata subito.
> `2024 / 10` vale 202: a ogni chiamata il numero perde l'ultima cifra, finché ne resta una sola (il caso base).
:::

:::lessico
- **Ricorsione** (recursion): la tecnica in cui un metodo risolve un problema chiamando sé stesso su un caso più piccolo.
- **Caso base** (base case): la situazione in cui il metodo ricorsivo risponde subito, senza chiamarsi di nuovo.
- **Passo ricorsivo** (recursive step): la parte del metodo che si richiama su un problema ridotto.
- **Pila delle chiamate** (call stack): la zona di memoria che tiene traccia dei metodi in esecuzione e delle loro variabili.
- **Traboccamento della pila** (stack overflow): l'errore che si verifica quando le chiamate ricorsive non si fermano e riempiono la pila.
:::

## Sfida
:::sfida
Scrivi un metodo ricorsivo `static int mcd(int a, int b)` che calcola il massimo comun divisore con l'algoritmo di Euclide: se `b` è 0 il risultato è `a`, altrimenti è `mcd(b, a % b)`. Il `main` legge due numeri e stampa `MCD: …`.

```java starter
import java.util.Scanner;

public class Main {
    // scrivi qui il metodo ricorsivo mcd

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        // stampa il risultato
    }
}
```

```test
48
18
>>>
MCD: 6
```

```test
17
5
>>>
MCD: 1
```

```test
100
75
>>>
MCD: 25
```

hint: Caso base: `if (b == 0) return a;`
hint: Passo ricorsivo: `return mcd(b, a % b);`

```java solution
import java.util.Scanner;

public class Main {
    static int mcd(int a, int b) {
        if (b == 0) {
            return a;
        }
        return mcd(b, a % b);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        System.out.println("MCD: " + mcd(a, b));
    }
}
```
:::

:::recap
- Un metodo ricorsivo chiama sé stesso su un problema più piccolo.
- Servono sempre un caso base e un passo che si avvicina al caso base.
- Senza caso base le chiamate non finiscono: StackOverflowError.
- Le chiamate in attesa formano lo stack, lo stesso che vedi negli stack trace.
:::
