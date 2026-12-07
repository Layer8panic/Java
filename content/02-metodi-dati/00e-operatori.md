---
id: c2-operatori
title: Gli operatori di Java al completo
goal: Conoscere tutti gli operatori, la notazione prefissa e postfissa, gli operatori composti e il confronto corretto tra valori.
minutes: 20
---

## La mappa degli operatori
Un **operatore** è un simbolo che fa un'operazione su uno o più valori, gli **operandi**. Ecco tutti quelli di Java, divisi per famiglia:

| Famiglia | Operatori |
|---|---|
| aritmetici | `+` `-` `*` `/` `%` |
| incremento e decremento | `++` `--` |
| assegnamento | `=` `+=` `-=` `*=` `/=` `%=` `&=` `|=` `^=` `<<=` `>>=` `>>>=` |
| relazionali (confronto) | `==` `!=` `<` `>` `<=` `>=` |
| logici | `&&` `||` `!` |
| bit a bit | `&` `|` `^` `~` `<<` `>>` `>>>` |
| condizionale (ternario) | `condizione ? a : b` |
| concatenazione | `+` tra stringhe |
| tipo | `instanceof` |

Quando un'espressione ne contiene molti, conta la **precedenza** (chi viene calcolato prima). Dall'alto verso il basso:

| Precedenza | Operatori |
|---|---|
| 1 (la più alta) | `x++` `x--` |
| 2 | `++x` `--x` `!` `~` `-x` `(tipo)` |
| 3 | `*` `/` `%` |
| 4 | `+` `-` |
| 5 | `<<` `>>` `>>>` |
| 6 | `<` `>` `<=` `>=` `instanceof` |
| 7 | `==` `!=` |
| 8 | `&` poi `^` poi `|` |
| 9 | `&&` |
| 10 | `||` |
| 11 | `? :` |
| 12 (la più bassa) | `=` `+=` `-=` … |

> Non serve impararla a memoria: nel dubbio si usano le **parentesi**, che rendono anche il codice più leggibile.

:::quiz
? Quanto vale `2 + 3 * 4 > 10 && 5 % 2 == 1`?
+ true
- false
- 14
> Prima 3 * 4 = 12 e 5 % 2 = 1, poi 2 + 12 = 14, poi i confronti 14 > 10 e 1 == 1 (entrambi veri), infine &&.
:::

:::lessico
- **Operatore unario** (unary operator): un operatore con un solo operando, come `-x`, `!ok`, `x++`.
- **Operatore binario** (binary operator): un operatore con due operandi, come `a + b` o `a < b`.
- **Operatore ternario** (ternary operator): l'operatore `? :`, l'unico con tre operandi.
:::

## Prefissi e postfissi
`++` e `--` si possono scrivere **dopo** la variabile (notazione **postfissa**, `x++`) o **prima** (notazione **prefissa**, `++x`). Da soli su una riga fanno la stessa cosa. Dentro un'espressione no:

- `x++` usa il valore **vecchio** di x nell'espressione, poi lo aumenta;
- `++x` **prima** aumenta x, poi usa il valore nuovo.

```java run
public class Main {
    public static void main(String[] args) {
        int num = 10;
        int risultato = num++ - 3;      // usa 10, poi num diventa 11
        System.out.println(risultato + " " + num);

        num = 10;
        risultato = ++num - 3;          // num diventa 11, poi usa 11
        System.out.println(risultato + " " + num);

        int x = 5;
        System.out.println(x++ + " " + x);   // stampa 5, poi x vale 6
        System.out.println(--x + " " + x);   // x torna a 5 prima di stamparlo
    }
}
```

```output
7 11
8 11
5 6
5 5
```

Gli **operatori composti** uniscono un calcolo e un assegnamento: `totale *= 10` vuol dire `totale = totale * 10`, `x %= 2` vuol dire `x = x % 2`. Hanno anche un vantaggio nascosto: fanno da soli il casting verso il tipo della variabile.

```java
byte b = 10;
b += 5;        // corretto: equivale a b = (byte) (b + 5)
b = b + 5;     // errore: b + 5 è un int
```

> Scrivere `x = x++;` è un classico tranello: x non cambia, perché prima viene salvato il valore vecchio e poi riassegnato. Meglio non mescolare `++` con altri assegnamenti nella stessa istruzione.

:::quiz
? Con `int a = 3;` quanto vale `b` dopo `int b = a++ * 2;`?
+ 6
- 8
- 7
> a++ usa il valore vecchio (3), quindi b = 3 · 2 = 6; dopo, a vale 4.
:::

:::lessico
- **Notazione postfissa** (postfix): l'operatore scritto dopo la variabile, `x++`: l'espressione usa il valore prima della modifica.
- **Notazione prefissa** (prefix): l'operatore scritto prima della variabile, `++x`: la modifica avviene prima dell'uso.
- **Effetto collaterale** (side effect): una modifica a una variabile che avviene mentre si calcola un'espressione, come quella di `x++`.
:::

## Confronti e condizioni
Gli operatori **relazionali** confrontano due valori e danno un `boolean`. Tre attenzioni:

1. **`=` assegna, `==` confronta.** `if (x = 5)` è un errore di compilazione in Java.
2. **Le stringhe si confrontano con `equals`**: `==` su due oggetti controlla se sono lo *stesso* oggetto, non se hanno lo stesso contenuto.
3. **I `double` non si confrontano con `==`**: per l'approssimazione, `0.1 + 0.2 == 0.3` è falso. Si controlla che la differenza sia piccolissima.

Gli operatori **logici** `&&` e `||` sono **a corto circuito**: se il primo operando basta a decidere, il secondo non viene calcolato. Questo permette controlli sicuri come `s != null && s.length() > 0`. Esistono anche `&` e `|` usati su booleani, che invece calcolano sempre entrambi i lati.

```java run
public class Main {
    public static void main(String[] args) {
        String a = "ciao";
        String b = new String("ciao");
        System.out.println((a == b) + " " + a.equals(b));

        double x = 0.1 + 0.2;
        System.out.println((x == 0.3) + " " + (Math.abs(x - 0.3) < 1e-9));

        String s = null;
        System.out.println(s != null && s.length() > 0);   // il secondo lato non viene calcolato

        int voto = 7;
        boolean ok = voto >= 6 && voto <= 10;
        System.out.println(ok + " " + !ok);
    }
}
```

```output
false true
false true
false
true false
```

:::run
Premi **▶ Prova nell'editor** sull'esempio dei confronti e prova a sostituire `&&` con `&` nella riga di `s`: il programma si ferma con una `NullPointerException`, perché `&` calcola anche `s.length()`. Poi rimetti `&&` ed esegui di nuovo.
expect: true false

```java solution
public class Main {
    public static void main(String[] args) {
        String s = null;
        System.out.println(s != null && s.length() > 0);
        int voto = 7;
        boolean ok = voto >= 6 && voto <= 10;
        System.out.println(ok + " " + !ok);
    }
}
```
:::

:::lessico
- **Operatore relazionale** (relational operator): un operatore che confronta due valori e restituisce un boolean.
- **Corto circuito** (short-circuit): il comportamento di `&&` e `||`, che non valutano il secondo operando se il risultato è già deciso.
- **Uguaglianza di riferimento** (reference equality): il confronto con `==` tra oggetti, vero solo se sono lo stesso oggetto in memoria.
- **Tolleranza** (epsilon): la piccola differenza ammessa quando si confrontano due numeri in virgola mobile.
:::

## Sfida
:::sfida
Il resto in monete: leggi un importo in euro (per esempio `3.87`), trasformalo in centesimi con `Math.round(importo * 100)` e stampa quante monete servono di ogni taglio, dalla più grande, usando `/` e `%=`. Tagli in centesimi: 200, 100, 50, 20, 10, 5, 2, 1. Stampa solo i tagli usati, nel formato `2 x 1 euro` oppure `1 x 50 cent`, e alla fine il numero totale di monete.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        double importo = in.nextDouble();
        long cent = Math.round(importo * 100);
        int[] tagli = { 200, 100, 50, 20, 10, 5, 2, 1 };
        int totale = 0;
        // calcola le monete
        System.out.println("Monete: " + totale);
    }
}
```

```test
3.87
>>>
1 x 2 euro
1 x 1 euro
1 x 50 cent
1 x 20 cent
1 x 10 cent
1 x 5 cent
1 x 2 cent
Monete: 7
```

```test
0.4
>>>
2 x 20 cent
Monete: 2
```

```test
6.08
>>>
3 x 2 euro
1 x 5 cent
1 x 2 cent
1 x 1 cent
Monete: 6
```

hint: Per ogni taglio: `long n = cent / t; cent %= t;` e, se `n > 0`, stampa e aggiungi a `totale`.
hint: Il nome del taglio: `t >= 100 ? (t / 100) + " euro" : t + " cent"`.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        double importo = in.nextDouble();
        long cent = Math.round(importo * 100);
        int[] tagli = { 200, 100, 50, 20, 10, 5, 2, 1 };
        int totale = 0;
        for (int t : tagli) {
            long n = cent / t;
            cent %= t;
            if (n > 0) {
                String nome = t >= 100 ? (t / 100) + " euro" : t + " cent";
                System.out.println(n + " x " + nome);
                totale += n;
            }
        }
        System.out.println("Monete: " + totale);
    }
}
```
:::

:::recap
- Famiglie: aritmetici, incremento, assegnamento, relazionali, logici, bit a bit, ternario, instanceof.
- Precedenza: postfissi, unari, * / %, + -, shift, confronti, uguaglianza, bit, &&, ||, ?:, assegnamenti; nel dubbio, parentesi.
- `x++` usa il valore vecchio, `++x` quello nuovo; gli operatori composti fanno anche il casting.
- `==` per i primitivi, `equals` per le stringhe, una tolleranza per i double.
- `&&` e `||` sono a corto circuito.
:::
