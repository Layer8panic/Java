---
id: c2-09
title: Matrici e tabelle
goal: Usare gli array a due dimensioni per tabelle, griglie e giochi.
minutes: 20
---

## Righe e colonne
Una **matrice** è un array di array: una tabella con righe e colonne. Ogni elemento si raggiunge con **due indici**: prima la **riga e colonna**, in quest'ordine. Per scorrerla tutta servono due **cicli annidati**, uno per le righe e uno, dentro, per le colonne. In una matrice quadrata le celle con riga uguale alla colonna formano la **diagonale principale**.

```java run
public class Main {
    public static void main(String[] args) {
        int[][] m = {
            {1, 2, 3},
            {4, 5, 6}
        };
        System.out.println("Righe: " + m.length);
        System.out.println("Colonne: " + m[0].length);
        System.out.println(m[1][2]);      // riga 1, colonna 2
        m[0][0] = 9;
        for (int r = 0; r < m.length; r++) {
            for (int c = 0; c < m[r].length; c++) {
                System.out.print(m[r][c] + " ");
            }
            System.out.println();
        }
    }
}
```

```output
Righe: 2
Colonne: 3
6
9 2 3 
4 5 6 
```

- `int[][] m = new int[3][4];` crea una matrice 3 × 4 piena di zeri;
- `m.length` è il numero di righe, `m[r].length` il numero di colonne della riga r;
- si scorre con due cicli annidati, come la tavola pitagorica del Corso 1.

:::quiz
? In `int[][] g = new int[8][5];`, quale elemento è nell'ultima riga e nell'ultima colonna?
- `g[8][5]`
  ! Gli indici partono da 0.
+ `g[7][4]`
- `g[5][8]`
> 8 righe (indici 0-7) e 5 colonne (indici 0-4).
:::

## Somme per riga e per colonna
Un uso tipico: una tabella di voti, con gli studenti sulle righe e le materie sulle colonne.

```java run
public class Main {
    public static void main(String[] args) {
        String[] studenti = {"Ada", "Bob", "Cleo"};
        int[][] voti = {
            {8, 7, 9},
            {6, 6, 7},
            {9, 10, 8}
        };
        for (int r = 0; r < voti.length; r++) {
            int somma = 0;
            for (int c = 0; c < voti[r].length; c++) {
                somma += voti[r][c];
            }
            System.out.printf("%-5s media %.2f%n", studenti[r], (double) somma / voti[r].length);
        }
        // media della prima materia (colonna 0)
        int s = 0;
        for (int r = 0; r < voti.length; r++) {
            s += voti[r][0];
        }
        System.out.printf("Materia 1: %.2f%n", (double) s / voti.length);
    }
}
```

```output
Ada   media 8.00
Bob   media 6.33
Cleo  media 9.00
Materia 1: 7.67
```

> `%-5s` stampa un testo in 5 caratteri allineato a **sinistra** (il meno). Così le colonne restano in ordine.

:::run
Premi **▶ Prova nell'editor** e cambia l'ultimo calcolo, etichetta compresa, perché mostri la media della **terza** materia.
expect: Materia 3: 8.00

```java solution
public class Main {
    public static void main(String[] args) {
        String[] studenti = {"Ada", "Bob", "Cleo"};
        int[][] voti = {
            {8, 7, 9},
            {6, 6, 7},
            {9, 10, 8}
        };
        for (int r = 0; r < voti.length; r++) {
            int somma = 0;
            for (int c = 0; c < voti[r].length; c++) {
                somma += voti[r][c];
            }
            System.out.printf("%-5s media %.2f%n", studenti[r], (double) somma / voti[r].length);
        }
        int s = 0;
        for (int r = 0; r < voti.length; r++) {
            s += voti[r][2];
        }
        System.out.printf("Materia 3: %.2f%n", (double) s / voti.length);
    }
}
```
:::

## Griglie e giochi
Le matrici sono perfette per i giochi su **griglia**: tris, battaglia navale, campo minato. Con `char[][]` ogni cella contiene un simbolo:

```java run
public class Main {
    public static void main(String[] args) {
        char[][] tris = new char[3][3];
        for (char[] riga : tris) {
            java.util.Arrays.fill(riga, '.');
        }
        tris[1][1] = 'X';
        tris[0][2] = 'O';
        for (char[] riga : tris) {
            System.out.println(new String(riga));
        }
    }
}
```

```output
..O
.X.
...
```

:::run
Premi **▶ Prova nell'editor** e metti una terza mossa: una `X` nell'angolo in basso a destra. Attenzione agli indici.
expect: ..X

```java solution
public class Main {
    public static void main(String[] args) {
        char[][] tris = new char[3][3];
        for (char[] riga : tris) {
            java.util.Arrays.fill(riga, '.');
        }
        tris[1][1] = 'X';
        tris[0][2] = 'O';
        tris[2][2] = 'X';
        for (char[] riga : tris) {
            System.out.println(new String(riga));
        }
    }
}
```
:::

:::lessico
- **Matrice** (matrix, two-dimensional array): un array di array, organizzato in righe e colonne.
- **Riga e colonna** (row and column): le due dimensioni di una matrice, indicate dal primo e dal secondo indice.
- **Cicli annidati** (nested loops): un ciclo dentro un altro ciclo, usato per scorrere tutte le celle di una matrice.
- **Diagonale principale** (main diagonal): le celle di una matrice quadrata con indice di riga uguale a quello di colonna.
- **Griglia** (grid): una matrice usata per rappresentare un piano diviso in celle, come una scacchiera.
:::

## Sfida
:::sfida
Leggi una matrice quadrata: prima la dimensione `n`, poi `n × n` interi riga per riga. Stampa la somma della **diagonale principale** (da in alto a sinistra a in basso a destra) e `Simmetrica: true/false` (una matrice è simmetrica se `m[r][c] == m[c][r]` per ogni r e c).

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[][] m = new int[n][n];
        // leggi la matrice
        // somma della diagonale
        // controllo di simmetria
    }
}
```

```test
3
1 2 3
2 5 6
3 6 9
>>>
Diagonale: 15
Simmetrica: true
```

```test
2
1 2
3 4
>>>
Diagonale: 5
Simmetrica: false
```

hint: La diagonale è fatta dagli elementi `m[i][i]`.
hint: Per la simmetria parti con `boolean sim = true;` e mettilo a false appena trovi `m[r][c] != m[c][r]`.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[][] m = new int[n][n];
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                m[r][c] = in.nextInt();
            }
        }
        int diag = 0;
        for (int i = 0; i < n; i++) {
            diag += m[i][i];
        }
        boolean sim = true;
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                if (m[r][c] != m[c][r]) {
                    sim = false;
                }
            }
        }
        System.out.println("Diagonale: " + diag);
        System.out.println("Simmetrica: " + sim);
    }
}
```
:::

:::recap
- Una matrice è un array di array: `int[][] m = new int[righe][colonne];`
- `m[r][c]`: prima la riga, poi la colonna; indici da 0.
- `m.length` righe, `m[r].length` colonne; si scorre con due cicli annidati.
- `char[][]` è perfetto per griglie e giochi.
:::
