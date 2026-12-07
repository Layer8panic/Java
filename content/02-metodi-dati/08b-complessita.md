---
id: c2-complessita
title: La complessità computazionale
goal: Misurare quanto lavora un algoritmo al crescere dei dati e confrontare algoritmi diversi per lo stesso problema.
minutes: 20
---

## Contare le operazioni
Due programmi possono dare lo stesso risultato ma impiegare tempi molto diversi. Per confrontarli non si usa il cronometro (dipende dal computer), ma si **contano le operazioni fondamentali** in funzione della quantità di dati, che si indica con *n*.

Esempio: cercare un valore in un array. La **ricerca sequenziale** controlla gli elementi uno dopo l'altro:

```java run
public class Main {
    static int confronti;

    static int cercaSequenziale(int[] v, int x) {
        for (int i = 0; i < v.length; i++) {
            confronti++;
            if (v[i] == x) return i;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] v = new int[1000];
        for (int i = 0; i < v.length; i++) v[i] = i * 2;     // 0, 2, 4, … 1998

        int[] cerca = { 0, 1000, 1998, 7 };
        for (int x : cerca) {
            confronti = 0;
            int pos = cercaSequenziale(v, x);
            System.out.println("cerco " + x + ": posizione " + pos + ", " + confronti + " confronti");
        }
    }
}
```

```output
cerco 0: posizione 0, 1 confronti
cerco 1000: posizione 500, 501 confronti
cerco 1998: posizione 999, 1000 confronti
cerco 7: posizione -1, 1000 confronti
```

Lo stesso algoritmo lavora poco o tanto a seconda dei dati. Per questo si distinguono tre casi:

- **caso migliore**: il valore è il primo (1 confronto);
- **caso peggiore**: il valore è l'ultimo o non c'è (*n* confronti);
- **caso medio**: circa *n*/2 confronti.

Di solito conta il **caso peggiore**, perché è una garanzia: l'algoritmo non farà mai di più.

:::lessico
- **Complessità computazionale** (computational complexity): la misura delle risorse (tempo o memoria) usate da un algoritmo al crescere della dimensione dei dati.
- **Dimensione del problema** (input size): la quantità di dati da elaborare, indicata con *n*.
- **Caso peggiore** (worst case): i dati che fanno lavorare di più l'algoritmo; dà una garanzia sul tempo massimo.
- **Operazione dominante** (basic operation): l'operazione che si conta per misurare il lavoro, per esempio i confronti in una ricerca.
:::

## La notazione O grande
Non interessa il numero esatto di operazioni, ma **come cresce** con *n*. Si scrive con la notazione **O grande**: O(*n*) vuol dire «cresce al massimo come *n*». Le classi più comuni:

| Classe | Nome | Esempio | n = 1000 |
|---|---|---|---|
| O(1) | costante | leggere `v[i]` | 1 |
| O(log *n*) | logaritmica | ricerca binaria in un array ordinato | 10 |
| O(*n*) | lineare | ricerca sequenziale, somma degli elementi | 1.000 |
| O(*n* log *n*) | quasi lineare | `Arrays.sort` | 10.000 |
| O(*n*²) | quadratica | bubble sort, due cicli annidati | 1.000.000 |
| O(2ⁿ) | esponenziale | provare tutti i sottoinsiemi | numero con 302 cifre |

La **ricerca binaria** funziona su un array **ordinato**: guarda l'elemento centrale e scarta ogni volta metà dell'array, come quando cerchi una parola nel dizionario. Con 1000 elementi bastano al massimo 10 confronti, con un milione 20.

```java run
public class Main {
    static int confronti;

    static int cercaBinaria(int[] v, int x) {
        int sx = 0, dx = v.length - 1;
        while (sx <= dx) {
            int m = (sx + dx) / 2;
            confronti++;
            if (v[m] == x) return m;
            if (v[m] < x) sx = m + 1; else dx = m - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] v = new int[1000];
        for (int i = 0; i < v.length; i++) v[i] = i * 2;
        for (int x : new int[] { 0, 1000, 1998, 7 }) {
            confronti = 0;
            int pos = cercaBinaria(v, x);
            System.out.println("cerco " + x + ": posizione " + pos + ", " + confronti + " confronti");
        }
    }
}
```

```output
cerco 0: posizione 0, 9 confronti
cerco 1000: posizione 500, 9 confronti
cerco 1998: posizione 999, 10 confronti
cerco 7: posizione -1, 10 confronti
```

:::quiz
? Un algoritmo O(n²) impiega 1 secondo con 1000 dati. Con 2000 dati, circa quanto?
- 2 secondi
+ 4 secondi
- 1 secondo
> Raddoppiando n, n² diventa quattro volte più grande.
:::

:::lessico
- **Notazione O grande** (big O notation): il modo di esprimere come cresce il lavoro di un algoritmo, ignorando le costanti: O(*n*), O(*n*²)…
- **Ricerca binaria** (binary search): la ricerca in un array ordinato che dimezza a ogni passo la parte in cui cercare.
- **Complessità lineare** (linear time): il lavoro cresce in proporzione ai dati, O(*n*).
- **Complessità quadratica** (quadratic time): il lavoro cresce con il quadrato dei dati, O(*n*²), tipica di due cicli annidati.
:::

## Scegliere l'algoritmo: il polinomio
Anche per calcoli semplici l'algoritmo conta. Per calcolare un polinomio di terzo grado *p(x) = a·x³ + b·x² + c·x + d* il modo diretto calcola ogni potenza separatamente. Il **metodo di Horner** riscrive lo stesso polinomio raccogliendo la *x*:

*p(x) = ((a·x + b)·x + c)·x + d*

e usa solo 3 moltiplicazioni invece di 6. Su polinomi di grado *n* la differenza è O(*n*) contro O(*n*²) moltiplicazioni.

```java run
public class Main {
    static int molt;

    static double diretto(double[] coef, double x) {      // coef[0] è il coefficiente di grado più alto
        double r = 0;
        int grado = coef.length - 1;
        for (int i = 0; i < coef.length; i++) {
            double potenza = 1;
            for (int k = 0; k < grado - i; k++) { potenza *= x; molt++; }
            r += coef[i] * potenza; molt++;
        }
        return r;
    }

    static double horner(double[] coef, double x) {
        double r = coef[0];
        for (int i = 1; i < coef.length; i++) { r = r * x + coef[i]; molt++; }
        return r;
    }

    public static void main(String[] args) {
        double[] p = { 2, -3, 0, 5 };                       // 2x³ - 3x² + 5
        molt = 0;
        System.out.println("diretto: " + diretto(p, 4) + " con " + molt + " moltiplicazioni");
        molt = 0;
        System.out.println("Horner:  " + horner(p, 4) + " con " + molt + " moltiplicazioni");
    }
}
```

```output
diretto: 85.0 con 10 moltiplicazioni
Horner:  85.0 con 3 moltiplicazioni
```

:::run
Premi **▶ Prova nell'editor** sull'esempio del polinomio e calcolalo per x = 10: devono uscire 1705.0 con entrambi i metodi.
expect: Horner:  1705.0 con 3 moltiplicazioni

```java solution
public class Main {
    static int molt;

    static double diretto(double[] coef, double x) {
        double r = 0;
        int grado = coef.length - 1;
        for (int i = 0; i < coef.length; i++) {
            double potenza = 1;
            for (int k = 0; k < grado - i; k++) { potenza *= x; molt++; }
            r += coef[i] * potenza; molt++;
        }
        return r;
    }

    static double horner(double[] coef, double x) {
        double r = coef[0];
        for (int i = 1; i < coef.length; i++) { r = r * x + coef[i]; molt++; }
        return r;
    }

    public static void main(String[] args) {
        double[] p = { 2, -3, 0, 5 };
        molt = 0;
        System.out.println("diretto: " + diretto(p, 10) + " con " + molt + " moltiplicazioni");
        molt = 0;
        System.out.println("Horner:  " + horner(p, 10) + " con " + molt + " moltiplicazioni");
    }
}
```
:::

:::lessico
- **Metodo di Horner** (Horner's method): l'algoritmo che calcola un polinomio con una moltiplicazione e una somma per ogni coefficiente.
- **Efficienza** (efficiency): la capacità di un algoritmo di arrivare al risultato con poche risorse.
:::

## Sfida
:::sfida
Confronta il lavoro di due ordinamenti. Leggi N e poi N interi; ordina **due copie** dell'array: una con il **bubble sort** (con l'uscita anticipata se in un passaggio non avviene nessuno scambio) e una con l'**ordinamento per selezione**. Conta i **confronti** fatti da ciascuno e stampa l'array ordinato e i due conteggi.

```java starter
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    static long bubble(int[] v) {
        long c = 0;
        // bubble sort con uscita anticipata
        return c;
    }

    static long selezione(int[] v) {
        long c = 0;
        // per ogni posizione i cerca il minimo da i in poi e scambialo con v[i]
        return c;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = in.nextInt();
        int[] b = a.clone();
        long cb = bubble(a);
        long cs = selezione(b);
        System.out.println(Arrays.toString(a));
        System.out.println("Bubble: " + cb + " confronti");
        System.out.println("Selezione: " + cs + " confronti");
    }
}
```

```test
5
5 1 4 2 8
>>>
[1, 2, 4, 5, 8]
Bubble: 9 confronti
Selezione: 10 confronti
```

```test
6
1 2 3 4 5 6
>>>
[1, 2, 3, 4, 5, 6]
Bubble: 5 confronti
Selezione: 15 confronti
```

```test
4
4 3 2 1
>>>
[1, 2, 3, 4]
Bubble: 6 confronti
Selezione: 6 confronti
```

hint: Bubble: `for (int giro = 0; giro < v.length - 1; giro++) { boolean scambiato = false; for (int j = 0; j < v.length - 1 - giro; j++) { c++; if (v[j] > v[j + 1]) { …scambia…; scambiato = true; } } if (!scambiato) break; }`
hint: Selezione: due cicli, `for (int j = i + 1; j < v.length; j++) { c++; if (v[j] < v[min]) min = j; }`. Fa sempre n·(n-1)/2 confronti, anche su un array già ordinato.

```java solution
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    static long bubble(int[] v) {
        long c = 0;
        for (int giro = 0; giro < v.length - 1; giro++) {
            boolean scambiato = false;
            for (int j = 0; j < v.length - 1 - giro; j++) {
                c++;
                if (v[j] > v[j + 1]) {
                    int t = v[j];
                    v[j] = v[j + 1];
                    v[j + 1] = t;
                    scambiato = true;
                }
            }
            if (!scambiato) break;
        }
        return c;
    }

    static long selezione(int[] v) {
        long c = 0;
        for (int i = 0; i < v.length - 1; i++) {
            int min = i;
            for (int j = i + 1; j < v.length; j++) {
                c++;
                if (v[j] < v[min]) min = j;
            }
            int t = v[i];
            v[i] = v[min];
            v[min] = t;
        }
        return c;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = in.nextInt();
        int[] b = a.clone();
        long cb = bubble(a);
        long cs = selezione(b);
        System.out.println(Arrays.toString(a));
        System.out.println("Bubble: " + cb + " confronti");
        System.out.println("Selezione: " + cs + " confronti");
    }
}
```
:::

:::recap
- La complessità si misura contando le operazioni fondamentali in funzione di *n*, non con il cronometro.
- Caso migliore, peggiore e medio; il caso peggiore è una garanzia.
- Classi: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ).
- La ricerca binaria (array ordinato) è O(log n), quella sequenziale O(n); due cicli annidati sono O(n²).
- Lo stesso calcolo può avere algoritmi più efficienti, come Horner per i polinomi.
:::
