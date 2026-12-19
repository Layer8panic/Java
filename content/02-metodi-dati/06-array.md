---
id: c2-06
title: Gli array
goal: Memorizzare molti valori dello stesso tipo e scorrerli con un ciclo.
minutes: 20
---

## Tante scatole in fila
Per memorizzare i voti di 30 studenti non vuoi 30 variabili. Un **array** è una fila di scatole dello stesso tipo, con un solo nome. Ogni scatola si raggiunge con un **indice** tra parentesi quadre, che **parte da 0**:

```java run
public class Main {
    public static void main(String[] args) {
        int[] voti = {7, 9, 6, 8};       // array con 4 elementi
        System.out.println(voti[0]);      // primo elemento
        System.out.println(voti[3]);      // ultimo: indice 3, non 4
        voti[2] = 10;                     // si modifica come una variabile
        System.out.println("Elementi: " + voti.length);
        System.out.println(voti[2]);
    }
}
```

```output
7
8
Elementi: 4
10
```

- `int[]` è il tipo «array di int»; `{…}` elenca i valori iniziali;
- `voti.length` è il numero di elementi (senza parentesi: è un campo, non un metodo);
- gli indici vanno da `0` a `length - 1`.

Si può anche creare un array «vuoto» di una certa lunghezza con `new`: gli elementi partono da 0 (o `false`, o `null` per le String).

```java
double[] temperature = new double[7];   // 7 elementi, tutti 0.0
String[] nomi = new String[3];          // 3 elementi, tutti null
```

:::quiz
? `int[] a = new int[5];` Qual è l'indice dell'ultimo elemento?
- 5
  ! Gli indici partono da 0: con 5 elementi l'ultimo è il 4.
+ 4
- 6
> Gli indici validi sono 0, 1, 2, 3, 4.
:::

## Scorrere un array
Attenzione agli estremi: l'ultimo elemento ha indice `length - 1`, e chiedere una posizione che non esiste ferma il programma con un errore di **indice fuori dai limiti**.

Il bello degli array è che si scorrono con un ciclo. Due modi: il `for` con l'indice e il **ciclo for-each**, che prende un elemento alla volta senza indice.

```java run
public class Main {
    public static void main(String[] args) {
        int[] voti = {7, 9, 6, 8};

        // 1. for con l'indice: utile quando serve sapere la posizione
        for (int i = 0; i < voti.length; i++) {
            System.out.println("Voto " + (i + 1) + ": " + voti[i]);
        }

        // 2. for-each: «per ogni v in voti», quando basta il valore
        int somma = 0;
        for (int v : voti) {
            somma += v;
        }
        System.out.println("Media: " + (double) somma / voti.length);
    }
}
```

```output
Voto 1: 7
Voto 2: 9
Voto 3: 6
Voto 4: 8
Media: 7.5
```

>! L'errore più comune: `i <= voti.length`. All'ultimo giro `i` vale 4 e `voti[4]` non esiste: il programma si ferma con `ArrayIndexOutOfBoundsException`. La condizione corretta è `i < voti.length`.

:::run
Premi **▶ Prova nell'editor** sul secondo esempio e cambia la condizione del primo ciclo in `i <= voti.length`. Esegui e leggi l'eccezione, un **indice fuori dai limiti**: l'app ti indica la riga e l'indice sbagliato. Poi rimetti `<` ed esegui di nuovo.
expect: Media: 7.5
:::

## Array e metodi
Un array si può passare a un metodo. Attenzione: il metodo riceve una copia del **riferimento** all'array, non una copia degli elementi. Quindi un metodo **può modificare** gli elementi di un array ricevuto:

```java run
public class Main {
    static void azzera(int[] a) {
        for (int i = 0; i < a.length; i++) {
            a[i] = 0;
        }
    }

    static int[] leggiDoppi(int[] a) {
        int[] r = new int[a.length];
        for (int i = 0; i < a.length; i++) {
            r[i] = a[i] * 2;
        }
        return r;
    }

    public static void main(String[] args) {
        int[] x = {1, 2, 3};
        int[] d = leggiDoppi(x);
        azzera(x);
        System.out.println(x[0] + " " + x[1] + " " + x[2]);
        System.out.println(d[0] + " " + d[1] + " " + d[2]);
    }
}
```

```output
0 0 0
2 4 6
```

> Immagina l'array come una casa e la variabile come il suo indirizzo: il metodo riceve una copia dell'indirizzo, ma entra nella stessa casa. Lo approfondirai nel Corso 4.

:::quiz
? Dopo `azzera(x)`, perché `x[0]` vale 0 se Java passa tutto per valore?
- Perché gli array sono un'eccezione e passano per riferimento
+ Perché viene copiato il riferimento all'array: metodo e main vedono gli stessi elementi
- Perché azzera restituisce l'array
> Il valore copiato è l'«indirizzo» dell'array: entrambi puntano agli stessi elementi.
:::

:::lessico
- **Array** (array): una sequenza di dimensione fissa di elementi dello stesso tipo, accessibili con un indice.
- **Indice** (index): il numero che indica la posizione di un elemento nell'array, a partire da 0.
- **Lunghezza** (length): il numero di elementi di un array, letto con il campo length.
- **Ciclo for-each** (enhanced for loop): il ciclo che scorre uno a uno gli elementi di un array senza usare l'indice.
- **Indice fuori dai limiti** (index out of bounds): l'errore che si verifica usando una posizione minore di 0 o maggiore dell'ultima.
:::

## Sfida
:::sfida
Il programma legge `n` e poi `n` temperature (double) in un array. Stampa la temperatura massima e **quanti giorni** sono stati sopra la media.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        double[] t = new double[n];
        // leggi le temperature nell'array
        // calcola massima e media
        // conta i giorni sopra la media
    }
}
```

```test
5
20
22
19
25
24
>>>
Massima: 25.0
Sopra la media: 2
```

```test
3
10
10
10
>>>
Massima: 10.0
Sopra la media: 0
```

hint: Primo ciclo: `t[i] = in.nextDouble();` e intanto accumuli la somma. La media si conosce solo dopo aver letto tutto.
hint: Secondo ciclo: conta gli elementi con `t[i] > media`. Il massimo parte da `t[0]`.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        double[] t = new double[n];
        double somma = 0;
        for (int i = 0; i < n; i++) {
            t[i] = in.nextDouble();
            somma += t[i];
        }
        double media = somma / n;
        double max = t[0];
        int sopra = 0;
        for (double x : t) {
            if (x > max) {
                max = x;
            }
            if (x > media) {
                sopra++;
            }
        }
        System.out.println("Massima: " + max);
        System.out.println("Sopra la media: " + sopra);
    }
}
```
:::

:::recap
- Un array è una fila di elementi dello stesso tipo: `int[] a = {1, 2, 3};` oppure `new int[n]`.
- Gli indici vanno da 0 a `a.length - 1`; uscire dai limiti causa `ArrayIndexOutOfBoundsException`.
- Si scorre con `for (int i = 0; i < a.length; i++)` o con il for-each `for (int v : a)`.
- Un metodo che riceve un array ne può modificare gli elementi.
:::
