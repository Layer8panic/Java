---
id: c2-02
title: Parametri e valori di ritorno
goal: Passare dati a un metodo e farsi restituire un risultato con return.
minutes: 20
---

## I parametri: dati in ingresso
Un metodo diventa davvero utile quando può lavorare su dati **diversi** a ogni chiamata. I dati si passano tra le parentesi: nella definizione si chiamano **parametri** (più precisamente **parametri formali**), nella chiamata **argomenti**.

```java run
public class Main {
    static void stampaRiga(char simbolo, int quanti) {
        for (int i = 0; i < quanti; i++) {
            System.out.print(simbolo);
        }
        System.out.println();
    }

    public static void main(String[] args) {
        stampaRiga('*', 5);
        stampaRiga('=', 12);
        stampaRiga('#', 3);
    }
}
```

```output
*****
============
###
```

Ogni parametro ha **tipo e nome**, separati da virgole. Gli argomenti devono rispettare **numero, ordine e tipo**: `stampaRiga(5, '*')` non si compila.

:::quiz
? Il metodo è `static void f(int a, double b)`. Quale chiamata è corretta?
- `f(2.5, 3)`
  ! Il primo parametro è un int: 2.5 non ci entra senza perdere dati.
+ `f(3, 2.5)`
- `f(3)`
  ! Mancano argomenti: servono due valori.
> Gli argomenti seguono l'ordine dei parametri: prima un int, poi un double (3 andrebbe bene anche come double).
:::

## return: un risultato in uscita
Un metodo può **restituire** un valore a chi lo chiama: il **valore di ritorno**. Un metodo che non restituisce niente, con `void`, è un **metodo void**. Al posto di `void` si scrive il **tipo del risultato**, e dentro si usa `return`:

```java run
public class Main {
    static double area(double base, double altezza) {
        return base * altezza / 2;
    }

    static boolean pari(int n) {
        return n % 2 == 0;
    }

    public static void main(String[] args) {
        double a = area(6, 4);
        System.out.println("Area: " + a);
        System.out.println("Area doppia: " + area(6, 4) * 2);
        System.out.println(pari(10) + " " + pari(7));
    }
}
```

```output
Area: 12.0
Area doppia: 24.0
true false
```

- `return` **termina subito** il metodo e consegna il valore;
- la chiamata `area(6, 4)` **vale** il risultato: puoi salvarla, stamparla o usarla in un calcolo;
- un metodo `boolean` è comodissimo dentro un `if`: `if (pari(n)) …`

>! Se un metodo non `void` può finire senza `return`, javac dà l'errore «missing return statement». Ogni strada deve portare a un `return`.

:::quiz
? Che cosa stampa `System.out.println(doppio(doppio(3)));` se `doppio` restituisce `x * 2`?
- 6
+ 12
- 9
> La chiamata interna vale 6; la chiamata esterna riceve 6 e restituisce 12.
:::

## Metodi che chiamano metodi
Un metodo può usarne altri: così un problema grande si divide in pezzi piccoli, ognuno con un nome che spiega cosa fa.

```java run
public class Main {
    static int massimo(int a, int b) {
        if (a > b) {
            return a;
        }
        return b;
    }

    static int massimo3(int a, int b, int c) {
        return massimo(massimo(a, b), c);
    }

    public static void main(String[] args) {
        System.out.println(massimo3(4, 9, 7));
    }
}
```

```output
9
```

:::run
Premi **▶ Prova nell'editor** e aggiungi un metodo `massimo4` con quattro parametri, che usi `massimo3` e `massimo`. In `main` stampa `massimo4(4, 9, 7, 12)`.
expect: 12

```java solution
public class Main {
    static int massimo(int a, int b) {
        if (a > b) {
            return a;
        }
        return b;
    }

    static int massimo3(int a, int b, int c) {
        return massimo(massimo(a, b), c);
    }

    static int massimo4(int a, int b, int c, int d) {
        return massimo(massimo3(a, b, c), d);
    }

    public static void main(String[] args) {
        System.out.println(massimo4(4, 9, 7, 12));
    }
}
```
:::

:::lessico
- **Parametro formale** (formal parameter): la variabile dichiarata tra le parentesi del metodo, che riceve un valore a ogni chiamata.
- **Argomento** (argument, actual parameter): il valore concreto passato al metodo nel momento della chiamata.
- **Valore di ritorno** (return value): il risultato che il metodo restituisce a chi lo ha chiamato con l'istruzione return.
- **Metodo void** (void method): un metodo che esegue delle azioni ma non restituisce alcun valore.
:::

## Sfida
:::sfida
Scrivi un metodo `static int voto(int punti)` che trasforma un punteggio da 0 a 100 in un voto: **10** se i punti sono almeno 90, **8** se almeno 75, **6** se almeno 60, altrimenti **4**. Il `main` legge un punteggio e stampa `Voto: …`.

```java starter
import java.util.Scanner;

public class Main {
    // scrivi qui il metodo voto

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int punti = in.nextInt();
        // stampa il voto usando il metodo
    }
}
```

```test
95
>>>
Voto: 10
```

```test
75
>>>
Voto: 8
```

```test
60
>>>
Voto: 6
```

```test
12
>>>
Voto: 4
```

hint: Dentro il metodo usa una catena di `if` con un `return` in ognuno, e un `return 4;` finale.
hint: In `main`: `System.out.println("Voto: " + voto(punti));`

```java solution
import java.util.Scanner;

public class Main {
    static int voto(int punti) {
        if (punti >= 90) {
            return 10;
        } else if (punti >= 75) {
            return 8;
        } else if (punti >= 60) {
            return 6;
        }
        return 4;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int punti = in.nextInt();
        System.out.println("Voto: " + voto(punti));
    }
}
```
:::

:::recap
- I parametri portano dati dentro il metodo: tipo e nome, separati da virgole.
- Gli argomenti della chiamata devono rispettare numero, ordine e tipo.
- `return valore;` termina il metodo e restituisce il risultato.
- Un metodo non `void` deve restituire un valore in ogni caso.
:::
