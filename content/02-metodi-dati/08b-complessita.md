---
id: c2-complessita
title: La complessità computazionale
goal: Misurare quanto lavora un algoritmo al crescere dei dati e confrontare algoritmi diversi per lo stesso problema.
minutes: 20
---

## Contare le operazioni
Due programmi possono dare lo stesso risultato ma impiegare tempi molto diversi. Per confrontarli non si usa il cronometro (dipende dal computer), ma si conta l'**operazione dominante** (per una ricerca, i confronti) in funzione della quantità di dati, la **dimensione del problema**, che si indica con *n*. Questa misura si chiama **complessità computazionale**.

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

:::quiz
? Cerchi un cognome che non c'è in una rubrica di 5000 nomi, con la ricerca sequenziale. Quanti confronti fai?
- 1
- circa 2500
  ! È il caso medio, quando il nome c'è e sta a metà.
+ 5000
> Per essere sicuri che non ci sia bisogna guardarli tutti: è il caso peggiore.
:::

:::lessico
- **Complessità computazionale** (computational complexity): la misura delle risorse (tempo o memoria) usate da un algoritmo al crescere della dimensione dei dati.
- **Dimensione del problema** (input size): la quantità di dati da elaborare, indicata con *n*.
- **Caso peggiore** (worst case): i dati che fanno lavorare di più l'algoritmo; dà una garanzia sul tempo massimo.
- **Operazione dominante** (basic operation): l'operazione che si conta per misurare il lavoro, per esempio i confronti in una ricerca.
:::

## La notazione O grande
Non interessa il numero esatto di operazioni, ma **come cresce** con *n*. Se raddoppiando i dati raddoppia anche il lavoro, è **complessità lineare**; se il lavoro quadruplica, è **complessità quadratica**. Si scrive con la notazione **O grande**: O(*n*) vuol dire «cresce al massimo come *n*». Le classi più comuni:

| Classe | Nome | Esempio | n = 1000 |
|---|---|---|---|
| O(log *n*) | logaritmica | ricerca binaria in un array ordinato | 10 |
| O(*n*) | lineare | ricerca sequenziale, somma degli elementi | 1.000 |
| O(*n* log *n*) | quasi lineare | `Arrays.sort` | 10.000 |
| O(*n*²) | quadratica | bubble sort, due cicli annidati | 1.000.000 |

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
Anche per calcoli semplici l'algoritmo conta: a parità di risultato, è più efficiente quello che usa meno operazioni. Questa qualità si chiama **efficienza**. Per calcolare un polinomio di terzo grado *p(x) = a·x³ + b·x² + c·x + d* il modo diretto calcola ogni potenza separatamente. Il **metodo di Horner** riscrive lo stesso polinomio raccogliendo la *x*:

*p(x) = ((a·x + b)·x + c)·x + d*

e usa solo 3 moltiplicazioni invece di 10 (le conta il programma qui sotto). Su polinomi di grado *n* la differenza è O(*n*) contro O(*n*²) moltiplicazioni.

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
Premi **▶ Prova nell'editor** e calcola il polinomio per x = 10: i due metodi devono dare lo stesso risultato, 1705.0, con un numero diverso di moltiplicazioni.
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
Confronta le due ricerche. Leggi N, poi N interi **in ordine crescente**, poi il valore da cercare. Cerca il valore con la ricerca sequenziale e con la ricerca binaria, contando i confronti di ciascuna (un confronto ogni volta che guardi un elemento), e stampa:

```text
Sequenziale: posizione P, C confronti
Binaria: posizione P, C confronti
```

La posizione è -1 se il valore non c'è.

```java starter
import java.util.Scanner;

public class Main {
    static int confronti;

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) v[i] = in.nextInt();
        int x = in.nextInt();
        // le due ricerche
    }
}
```

```test
8
2 5 8 12 16 23 38 56
23
>>>
Sequenziale: posizione 5, 6 confronti
Binaria: posizione 5, 2 confronti
```

```test
5
1 3 5 7 9
4
>>>
Sequenziale: posizione -1, 5 confronti
Binaria: posizione -1, 3 confronti
```

hint: Copia i due metodi delle spiegazioni, `cercaSequenziale` e `cercaBinaria`, con il campo static `confronti`. Rimetti `confronti = 0` prima di ogni ricerca.
hint: Dopo ogni ricerca stampa con `"Sequenziale: posizione " + pos + ", " + confronti + " confronti"`.

```java solution
import java.util.Scanner;

public class Main {
    static int confronti;

    static int cercaSequenziale(int[] v, int x) {
        for (int i = 0; i < v.length; i++) {
            confronti++;
            if (v[i] == x) return i;
        }
        return -1;
    }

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
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) v[i] = in.nextInt();
        int x = in.nextInt();
        confronti = 0;
        int p = cercaSequenziale(v, x);
        System.out.println("Sequenziale: posizione " + p + ", " + confronti + " confronti");
        confronti = 0;
        p = cercaBinaria(v, x);
        System.out.println("Binaria: posizione " + p + ", " + confronti + " confronti");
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
