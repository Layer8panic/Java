---
id: c2-11
title: Caratteri, codici e StringBuilder
goal: Lavorare carattere per carattere e costruire testi in modo efficiente.
minutes: 20
---

## I caratteri sono numeri
Un `char` contiene un singolo carattere, ma per il computer è un **numero**: il suo **codice Unicode**. Per le lettere inglesi e le cifre coincide con la vecchia **tabella ASCII**: `'A'` vale 65, `'a'` vale 97, `'0'` vale 48.

```java run
public class Main {
    public static void main(String[] args) {
        char c = 'A';
        System.out.println((int) c);          // il codice
        System.out.println((char) (c + 2));   // il carattere due posti dopo
        System.out.println('7' - '0');        // da cifra-carattere a numero
        for (char x = 'a'; x <= 'e'; x++) {
            System.out.print(x);
        }
        System.out.println();
        System.out.println(Character.isDigit('5') + " " + Character.isLetter('?'));
        System.out.println(Character.toUpperCase('q'));
    }
}
```

```output
65
C
7
abcde
true false
Q
```

La classe `Character` ha metodi comodi: `isDigit`, `isLetter`, `isLetterOrDigit`, `isUpperCase`, `isLowerCase`, `isWhitespace`, `toUpperCase`, `toLowerCase`.

:::quiz
? Che cosa stampa `System.out.println('a' + 1);`?
- b
  ! Senza un cast a char il risultato del + è un int.
+ 98
- a1
> 'a' vale 97; char + int dà un int. Per ottenere 'b' serve `(char) ('a' + 1)`.
:::

## Scorrere un testo carattere per carattere
Con `charAt` e un `for` analizzi un testo lettera per lettera, per esempio per contare vocali e cifre:

```java run
public class Main {
    public static void main(String[] args) {
        String s = "Java 21 è uscito nel 2023";
        int vocali = 0, cifre = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = Character.toLowerCase(s.charAt(i));
            if ("aeiouàèéìòù".indexOf(c) >= 0) {
                vocali++;
            } else if (Character.isDigit(c)) {
                cifre++;
            }
        }
        System.out.println("Vocali: " + vocali + ", cifre: " + cifre);
    }
}
```

```output
Vocali: 7, cifre: 6
```

> Trucco: `"aeiou".indexOf(c) >= 0` è un modo compatto per chiedere «c è una vocale?».

:::run
Premi **▶ Prova nell'editor** e conta anche gli spazi, con una terza variabile: alla fine stampa `Spazi: 5`.
expect: Spazi: 5

```java solution
public class Main {
    public static void main(String[] args) {
        String s = "Java 21 è uscito nel 2023";
        int vocali = 0, cifre = 0, spazi = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = Character.toLowerCase(s.charAt(i));
            if ("aeiouàèéìòù".indexOf(c) >= 0) {
                vocali++;
            } else if (Character.isDigit(c)) {
                cifre++;
            } else if (c == ' ') {
                spazi++;
            }
        }
        System.out.println("Vocali: " + vocali + ", cifre: " + cifre);
        System.out.println("Spazi: " + spazi);
    }
}
```
:::

## StringBuilder: costruire testi senza sprechi
Siccome le String sono immutabili, ogni **concatenazione** `s = s + "x"` dentro un ciclo crea una String **nuova** e butta la vecchia: con migliaia di giri diventa lentissimo. Per costruire un testo pezzo per pezzo si usa uno **StringBuilder**, un testo **modificabile**:

```java run
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 5; i++) {
            sb.append(i);
            if (i < 5) {
                sb.append(", ");
            }
        }
        System.out.println(sb);
        sb.insert(0, "[").append("]");
        System.out.println(sb.toString());
        System.out.println(new StringBuilder("radar").reverse());
        System.out.println(new StringBuilder("Java").reverse());
    }
}
```

```output
1, 2, 3, 4, 5
[1, 2, 3, 4, 5]
radar
avaJ
```

| Metodo | Effetto |
|---|---|
| `append(x)` | aggiunge in fondo (qualsiasi tipo) |
| `insert(i, x)` | inserisce in posizione i |
| `reverse()` | rovescia |
| `deleteCharAt(i)` | toglie un carattere |
| `setCharAt(i, c)` | sostituisce un carattere |
| `toString()` | restituisce la String finale |

:::run
Una parola è palindroma se rovesciata resta uguale. Premi **▶ Prova nell'editor** e aggiungi una riga che stampi se `"anna"` lo è: rovesciala, trasformala in String con `toString()` e confrontala con `equals`.
expect: true

```java solution
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 5; i++) {
            sb.append(i);
            if (i < 5) {
                sb.append(", ");
            }
        }
        System.out.println(sb);
        sb.insert(0, "[").append("]");
        System.out.println(sb.toString());
        System.out.println(new StringBuilder("radar").reverse());
        System.out.println(new StringBuilder("Java").reverse());
        System.out.println(new StringBuilder("anna").reverse().toString().equals("anna"));
    }
}
```
:::

:::lessico
- **Carattere** (character): un singolo simbolo di testo, rappresentato dal tipo char.
- **Codice Unicode** (Unicode code point): il numero che identifica ogni carattere nello standard Unicode.
- **Tabella ASCII** (ASCII table): la vecchia codifica a 7 bit dei caratteri inglesi, che coincide con i primi 128 codici Unicode.
- **StringBuilder** (StringBuilder): la classe che costruisce un testo modificabile senza creare una nuova stringa a ogni aggiunta.
- **Concatenazione** (concatenation): l'unione di due o più testi in uno solo.
:::

## Sfida
:::sfida
Il cifrario di Cesare sposta ogni lettera di 3 posti in avanti: a→d, b→e, … x→a, y→b, z→c. Leggi una riga in minuscolo e stampala cifrata; i caratteri che non sono lettere minuscole (spazi, punteggiatura) restano uguali. Usa uno `StringBuilder`.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String testo = in.nextLine();
        StringBuilder sb = new StringBuilder();
        // cifra ogni carattere
        System.out.println(sb);
    }
}
```

```test
ciao mondo
>>>
fldr prqgr
```

```test
xyz, abc!
>>>
abc, def!
```

hint: Per una lettera minuscola: `(char) ('a' + (c - 'a' + 3) % 26)`.
hint: Controlla prima `if (c >= 'a' && c <= 'z')`; altrimenti fai `sb.append(c)` così com'è.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String testo = in.nextLine();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < testo.length(); i++) {
            char c = testo.charAt(i);
            if (c >= 'a' && c <= 'z') {
                sb.append((char) ('a' + (c - 'a' + 3) % 26));
            } else {
                sb.append(c);
            }
        }
        System.out.println(sb);
    }
}
```
:::

:::recap
- Un char è un numero (codice Unicode): 'A' = 65, 'a' = 97, '0' = 48.
- char + int dà un int; per tornare a carattere serve (char).
- La classe Character ha isDigit, isLetter, toUpperCase…
- Per costruire testi in un ciclo usa StringBuilder: append, insert, reverse, toString.
:::
