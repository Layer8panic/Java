---
id: c2-tipi
title: Nomi, tipi e conversioni
goal: Scegliere nomi validi, conoscere tutti i tipi primitivi con i loro limiti e convertire un valore da un tipo all'altro sapendo che cosa si perde.
minutes: 20
---

## Nomi e parole riservate
Nel Corso 1 hai dato nomi a variabili e costanti. Le regole precise sono poche. Un nome, che Java chiama **identificatore**, può contenere lettere, cifre, `_` e `$`, ma non può cominciare con una cifra né contenere spazi. Maiuscole e minuscole contano: `voto` e `Voto` sono due nomi diversi.

Non puoi usare le **parole chiave**, cioè le parole che hanno già un significato nel linguaggio: `int`, `class`, `if`, `for`, `return`, `new`, `static` e una cinquantina di altre. Il compilatore le riconosce e l'editor le colora.

Poi ci sono le convenzioni, che il compilatore non controlla ma tutti i programmatori rispettano. La più famosa è la notazione **camelCase**: parole attaccate, ognuna con la maiuscola tranne la prima.


```java
int numeroStudenti;          // variabili e metodi: camelCase, iniziale minuscola
final int MAX_POSTI = 30;    // costanti: tutto maiuscolo con _
public class RegistroVoti    // classi: ogni parola con la maiuscola
```

I commenti li conosci già: `//` per una riga, `/* … */` per più righe. C'è anche `/** … */`, il commento di documentazione: lo vedrai nel Corso 3.

:::quiz
? Quale di questi è un identificatore valido?
- 2voti
  ! Un identificatore non può cominciare con una cifra.
- media voti
  ! Lo spazio divide il nome in due parole.
+ mediaVoti2
- class
  ! class è una parola chiave.
> Lettere e cifre vanno bene, purché la prima sia una lettera (o _ o $).
:::

:::lessico
- **Identificatore** (identifier): il nome che il programmatore dà a una variabile, un metodo o una classe.
- **Parola chiave** (keyword): una parola riservata del linguaggio, come `int` o `class`, che non si può usare come nome.
- **camelCase** (camel case): lo stile in cui le parole di un nome sono unite e ognuna, tranne la prima, comincia con la maiuscola.
:::

## Tutti i tipi primitivi
Nel Corso 1 hai usato `int`, `double`, `char`, `boolean` e `String`. Java ha otto **tipi primitivi**: i quattro per i numeri interi si differenziano solo per quanta memoria occupano, e quindi per quanto possono contenere.

| Tipo | Byte | Valori |
|---|---|---|
| `byte` | 1 | da -128 a 127 |
| `short` | 2 | circa ±32 mila |
| `int` | 4 | circa ±2 miliardi |
| `long` | 8 | circa ±9 miliardi di miliardi |
| `float`, `double` | 4, 8 | decimali, 7 e 15 cifre di precisione |
| `char`, `boolean` | 2, 1 | un carattere, vero/falso |

Nella pratica si usano quasi sempre `int` e `double`. `long` serve per i numeri grandi (le popolazioni, i millisecondi): il valore si scrive con una `L` finale, `7800000000L`. `float` si scrive con la `f`, `2.5f`.

Cosa succede se superi il limite? Niente avvisi: il numero «fa il giro» e diventa negativo. Si chiama **overflow**.

```java run
public class Main {
    public static void main(String[] args) {
        int max = Integer.MAX_VALUE;
        System.out.println(max);
        System.out.println(max + 1);           // overflow: fa il giro
        long grande = (long) max + 1;
        System.out.println(grande);             // con long ci sta
        System.out.println(0.1 + 0.2);          // i decimali sono approssimati
    }
}
```

```output
2147483647
-2147483648
2147483648
0.30000000000000004
```

`String` invece non è un tipo primitivo: è una classe, un **tipo riferimento**. Le variabili di tipo `String` non contengono il testo, ma l'indirizzo dell'oggetto che lo contiene. La differenza diventerà importante nel Corso 3.

:::quiz
? Devi contare i millisecondi passati dal 1970 (circa 1.7 milioni di milioni). Quale tipo usi?
- int
  ! int arriva a circa 2 miliardi: andrebbe in overflow.
+ long
- short
> long arriva a circa 9 miliardi di miliardi.
:::

:::lessico
- **Tipo primitivo** (primitive type): uno degli otto tipi di base di Java, come `int` o `double`, che contiene direttamente il valore.
- **Overflow** (overflow): il superamento del valore massimo di un tipo, che fa «girare» il numero verso i negativi.
- **Tipo riferimento** (reference type): un tipo, come `String`, le cui variabili contengono l'indirizzo di un oggetto.
:::

## Convertire: casting implicito ed esplicito
Java controlla che i tipi siano compatibili. Quando passi da un tipo «piccolo» a uno «grande» non si perde niente, e la conversione avviene da sola: è il **casting implicito**.

```text
byte → short → int → long → float → double        (char → int)
```

Al contrario, da grande a piccolo, potresti perdere informazioni. Java non lo fa da solo: devi scriverlo tu, con il tipo tra parentesi. È il **casting esplicito**.

```java
int i = 7;
double d = i;              // implicito: 7.0
double prezzo = 9.99;
int euro = (int) prezzo;   // esplicito: 9, i decimali vengono tagliati
long r = Math.round(prezzo);   // per arrotondare: 10
byte b = (byte) 300;       // 300 non ci sta in un byte: diventa 44
char c = (char) 65;        // 'A': il carattere con codice 65
```

Quando un decimale diventa intero, i decimali vengono tagliati, non arrotondati: è un **troncamento**. Per arrotondare c'è `Math.round`.

Attenzione a un'altra cosa: trasformare un testo in numero **non** è un casting. `(int) "42"` non compila. Per i testi servono i metodi `Integer.parseInt("42")` e `Double.parseDouble("3.5")`, che hai già incontrato con le eccezioni.

```java run
public class Main {
    public static void main(String[] args) {
        int a = 7, b = 8, c = 8;
        double media = (a + b + c) / 3;
        System.out.println(media);
    }
}
```

:::run
Premi **▶ Prova nell'editor**: la media di 7, 8 e 8 dovrebbe essere 7.67, ma il programma stampa 7.0. Correggilo con un casting, senza cambiare il tipo delle variabili.
expect: 7.666

```java solution
public class Main {
    public static void main(String[] args) {
        int a = 7, b = 8, c = 8;
        double media = (double) (a + b + c) / 3;
        System.out.println(media);
    }
}
```
:::

:::lessico
- **Casting implicito** (widening conversion): la conversione automatica da un tipo a uno più capiente, senza perdita di informazioni.
- **Casting esplicito** (narrowing conversion, cast): la conversione verso un tipo più piccolo, scritta con il tipo tra parentesi, che può perdere informazioni.
- **Troncamento** (truncation): l'eliminazione della parte decimale di un numero, senza arrotondare.
:::

## Sfida
:::sfida
Leggi un numero decimale e mostra che cosa succede convertendolo. Stampa quattro righe:

- `int: ` seguito dal numero convertito con `(int)`;
- `arrotondato: ` seguito da `Math.round` del numero;
- `byte: ` seguito dal numero convertito prima in `int` e poi in `byte`;
- `char: ` seguito dal carattere con quel codice (sempre dalla parte intera), se il codice è tra 32 e 126; altrimenti `char: non stampabile`.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        double x = in.nextDouble();
        // stampa le quattro conversioni
    }
}
```

```test
65.7
>>>
int: 65
arrotondato: 66
byte: 65
char: A
```

```test
300.2
>>>
int: 300
arrotondato: 300
byte: 44
char: non stampabile
```

```test
-1.5
>>>
int: -1
arrotondato: -1
byte: -1
char: non stampabile
```

hint: Salva `int i = (int) x;` e usala per byte e char: `(byte) i`, `(char) i`.
hint: Il controllo del carattere: `if (i >= 32 && i <= 126)`.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        double x = in.nextDouble();
        int i = (int) x;
        System.out.println("int: " + i);
        System.out.println("arrotondato: " + Math.round(x));
        System.out.println("byte: " + (byte) i);
        if (i >= 32 && i <= 126) {
            System.out.println("char: " + (char) i);
        } else {
            System.out.println("char: non stampabile");
        }
    }
}
```
:::

:::recap
- Identificatori: lettere, cifre, _ e $, non iniziano con una cifra; le parole chiave sono riservate; camelCase per variabili e metodi.
- Otto tipi primitivi: byte, short, int, long, float, double, char, boolean; superare il limite causa overflow.
- Da piccolo a grande il casting è implicito; da grande a piccolo si scrive (tipo) e si può perdere informazione.
- I testi si convertono con Integer.parseInt e Double.parseDouble, non con il casting.
:::
