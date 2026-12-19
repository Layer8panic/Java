---
id: c2-operatori
title: Gli operatori fino in fondo
goal: Usare incremento prefisso e postfisso, assegnazioni composte, condizioni in corto circuito, operatori sui bit e l'operatore ternario.
minutes: 20
---

## ++ prima o dopo
Nel Corso 1 hai usato `x++` e `x += 5` come scorciatoie. C'è un dettaglio che cambia il risultato quando l'incremento sta dentro un'espressione più grande:

- `x++` è l'**incremento postfisso**: usa il valore attuale di x, **poi** lo aumenta;
- `++x` è l'**incremento prefisso**: **prima** aumenta x, poi usa il nuovo valore.

```java run
public class Main {
    public static void main(String[] args) {
        int a = 5;
        int b = a++;      // b prende 5, poi a diventa 6
        int c = 5;
        int d = ++c;      // c diventa 6, poi d prende 6
        System.out.println(a + " " + b + " " + c + " " + d);
        int x = 10;
        x -= 3;           // x = x - 3
        x *= 2;           // x = x * 2
        x %= 5;           // x = x % 5
        System.out.println(x);
    }
}
```

```output
6 5 6 6
4
```

Operatori come `-=` e `%=` si chiamano **assegnazioni composte**: calcolano e assegnano in un colpo solo. Da soli, `x++;` e `++x;` fanno la stessa cosa. Il consiglio è proprio questo: usali da soli, su una riga, e il dubbio non si pone.

:::quiz
? Dopo `int n = 3; int m = n++ * 2;` quanto valgono n e m?
- n = 4, m = 8
  ! n++ usa il valore vecchio, 3, e solo dopo incrementa.
+ n = 4, m = 6
- n = 3, m = 6
> m = 3 * 2 = 6, poi n passa a 4.
:::

:::lessico
- **Incremento postfisso** (post-increment): `x++`, che usa il valore della variabile e poi la aumenta di 1.
- **Incremento prefisso** (pre-increment): `++x`, che aumenta la variabile e poi ne usa il nuovo valore.
- **Assegnazione composta** (compound assignment): un operatore come `+=` o `%=` che calcola e assegna in un colpo solo.
:::

## Condizioni in corto circuito
Con `&&` e `||` Java valuta le condizioni da sinistra e si ferma appena conosce il risultato. In `a && b`, se `a` è falso il risultato è già falso e `b` non viene nemmeno calcolato. In `a || b`, se `a` è vero ci si ferma lì. È la **valutazione in corto circuito**, ed è utilissima per mettere un controllo davanti a un'operazione rischiosa:

```java
if (persone != 0 && torta / persone >= 2) { … }   // se persone è 0, la divisione non avviene
```

Invertendo l'ordine, con `persone` uguale a 0 il programma si fermerebbe con una divisione per zero.

Quando in un'espressione ci sono più operatori, conta la **precedenza**: prima `!`, poi `* / %`, poi `+ -`, poi i confronti, poi `&&`, poi `||`, per ultima l'assegnazione. Le parentesi tolgono ogni dubbio, anche a chi leggerà il tuo codice.

:::quiz
? Con `String s = null;`, quale condizione non manda in errore il programma?
- s.length() > 0 && s != null
  ! s.length() viene calcolato per primo, su null: NullPointerException.
+ s != null && s.length() > 0
- s.length() > 0 || s == null
> Il controllo su null va a sinistra: se è falso, la parte destra non viene valutata.
:::

:::lessico
- **Valutazione in corto circuito** (short-circuit evaluation): con `&&` e `||` la parte destra non viene calcolata se il risultato è già deciso dalla sinistra.
- **Precedenza** (operator precedence): l'ordine in cui vengono applicati gli operatori di un'espressione senza parentesi.
:::

## Bit e operatore ternario
Dentro il computer ogni numero è una sequenza di **bit**: 13 è `1101` in binario. Java ha gli **operatori bit a bit**, che lavorano sui singoli bit:

- `&` (AND): `13 & 1` vale 1, perché l'ultimo bit di 13 è acceso; vuol dire che 13 è dispari;
- `|` (OR): `12 | 1` vale 13, accende l'ultimo bit;
- `^` (XOR): `13 ^ 1` vale 12, inverte l'ultimo bit;
- `<<` e `>>`: spostano i bit, cioè moltiplicano o dividono per 2: `1 << 3` vale 8, `40 >> 1` vale 20.

Un numero usato per leggere o accendere bit precisi si chiama **maschera**: `n & 1` controlla se un numero è dispari, i permessi dei file su Linux sono maschere di bit.

L'**operatore ternario** invece sceglie fra due valori in una sola espressione: `condizione ? seVero : seFalso`. È un `if … else` che restituisce un valore, comodo per le scelte brevi:

```java run
public class Main {
    public static void main(String[] args) {
        int n = 13;
        String tipo = (n & 1) == 1 ? "dispari" : "pari";
        System.out.println(n + " è " + tipo);
        int minuti = 7;
        String mm = minuti < 10 ? "0" + minuti : "" + minuti;
        System.out.println("Sono le 9:" + mm);
        System.out.println(1 << 10);
    }
}
```

```output
13 è dispari
Sono le 9:07
1024
```

:::run
Premi **▶ Prova nell'editor** sull'esempio e aggiungi una riga che stampi `voto sufficiente` oppure `voto insufficiente` per un `int voto = 5;`, usando l'operatore ternario.
expect: voto insufficiente

```java solution
public class Main {
    public static void main(String[] args) {
        int n = 13;
        String tipo = (n & 1) == 1 ? "dispari" : "pari";
        System.out.println(n + " è " + tipo);
        int minuti = 7;
        String mm = minuti < 10 ? "0" + minuti : "" + minuti;
        System.out.println("Sono le 9:" + mm);
        System.out.println(1 << 10);
        int voto = 5;
        System.out.println("voto " + (voto >= 6 ? "sufficiente" : "insufficiente"));
    }
}
```
:::

:::lessico
- **Bit** (bit): la cifra binaria, 0 o 1, con cui il computer rappresenta ogni dato.
- **Operatore bit a bit** (bitwise operator): un operatore come `&`, `|` o `^` che lavora sui singoli bit dei numeri.
- **Maschera** (bit mask): un numero usato con `&` o `|` per leggere o accendere bit precisi.
- **Operatore ternario** (ternary operator): l'operatore `condizione ? valore1 : valore2`, che sceglie tra due valori.
:::

## Sfida
:::sfida
Leggi un numero di secondi e stampalo come orologio `HH:MM:SS`, con due cifre per ogni parte. Nella riga successiva stampa `pari` o `dispari` usando l'operatore `&`. Se il numero è negativo stampa solo `Tempo non valido`.

Usa `/` e `%=` per ricavare ore, minuti e secondi e l'operatore ternario per lo zero davanti.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int s = in.nextInt();
        // ore, minuti, secondi
    }
}
```

```test
3725
>>>
01:02:05
dispari
```

```test
86398
>>>
23:59:58
pari
```

```test
-4
>>>
Tempo non valido
```

hint: `int ore = s / 3600; s %= 3600; int min = s / 60; s %= 60;` Attenzione: per pari o dispari usa il valore originale, salvalo prima.
hint: Per le due cifre: `(ore < 10 ? "0" : "") + ore`.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int s = in.nextInt();
        if (s < 0) {
            System.out.println("Tempo non valido");
            return;
        }
        int totale = s;
        int ore = s / 3600;
        s %= 3600;
        int min = s / 60;
        s %= 60;
        System.out.println((ore < 10 ? "0" : "") + ore + ":" + (min < 10 ? "0" : "") + min + ":" + (s < 10 ? "0" : "") + s);
        System.out.println((totale & 1) == 1 ? "dispari" : "pari");
    }
}
```
:::

:::recap
- x++ usa il valore e poi incrementa; ++x incrementa e poi usa. Da soli sono uguali.
- += -= *= /= %= calcolano e assegnano.
- && e || si fermano appena il risultato è deciso: il controllo va a sinistra.
- & | ^ << >> lavorano sui bit; n & 1 dice se n è dispari.
- condizione ? a : b sceglie tra due valori.
:::
