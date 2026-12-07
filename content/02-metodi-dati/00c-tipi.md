---
id: c2-tipi
title: Tipi primitivi e tipi riferimento
goal: Conoscere tutti gli otto tipi primitivi con i loro intervalli, i letterali e la differenza con i tipi riferimento.
minutes: 20
---

## Due grandi famiglie
In Java ogni dato ha un **tipo**, e i tipi si dividono in due famiglie:

| Famiglia | Quali | Che cosa contiene la variabile |
|---|---|---|
| **tipi primitivi** | `byte` `short` `int` `long` `float` `double` `char` `boolean` | direttamente il **valore** |
| **tipi riferimento** | classi (`String`, `Scanner`…), array, interfacce | l'**indirizzo** dell'oggetto, che sta altrove in memoria |

```text
 int eta = 16;                 String nome = "Ada";
 ┌──────┐                      ┌────────┐       ┌───────────┐
 │  16  │  eta                 │   ●────┼─────▶ │  "Ada"    │  oggetto String
 └──────┘                      └────────┘       └───────────┘
                                 nome
```

I tipi primitivi sono otto, sempre minuscoli. I tipi riferimento sono infiniti: ogni classe che scrivi è un nuovo tipo. Un riferimento che non punta a niente vale `null`.

:::quiz
? `String` è un tipo primitivo?
- Sì, come int
+ No, è una classe: un tipo riferimento
- Dipende dalla lunghezza del testo
> I primitivi sono solo otto, tutti minuscoli. String ha la maiuscola perché è una classe.
:::

## I tipi numerici
Gli **interi** cambiano per quanta memoria occupano, e quindi per quali valori possono contenere:

| Tipo | Bit | Da | A |
|---|---|---|---|
| `byte` | 8 | -128 | 127 |
| `short` | 16 | -32.768 | 32.767 |
| `int` | 32 | -2.147.483.648 | 2.147.483.647 |
| `long` | 64 | circa -9,2 · 10¹⁸ | circa 9,2 · 10¹⁸ |

Con *n* bit si rappresentano 2ⁿ valori, da -2ⁿ⁻¹ a 2ⁿ⁻¹ - 1: metà negativi, metà positivi (lo zero conta tra i positivi). In Java non esistono interi «solo positivi» (*unsigned*).

I numeri con la virgola, in **virgola mobile**, sono due:

| Tipo | Bit | Cifre significative | Letterale |
|---|---|---|---|
| `float` | 32 | circa 7 | `3.14f` (serve la `f`) |
| `double` | 64 | circa 16 | `3.14` |

Alcuni modi utili di scrivere i letterali:

| Scrittura | Valore |
|---|---|
| `5_000_000` | cinque milioni (i `_` aiutano a leggere) |
| `5_000_000_000L` | un `long`: senza la `L` il numero non entra in un `int` ed è un errore |
| `0xFF` | 255 in esadecimale |
| `0b1010` | 10 in binario |
| `1.5e3` | 1500.0 (notazione esponenziale: 1,5 · 10³) |

```java run
public class Main {
    public static void main(String[] args) {
        System.out.println("byte:  " + Byte.MIN_VALUE + " .. " + Byte.MAX_VALUE);
        System.out.println("short: " + Short.MIN_VALUE + " .. " + Short.MAX_VALUE);
        System.out.println("int:   " + Integer.MIN_VALUE + " .. " + Integer.MAX_VALUE);
        System.out.println("long:  " + Long.MIN_VALUE + " .. " + Long.MAX_VALUE);

        int grande = Integer.MAX_VALUE;
        grande++;                                   // traboccamento: ricomincia dal minimo!
        System.out.println("MAX + 1 = " + grande);

        System.out.println(0xFF + " " + 0b1010 + " " + 1.5e3 + " " + 5_000_000_000L);
        System.out.println("float:  " + (0.1f + 0.2f));
        System.out.println("double: " + (0.1 + 0.2));
    }
}
```

```output
byte:  -128 .. 127
short: -32768 .. 32767
int:   -2147483648 .. 2147483647
long:  -9223372036854775808 .. 9223372036854775807
MAX + 1 = -2147483648
255 10 1500.0 5000000000
float:  0.3
double: 0.30000000000000004
```

Due lezioni importanti da questo output:

- quando un intero supera il massimo **trabocca** (*overflow*) e ricomincia dal minimo, senza nessun errore: scegli un tipo abbastanza grande;
- i numeri in virgola mobile sono **approssimati**: `0.1 + 0.2` non fa esattamente `0.3`. Per i soldi si usano i centesimi in un `long`, oppure la classe `BigDecimal`.

:::quiz
? Devi contare gli abitanti della Terra (oltre 8 miliardi). Quale tipo intero basta?
- int
+ long
- short
> int arriva a poco più di 2 miliardi: serve long.
:::

:::lessico
- **Intervallo di rappresentazione** (range): i valori minimo e massimo che un tipo può contenere, che dipendono dal numero di bit.
- **Overflow** (integer overflow): il superamento del massimo di un tipo intero, dopo il quale il valore ricomincia dal minimo.
- **Precisione singola e doppia** (single/double precision): le due precisioni della virgola mobile, `float` (circa 7 cifre) e `double` (circa 16 cifre).
- **Letterale long** (long literal): un numero intero scritto con la `L` finale, trattato come `long`.
- **Esadecimale** (hexadecimal): la base 16, scritta in Java con il prefisso `0x`.
:::

## char e boolean
Il tipo `char` contiene **un solo carattere**, scritto tra apici singoli: `'A'`, `'7'`, `'è'`. Occupa 16 bit e usa la codifica **Unicode**, che comprende i caratteri di tutte le lingue; i primi 128 coincidono con il vecchio codice ASCII. Ogni carattere è in realtà un numero: `'A'` vale 65.

I caratteri che non si possono scrivere direttamente si indicano con le **sequenze di escape**:

| Sequenza | Carattere |
|---|---|
| `\n` | a capo |
| `\t` | tabulazione |
| `\\` | barra rovesciata |
| `\"` | virgolette doppie (dentro una stringa) |
| `\'` | apice (dentro un char) |
| `è` | il carattere Unicode numero E8 esadecimale: è |

Il tipo `boolean` vale solo `true` o `false` e **non si converte in numero**: in Java `if (1)` è un errore, a differenza del C.

```java run
public class Main {
    public static void main(String[] args) {
        char c = 'A';
        System.out.println(c + " ha codice " + (int) c);
        char d = (char) (c + 2);
        System.out.println("Due posizioni dopo: " + d);
        System.out.println("Perché \"Java\"?\tPerché sì.");
        boolean maggiorenne = 17 >= 18;
        System.out.println("Maggiorenne: " + maggiorenne);
    }
}
```

```output
A ha codice 65
Due posizioni dopo: C
Perché "Java"?	Perché sì.
Maggiorenne: false
```

:::run
Premi **▶ Prova nell'editor** sull'esempio dei limiti e aggiungi una riga che stampa i limiti di `char` come numeri: `(int) Character.MIN_VALUE` e `(int) Character.MAX_VALUE`.
expect: 0 .. 65535

```java solution
public class Main {
    public static void main(String[] args) {
        System.out.println("char:  " + (int) Character.MIN_VALUE + " .. " + (int) Character.MAX_VALUE);
    }
}
```
:::

:::lessico
- **Carattere** (character): un singolo simbolo di tipo `char`, scritto tra apici, che internamente è un numero.
- **ASCII** (American Standard Code for Information Interchange): la vecchia codifica a 7 bit con 128 caratteri, compresa nei primi 128 di Unicode.
- **Codice del carattere** (code point): il numero che identifica un carattere nella tabella Unicode, per esempio 65 per `'A'`.
- **Valore di verità** (truth value): uno dei due valori del tipo `boolean`, `true` o `false`.
:::

## Sfida
:::sfida
Per ogni numero intero letto (fino a `fine`) stampa il **tipo intero più piccolo** che lo può contenere, scegliendo tra `byte`, `short`, `int` e `long`. Leggi i numeri come `long` con `nextLong()` e confrontali con le costanti `Byte.MIN_VALUE`, `Byte.MAX_VALUE` e così via.

```java starter
import java.util.Scanner;

public class Main {
    static String tipoMinimo(long x) {
        return "long";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextLong()) {
            long x = in.nextLong();
            System.out.println(x + " -> " + tipoMinimo(x));
        }
    }
}
```

```test
100 -128 128 40000 -32768 2147483648 -9000000000
fine
>>>
100 -> byte
-128 -> byte
128 -> short
40000 -> int
-32768 -> short
2147483648 -> long
-9000000000 -> long
```

```test
0
fine
>>>
0 -> byte
```

hint: `if (x >= Byte.MIN_VALUE && x <= Byte.MAX_VALUE) return "byte";` e così via per short e int.
hint: `hasNextLong()` diventa falso quando arriva la parola `fine`, e il ciclo si ferma.

```java solution
import java.util.Scanner;

public class Main {
    static String tipoMinimo(long x) {
        if (x >= Byte.MIN_VALUE && x <= Byte.MAX_VALUE) return "byte";
        if (x >= Short.MIN_VALUE && x <= Short.MAX_VALUE) return "short";
        if (x >= Integer.MIN_VALUE && x <= Integer.MAX_VALUE) return "int";
        return "long";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextLong()) {
            long x = in.nextLong();
            System.out.println(x + " -> " + tipoMinimo(x));
        }
    }
}
```
:::

:::recap
- Tipi primitivi (8): byte, short, int, long, float, double, char, boolean; contengono il valore.
- Tipi riferimento: classi, array, interfacce; contengono l'indirizzo dell'oggetto (o `null`).
- Gli interi hanno un intervallo fisso: superato il massimo c'è l'overflow.
- float e double sono approssimati; i letterali float vogliono la `f`, i long grandi la `L`.
- char è un carattere Unicode (un numero); boolean vale true o false e non diventa un numero.
:::
