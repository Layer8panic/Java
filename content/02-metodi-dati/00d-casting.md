---
id: c2-cast
title: Casting e conversioni di tipo
goal: Sapere quali conversioni fa Java da solo, quando serve il casting esplicito e che cosa si perde.
minutes: 20
---

## Java controlla i tipi
Java è un linguaggio **fortemente tipizzato**: il compilatore controlla che ogni valore finisca in una variabile di tipo compatibile, e lo fa **prima** dell'esecuzione. Per questo molti errori vengono scoperti già da javac.

Alcune conversioni però sono sicure, perché il tipo di arrivo è «più grande» e non si perde niente. Java le fa da solo: è la **promozione** (o conversione per ampliamento):

```text
byte → short → int → long → float → double
                ↑
              char
```

Si può sempre andare verso destra senza scrivere niente:

```java run
public class Main {
    public static void main(String[] args) {
        int n = 32;
        long l = n;          // int → long
        float f = n;         // int → float
        double d = f;        // float → double
        int codice = 'A';    // char → int
        System.out.println(l + " " + f + " " + d + " " + codice);

        byte a = 10, b = 20;
        int somma = a + b;   // nelle espressioni byte e short diventano int
        double media = somma / 4.0;   // int con double: il risultato è double
        System.out.println(somma + " " + media);
    }
}
```

```output
32 32.0 32.0 65
30 7.5
```

Attenzione all'ultima regola, la **promozione nelle espressioni**: in un calcolo, `byte`, `short` e `char` diventano sempre `int`, e se c'è un operando `double` tutto diventa `double`. Per questo `byte c = a + b;` è un errore: il risultato di `a + b` è un `int`.

:::quiz
? Quale istruzione NON si compila?
- `long x = 5;`
- `double y = 'B';`
+ `int z = 3.0;`
> 3.0 è un double: metterlo in un int potrebbe perdere i decimali, quindi serve il casting.
:::

:::lessico
- **Fortemente tipizzato** (strongly typed): detto di un linguaggio che controlla in compilazione che tipi e valori siano compatibili.
- **Promozione** (widening conversion): la conversione automatica verso un tipo più capiente, senza perdita di informazione.
- **Promozione numerica** (numeric promotion): la regola per cui, in un'espressione, gli operandi vengono portati allo stesso tipo (almeno `int`, oppure il più grande presente).
:::

## Il casting esplicito
Andare verso sinistra nella catena (da `double` a `int`, da `long` a `int`, da `int` a `byte`) può **perdere dati**, e Java non lo fa da solo. Se sei sicuro di volerlo, lo chiedi con un **casting**: il tipo di arrivo tra parentesi tonde, davanti al valore.

```java run
public class Main {
    public static void main(String[] args) {
        double prezzo = 9.99;
        int euro = (int) prezzo;               // tronca: 9, non 10
        long arrotondato = Math.round(prezzo); // arrotonda: 10
        System.out.println(euro + " " + arrotondato);

        int grande = 200;
        byte piccolo = (byte) grande;          // 200 non entra in un byte: diventa -56!
        System.out.println(piccolo);

        char lettera = (char) 66;              // dal codice al carattere
        System.out.println(lettera);

        int a = 7, b = 2;
        System.out.println((double) a / b);    // prima il cast di a, poi la divisione: 3.5
        System.out.println((double) (a / b));  // prima la divisione intera, poi il cast: 3.0
    }
}
```

```output
9 10
-56
B
3.5
3.0
```

Perché 200 diventa -56? Un `byte` tiene solo gli 8 bit più bassi: 200 in binario è `11001000`, e in un byte con segno quei bit valgono 200 - 256 = -56. Il casting **non controlla** se il valore ci sta: tronca e basta.

> Il casting ha la precedenza sugli operatori aritmetici: `(double) a / b` converte solo `a`. Per convertire il risultato di un calcolo servono le parentesi: `(double) (a / b)`, che però arriva tardi, quando i decimali sono già persi.

:::quiz
? Quanto vale `(int) -2.7`?
- -3
+ -2
- 3
> Il casting verso int tronca verso lo zero: toglie la parte decimale, sia per i positivi sia per i negativi.
:::

:::lessico
- **Casting esplicito** (explicit cast, narrowing conversion): la conversione richiesta dal programmatore verso un tipo meno capiente, scrivendo il tipo tra parentesi.
- **Troncamento** (truncation): l'eliminazione della parte decimale, verso lo zero, fatta dal casting a intero.
- **Arrotondamento** (rounding): l'approssimazione all'intero più vicino, fatta da `Math.round`.
:::

## Testi e numeri: non è casting
Il casting funziona solo tra tipi numerici (e `char`). Per passare da un testo a un numero, e viceversa, servono dei **metodi**:

| Da | A | Come |
|---|---|---|
| `String` | `int` | `Integer.parseInt("42")` |
| `String` | `double` | `Double.parseDouble("3.5")` |
| numero | `String` | `String.valueOf(42)` oppure `"" + 42` |
| cifra `char` | `int` | `'7' - '0'` vale 7 |

`(int) "42"` è un errore di compilazione: una stringa è un oggetto, non un numero.

```java run
public class Main {
    public static void main(String[] args) {
        String testo = "42";
        int n = Integer.parseInt(testo);
        System.out.println(n + 1);
        System.out.println(testo + 1);
        char cifra = '7';
        System.out.println(cifra - '0' + 1);
        String s = String.valueOf(3.5) + "!";
        System.out.println(s);
    }
}
```

```output
43
421
8
3.5!
```

:::run
Premi **▶ Prova nell'editor** sull'esempio del casting e aggiungi `short s = (short) 70000;` con la sua stampa: quanto viene? (70000 - 65536)
expect: 4464

```java solution
public class Main {
    public static void main(String[] args) {
        short s = (short) 70000;
        System.out.println(s);
    }
}
```
:::

:::lessico
- **Parsing** (parsing): la lettura di un testo per ricavarne un valore, come fa `Integer.parseInt`.
- **Conversione in stringa** (string conversion): la trasformazione di un valore nel testo che lo rappresenta, con `String.valueOf` o con il `+` e una stringa.
:::

## Sfida
:::sfida
Un simulatore di casting: ogni riga contiene un tipo e un numero decimale (`int 3.99`). Stampa il risultato del casting del numero verso quel tipo, come lo farebbe Java. Tipi possibili: `byte`, `short`, `int`, `long`, `float`, `char` (per `char` stampa il carattere). Un tipo sconosciuto dà `tipo non valido`. Leggi fino a `fine`.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String tipo = in.next();
        while (!tipo.equals("fine")) {
            double x = in.nextDouble();
            // stampa il valore convertito
            tipo = in.next();
        }
    }
}
```

```test
int 3.99
int -3.99
byte 200
byte 300.5
short 40000
long 12345678901.9
float 0.1
char 74
boom 1
fine
>>>
3
-3
-56
44
-25536
12345678901
0.1
J
tipo non valido
```

```test
fine
>>>
```

hint: Usa uno `switch (tipo)` con un caso per ogni tipo: `case "byte" -> System.out.println((byte) x);`
hint: Per `char` serve `(char) x`: Java converte il double prima in intero e poi nel carattere con quel codice.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String tipo = in.next();
        while (!tipo.equals("fine")) {
            double x = in.nextDouble();
            switch (tipo) {
                case "byte" -> System.out.println((byte) x);
                case "short" -> System.out.println((short) x);
                case "int" -> System.out.println((int) x);
                case "long" -> System.out.println((long) x);
                case "float" -> System.out.println((float) x);
                case "char" -> System.out.println((char) x);
                default -> System.out.println("tipo non valido");
            }
            tipo = in.next();
        }
    }
}
```
:::

:::recap
- Promozione automatica verso i tipi più grandi: byte → short → int → long → float → double (e char → int).
- Nelle espressioni byte, short e char diventano int; con un double tutto diventa double.
- Verso i tipi più piccoli serve il casting `(tipo)`: tronca i decimali e può far traboccare gli interi.
- `(double) a / b` converte solo a; `(double) (a / b)` converte il risultato già troncato.
- Tra testi e numeri si usano parseInt, parseDouble e String.valueOf, non il casting.
:::
