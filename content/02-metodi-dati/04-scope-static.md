---
id: c2-04
title: Visibilità e durata delle variabili
goal: Sapere dove una variabile esiste e quando usare un campo static.
minutes: 20
---

## Lo scope: dove esiste una variabile
Ogni variabile esiste solo nel **blocco** (tra graffe) in cui è dichiarata, a partire dalla riga della dichiarazione. Questa zona si chiama **scope**, in italiano **visibilità**. Una variabile dichiarata dentro un metodo è una **variabile locale**: nasce alla dichiarazione e sparisce quando il blocco finisce. Il tempo in cui esiste è la sua **durata**.

```java run
public class Main {
    static void prova() {
        int x = 10;              // x esiste solo in prova()
        System.out.println("in prova: " + x);
    }

    public static void main(String[] args) {
        int x = 1;               // un'altra x, solo di main
        prova();
        for (int i = 0; i < 2; i++) {
            int quadrato = i * i;    // esiste solo nel giro del for
            System.out.println(i + " " + quadrato);
        }
        System.out.println("in main: " + x);
        // System.out.println(i);  errore: i non esiste più
    }
}
```

```output
in prova: 10
0 0
1 1
in main: 1
```

- le variabili di due metodi diversi sono **indipendenti**, anche con lo stesso nome;
- la variabile di un `for` e quelle dichiarate dentro il ciclo spariscono alla fine del ciclo;
- ogni chiamata a un metodo crea variabili **nuove**, che spariscono al `return`.

>! Dentro lo stesso metodo Java non permette di dichiarare due volte lo stesso nome, nemmeno in un blocco interno: «variable x is already defined in method main».

:::quiz
? Una variabile dichiarata dentro le graffe di un `if` si può usare dopo la `}` dell'if?
- Sì, sempre
+ No, esiste solo dentro quel blocco
- Solo se l'if era vero
> Lo scope finisce con la graffa che chiude il blocco. Se ti serve dopo, dichiarala prima dell'if.
:::

## I campi static: variabili della classe
A volte un dato deve essere condiviso da più metodi e **durare** per tutto il programma, per esempio un contatore. Si dichiara **dentro la classe ma fuori dai metodi**, con `static`: si chiama **campo**, e con static è un **campo statico**. Se una variabile locale ha lo stesso nome di un campo, dentro il metodo nasconde il campo: è l'**oscuramento**, una fonte classica di errori.

```java run
public class Main {
    static int chiamate = 0;          // campo: vive per tutto il programma

    static void saluta(String nome) {
        chiamate++;
        System.out.println("Ciao " + nome);
    }

    public static void main(String[] args) {
        saluta("Ada");
        saluta("Linus");
        System.out.println("Saluti fatti: " + chiamate);
    }
}
```

```output
Ciao Ada
Ciao Linus
Saluti fatti: 2
```

> I campi hanno un valore iniziale automatico (0 per i numeri, false per i boolean, null per gli oggetti), a differenza delle variabili locali che vanno sempre inizializzate.

>! Usa i campi `static` con parsimonia: se tutti i metodi possono modificare tutto, gli errori diventano difficili da trovare. Le costanti invece (`static final double IVA = 0.22;`) sono un ottimo uso dei campi.

:::quiz
? Dove va dichiarata una costante usata da più metodi, come `static final int MAX = 10;`?
- Dentro main
+ Dentro la classe, fuori dai metodi
- Prima della parola class
> Così è visibile da tutti i metodi della classe.
:::

:::run
Premi **▶ Prova nell'editor** e aggiungi in `main` una terza chiamata, `saluta("Grace");`, prima della stampa finale. Il contatore se ne accorge da solo.
expect: Saluti fatti: 3

```java solution
public class Main {
    static int chiamate = 0;

    static void saluta(String nome) {
        chiamate++;
        System.out.println("Ciao " + nome);
    }

    public static void main(String[] args) {
        saluta("Ada");
        saluta("Linus");
        saluta("Grace");
        System.out.println("Saluti fatti: " + chiamate);
    }
}
```
:::

:::lessico
- **Visibilità** (scope): la parte del programma in cui una variabile esiste e si può usare.
- **Variabile locale** (local variable): una variabile dichiarata dentro un metodo o un blocco, che sparisce quando il blocco finisce.
- **Durata** (lifetime): il periodo di esecuzione durante il quale una variabile occupa memoria.
- **Campo statico** (static field): una variabile che appartiene alla classe ed è condivisa da tutto il programma.
- **Oscuramento** (shadowing): la situazione in cui una variabile locale ha lo stesso nome di un campo e lo nasconde.
:::

## Sfida
:::sfida
Il programma legge numeri interi finché arriva 0. Completa il metodo `registra(int x)`: deve aggiornare i campi `static` `somma` e `quanti`. Alla fine `main` stampa `Numeri: … Somma: …`.

```java starter
import java.util.Scanner;

public class Main {
    // dichiara qui i campi somma e quanti

    static void registra(int x) {
        // aggiorna i campi
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int x = in.nextInt();
        while (x != 0) {
            registra(x);
            x = in.nextInt();
        }
        System.out.println("Numeri: " + quanti + " Somma: " + somma);
    }
}
```

```test
4
6
10
0
>>>
Numeri: 3 Somma: 20
```

```test
0
>>>
Numeri: 0 Somma: 0
```

hint: `static int somma = 0;` e `static int quanti = 0;` dentro la classe, fuori dai metodi.
hint: In `registra`: `somma += x; quanti++;`

```java solution
import java.util.Scanner;

public class Main {
    static int somma = 0;
    static int quanti = 0;

    static void registra(int x) {
        somma += x;
        quanti++;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int x = in.nextInt();
        while (x != 0) {
            registra(x);
            x = in.nextInt();
        }
        System.out.println("Numeri: " + quanti + " Somma: " + somma);
    }
}
```
:::

:::recap
- Una variabile esiste solo nel blocco in cui è dichiarata (il suo scope).
- Le variabili di metodi diversi sono indipendenti; ogni chiamata ne crea di nuove.
- I campi `static` stanno nella classe, fuori dai metodi, e durano per tutto il programma.
- Le costanti condivise si scrivono come `static final`.
:::
