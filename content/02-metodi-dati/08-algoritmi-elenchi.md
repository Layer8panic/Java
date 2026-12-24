---
id: c2-08
title: Algoritmi di base sugli elenchi
goal: Cercare, contare, invertire e ordinare, a mano e con la libreria.
minutes: 20
---

## Gli schemi classici
Un **algoritmo** è una sequenza precisa di passi che risolve un problema. Quasi tutti i problemi sugli elenchi si risolvono combinando pochi schemi: l'**accumulatore** (una variabile che raccoglie somme e conteggi), il massimo, la **ricerca lineare** (guardare gli elementi uno per uno finché trovi quello che cerchi). Scriverli a mano almeno una volta è il modo migliore per capirli:

```java run
public class Main {
    static int cerca(int[] a, int x) {          // ricerca lineare
        for (int i = 0; i < a.length; i++) {
            if (a[i] == x) {
                return i;                         // trovato: restituisce la posizione
            }
        }
        return -1;                                // non trovato
    }

    static int conta(int[] a, int x) {
        int c = 0;
        for (int v : a) {
            if (v == x) {
                c++;
            }
        }
        return c;
    }

    static void inverti(int[] a) {
        for (int i = 0, j = a.length - 1; i < j; i++, j--) {
            int t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
    }

    public static void main(String[] args) {
        int[] v = {4, 8, 15, 16, 23, 42, 8};
        System.out.println(cerca(v, 15) + " " + cerca(v, 99));
        System.out.println(conta(v, 8));
        inverti(v);
        for (int x : v) {
            System.out.print(x + " ");
        }
        System.out.println();
    }
}
```

```output
2 -1
2
8 42 23 16 15 8 4
```

> Restituire `-1` per dire «non trovato» è una convenzione diffusissima: anche `indexOf` delle String fa così.

:::quiz
?* In `inverti`, perché il ciclo si ferma quando `i < j` diventa falso?
+ Perché a metà tutti gli scambi sono già stati fatti: continuare rimetterebbe tutto come prima
- Perché altrimenti l'indice esce dall'array
- Non c'è un motivo, si potrebbe andare fino in fondo
> Ogni scambio sistema due elementi: basta arrivare a metà.
:::

## La libreria fa il lavoro pesante
Per gli usi reali Java offre metodi pronti e ottimizzati. Per gli array c'è la classe `Arrays`, per le liste `Collections`:

```java run
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        int[] v = {42, 8, 15, 4, 23};
        Arrays.sort(v);                              // ordina dal più piccolo
        System.out.println(Arrays.toString(v));
        System.out.println(Arrays.binarySearch(v, 23));   // ricerca veloce su array ordinato

        List<String> nomi = new ArrayList<>(List.of("Zoe", "Ada", "Luca"));
        Collections.sort(nomi);
        System.out.println(nomi);
        System.out.println(Collections.max(nomi) + " " + Collections.min(nomi));
        Collections.reverse(nomi);
        System.out.println(nomi);
    }
}
```

```output
[4, 8, 15, 23, 42]
3
[Ada, Luca, Zoe]
Zoe Ada
[Zoe, Luca, Ada]
```

- `Arrays.toString(a)` è il modo comodo per stampare un array (`println(a)` stamperebbe un codice incomprensibile come `[I@1b6d3586`);
- `List.of(…)` crea una lista **immutabile**: per poterla modificare la si copia in un `new ArrayList<>(…)`.

:::run
Premi **▶ Prova nell'editor**, aggiungi in fondo `System.out.println(v);` ed esegui: compare un testo strano come `[I@…`, cioè il tipo e un codice dell'oggetto. Ecco perché si usa `Arrays.toString`.
expect: [Zoe, Luca, Ada]
:::

## Ordinare a mano: il bubble sort
Come funziona un **ordinamento**? Il più semplice è l'**ordinamento a bolle** (*bubble sort*): confronta gli elementi vicini e fai uno **scambio** se sono in ordine sbagliato; ripeti finché serve. I più grandi «salgono» in fondo come bolle.

```java run
import java.util.Arrays;

public class Main {
    static void bubbleSort(int[] a) {
        for (int giro = 0; giro < a.length - 1; giro++) {
            for (int i = 0; i < a.length - 1 - giro; i++) {
                if (a[i] > a[i + 1]) {
                    int t = a[i];
                    a[i] = a[i + 1];
                    a[i + 1] = t;
                }
            }
        }
    }

    public static void main(String[] args) {
        int[] v = {5, 1, 4, 2, 8};
        bubbleSort(v);
        System.out.println(Arrays.toString(v));
    }
}
```

```output
[1, 2, 4, 5, 8]
```

> Il bubble sort è lento sugli elenchi grandi (fa circa n² confronti). `Arrays.sort` usa algoritmi molto più efficienti: nella prossima lezione vedrai come si misura la differenza.

:::run
Premi **▶ Prova nell'editor** e cambia un solo simbolo in `bubbleSort` perché l'ordine diventi **decrescente**.
expect: [8, 5, 4, 2, 1]

```java solution
import java.util.Arrays;

public class Main {
    static void bubbleSort(int[] a) {
        for (int giro = 0; giro < a.length - 1; giro++) {
            for (int i = 0; i < a.length - 1 - giro; i++) {
                if (a[i] < a[i + 1]) {
                    int t = a[i];
                    a[i] = a[i + 1];
                    a[i + 1] = t;
                }
            }
        }
    }

    public static void main(String[] args) {
        int[] v = {5, 1, 4, 2, 8};
        bubbleSort(v);
        System.out.println(Arrays.toString(v));
    }
}
```
:::

:::lessico
- **Algoritmo** (algorithm): una sequenza finita di passi precisi che risolve un problema.
- **Ricerca lineare** (linear search): la ricerca di un valore controllando gli elementi uno dopo l'altro.
- **Accumulatore** (accumulator): una variabile che raccoglie un risultato parziale durante un ciclo, come una somma.
- **Ordinamento** (sorting): la disposizione degli elementi di un elenco in ordine crescente o decrescente.
- **Ordinamento a bolle** (bubble sort): un algoritmo di ordinamento che scambia ripetutamente le coppie vicine fuori ordine.
- **Scambio** (swap): l'operazione che inverte il contenuto di due variabili usando una variabile di appoggio.
:::

## Sfida
:::sfida
Leggi `n` e poi `n` numeri interi. Stampa i numeri **ordinati**, poi la **mediana**: il valore centrale dell'elenco ordinato (se `n` è pari, la media dei due centrali, come double).

```java starter
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[] v = new int[n];
        // leggi, ordina, stampa e calcola la mediana
    }
}
```

```test
5
7
1
9
3
5
>>>
[1, 3, 5, 7, 9]
Mediana: 5.0
```

```test
4
10
2
8
4
>>>
[2, 4, 8, 10]
Mediana: 6.0
```

hint: Dopo `Arrays.sort(v)` il centro è `v[n / 2]` se n è dispari.
hint: Se n è pari: `(v[n / 2 - 1] + v[n / 2]) / 2.0`

```java solution
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) {
            v[i] = in.nextInt();
        }
        Arrays.sort(v);
        System.out.println(Arrays.toString(v));
        double mediana;
        if (n % 2 == 1) {
            mediana = v[n / 2];
        } else {
            mediana = (v[n / 2 - 1] + v[n / 2]) / 2.0;
        }
        System.out.println("Mediana: " + mediana);
    }
}
```
:::

:::recap
- Schemi base: ricerca lineare (restituisce -1 se non trova), conteggio, inversione con due indici.
- `Arrays.sort`, `Arrays.toString`, `Arrays.binarySearch` per gli array; `Collections.sort`, `max`, `min`, `reverse` per le liste.
- Per stampare un array usa `Arrays.toString(a)`.
- Il bubble sort confronta e scambia elementi vicini: semplice ma lento.
:::
