---
id: c2-05
title: Overloading: stesso nome, parametri diversi
goal: Dare lo stesso nome a metodi con parametri diversi e usarli per avere valori predefiniti.
minutes: 20
---

## Stesso nome, parametri diversi
In Java due metodi possono avere **lo stesso nome** se hanno parametri **diversi** (nel numero o nel tipo). Si chiama **overloading**, in italiano **sovraccarico**. Il compilatore sceglie la versione giusta guardando gli argomenti: è la **risoluzione del sovraccarico**.

```java run
public class Main {
    static int somma(int a, int b) {
        return a + b;
    }

    static int somma(int a, int b, int c) {
        return a + b + c;
    }

    static double somma(double a, double b) {
        return a + b;
    }

    public static void main(String[] args) {
        System.out.println(somma(2, 3));
        System.out.println(somma(2, 3, 4));
        System.out.println(somma(2.5, 1.5));
    }
}
```

```output
5
9
4.0
```

Lo usi da sempre: `System.out.println` ha una versione per `int`, una per `double`, una per `String`, una per `char`… ed è per questo che stampa ognuno nel modo giusto.

>! Il tipo di ritorno **non basta** a distinguere due metodi: `int f(int x)` e `double f(int x)` insieme non si compilano.

:::quiz
? Quale coppia di metodi si può avere nella stessa classe?
+ `void stampa(int x)` e `void stampa(String s)`
- `int conta(int x)` e `long conta(int x)`
  ! Cambia solo il tipo di ritorno: il compilatore non saprebbe quale chiamare.
- `void f(int a)` e `void f(int b)`
  ! Cambia solo il nome del parametro: per il compilatore sono identici.
> I parametri devono differire per numero o tipo.
:::

## Valori «di default» con l'overloading
Java non ha gli argomenti con **valore di default** di altri linguaggi. Si ottiene lo stesso effetto con un overload che chiama l'altro:

```java run
public class Main {
    static void cornice(String testo, char simbolo) {
        String riga = String.valueOf(simbolo).repeat(testo.length() + 4);
        System.out.println(riga);
        System.out.println(simbolo + " " + testo + " " + simbolo);
        System.out.println(riga);
    }

    static void cornice(String testo) {
        cornice(testo, '*');            // simbolo predefinito
    }

    public static void main(String[] args) {
        cornice("Java");
        cornice("Ciao", '#');
    }
}
```

```output
********
* Java *
********
########
# Ciao #
########
```

:::run
Premi **▶ Prova nell'editor** e aggiungi una terza versione, `static void cornice(int numero)`, che trasforma il numero in testo con `String.valueOf(numero)` e chiama `cornice(String)`. In fondo a `main` prova `cornice(42);`.
expect: * 42 *

```java solution
public class Main {
    static void cornice(String testo, char simbolo) {
        String riga = String.valueOf(simbolo).repeat(testo.length() + 4);
        System.out.println(riga);
        System.out.println(simbolo + " " + testo + " " + simbolo);
        System.out.println(riga);
    }

    static void cornice(String testo) {
        cornice(testo, '*');
    }

    static void cornice(int numero) {
        cornice(String.valueOf(numero));
    }

    public static void main(String[] args) {
        cornice("Java");
        cornice("Ciao", '#');
        cornice(42);
    }
}
```
:::

:::lessico
- **Sovraccarico** (overloading): la presenza di più metodi con lo stesso nome ma parametri diversi.
- **Risoluzione del sovraccarico** (overload resolution): la scelta, fatta dal compilatore, del metodo da chiamare in base agli argomenti.
- **Valore di default** (default value): il valore usato quando chi chiama non specifica un argomento, ottenuto in Java con un overload.
:::

## Sfida
:::sfida
Scrivi due metodi `area`: `area(double lato)` per il quadrato e `area(double base, double altezza)` per il rettangolo. Il `main` legge un numero `n` di misure (1 o 2), poi le misure, e stampa `Area: …` usando il metodo giusto.

```java starter
import java.util.Scanner;

public class Main {
    // scrivi qui i due metodi area

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        if (n == 1) {
            double lato = in.nextDouble();
            // stampa l'area del quadrato
        } else {
            double b = in.nextDouble();
            double h = in.nextDouble();
            // stampa l'area del rettangolo
        }
    }
}
```

```test
1
3
>>>
Area: 9.0
```

```test
2
4
2.5
>>>
Area: 10.0
```

hint: `static double area(double lato) { return lato * lato; }`
hint: Stesso nome, due parametri: `static double area(double base, double altezza)`.

```java solution
import java.util.Scanner;

public class Main {
    static double area(double lato) {
        return lato * lato;
    }

    static double area(double base, double altezza) {
        return base * altezza;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        if (n == 1) {
            double lato = in.nextDouble();
            System.out.println("Area: " + area(lato));
        } else {
            double b = in.nextDouble();
            double h = in.nextDouble();
            System.out.println("Area: " + area(b, h));
        }
    }
}
```
:::

:::recap
- Overloading: stesso nome, parametri diversi per numero o tipo; il compilatore sceglie in base agli argomenti.
- Il solo tipo di ritorno non distingue due metodi.
- I valori predefiniti si ottengono con un overload che chiama l'altro.
:::
