---
id: c2-bit
title: Operatori su bit e operatore ternario
goal: Lavorare sui singoli bit di un intero e scrivere scelte compatte con ? :
minutes: 20
---

## I numeri sono bit
In memoria un `int` è fatto di **32 bit**. Java ha operatori che lavorano direttamente sui bit, utili per i permessi, i colori, la crittografia e l'elettronica (Arduino!).

| Operatore | Nome | Effetto su ogni bit |
|---|---|---|
| `&` | AND | 1 solo se entrambi sono 1 |
| `\|` | OR | 1 se almeno uno è 1 |
| `^` | XOR | 1 se sono diversi |
| `~` | NOT | inverte |
| `<<` | shift a sinistra | sposta i bit a sinistra (moltiplica per 2) |
| `>>` | shift a destra | sposta a destra (divide per 2) |

```java run
public class Main {
    public static void main(String[] args) {
        int a = 12;   // 1100
        int b = 10;   // 1010
        System.out.println(Integer.toBinaryString(a & b));   // 1000
        System.out.println(Integer.toBinaryString(a | b));   // 1110
        System.out.println(Integer.toBinaryString(a ^ b));   // 0110
        System.out.println(a & b);
        System.out.println(5 << 3);      // 5 * 2^3
        System.out.println(100 >> 2);    // 100 / 4
        System.out.println(~0);          // tutti i bit a 1 = -1
    }
}
```

```output
1000
1110
110
8
40
25
-1
```

> `Integer.toBinaryString` mostra il numero in binario, senza gli zeri iniziali. Per il contrario: `Integer.parseInt("1100", 2)` vale 12.

:::quiz
? Quanto vale `6 & 3`? (6 = 110, 3 = 011)
- 7
- 5
+ 2
> AND bit per bit: 110 & 011 = 010, cioè 2.
:::

## A che cosa servono: le maschere
Un uso classico è controllare o accendere un singolo bit con una **maschera**: `(n >> k) & 1` legge il bit in posizione k; `n | (1 << k)` lo accende; `n & ~(1 << k)` lo spegne.

```java run
public class Main {
    public static void main(String[] args) {
        int permessi = 0;
        final int LETTURA = 1, SCRITTURA = 2, ESECUZIONE = 4;
        permessi = permessi | LETTURA | SCRITTURA;
        System.out.println("Può scrivere? " + ((permessi & SCRITTURA) != 0));
        System.out.println("Può eseguire? " + ((permessi & ESECUZIONE) != 0));
        System.out.println("pari? " + ((7 & 1) == 0));
    }
}
```

```output
Può scrivere? true
Può eseguire? false
pari? false
```

>! Non confondere `&` e `|` (bit) con `&&` e `||` (logici). Con i boolean `&` funziona ma valuta **sempre** entrambi i lati, mentre `&&` si ferma appena il risultato è deciso.

## L'operatore ternario
`condizione ? valoreSeVero : valoreSeFalso` è un `if … else` che **produce un valore**: comodo dentro un'assegnazione o una stampa.

```java run
public class Main {
    public static void main(String[] args) {
        int voto = 5;
        String esito = voto >= 6 ? "promosso" : "da recuperare";
        System.out.println(esito);
        int a = 7, b = 12;
        System.out.println("Il maggiore è " + (a > b ? a : b));
        int n = 1;
        System.out.println(n + " " + (n == 1 ? "studente" : "studenti"));
    }
}
```

```output
da recuperare
Il maggiore è 12
1 studente
```

:::run
Premi **▶ Prova nell'editor** sull'ultimo esempio e cambia `n` in 3. Esegui.
expect: 3 studenti

```java solution
public class Main {
    public static void main(String[] args) {
        int voto = 5;
        String esito = voto >= 6 ? "promosso" : "da recuperare";
        System.out.println(esito);
        int a = 7, b = 12;
        System.out.println("Il maggiore è " + (a > b ? a : b));
        int n = 3;
        System.out.println(n + " " + (n == 1 ? "studente" : "studenti"));
    }
}
```
:::

:::lessico
- **Bit** (bit): la cifra binaria, 0 o 1, che è l'unità minima di informazione.
- **Operatore bit a bit** (bitwise operator): un operatore come &, |, ^ e ~ che lavora sui singoli bit dei numeri.
- **Scorrimento** (bit shift): lo spostamento dei bit di un numero verso sinistra o destra con << e >>.
- **Maschera di bit** (bit mask): un numero usato con & o | per leggere, accendere o spegnere bit precisi.
- **Operatore ternario** (ternary operator): l'operatore condizione ? valore1 : valore2, che sceglie tra due valori.
:::

## Sfida
:::sfida
Leggi un intero non negativo e stampa la sua rappresentazione binaria **su 8 bit** (con gli zeri iniziali) calcolandola con gli operatori su bit, poi il numero di bit a 1 e `pari` o `dispari` usando l'operatore ternario.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        // stampa gli 8 bit, dal più significativo (posizione 7) al meno significativo (posizione 0)
    }
}
```

```test
5
>>>
00000101
Bit a 1: 2
dispari
```

```test
200
>>>
11001000
Bit a 1: 3
pari
```

hint: Il bit in posizione k è `(n >> k) & 1`: ciclo con k da 7 a 0.
hint: `System.out.println(n % 2 == 0 ? "pari" : "dispari");` (oppure `(n & 1) == 0`).

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int uni = 0;
        for (int k = 7; k >= 0; k--) {
            int bit = (n >> k) & 1;
            System.out.print(bit);
            uni += bit;
        }
        System.out.println();
        System.out.println("Bit a 1: " + uni);
        System.out.println((n & 1) == 0 ? "pari" : "dispari");
    }
}
```
:::

:::recap
- & | ^ ~ lavorano bit per bit; << e >> spostano i bit (per 2 e diviso 2).
- (n >> k) & 1 legge un bit; le maschere accendono e spengono bit singoli.
- && e || sono gli operatori logici con valutazione «corta»: non confonderli con & e |.
- c ? a : b sceglie tra due valori in base a una condizione.
:::
