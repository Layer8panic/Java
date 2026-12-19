---
id: c2-13
title: Compilare sul tuo computer e fare debug
goal: Installare il JDK, compilare ed eseguire da terminale, leggere uno stack trace.
minutes: 20
---

## Java sul tuo computer
Finora il codice è stato compilato online. Per programmare sul tuo computer serve il **JDK** (*Java Development Kit*): è gratuito, per esempio nella distribuzione **Eclipse Temurin** (adoptium.net) o **Oracle OpenJDK**. Scegli una versione **LTS** (a supporto lungo): 21 o 25.

Poi apri il terminale (Prompt dei comandi su Windows) nella cartella del file `Main.java`:

```text
javac Main.java        ← compila: crea Main.class (il bytecode)
java Main              ← esegue la classe Main (senza .class)
```

Da Java 11 per i programmi di un solo file c'è una scorciatoia che compila ed esegue in un colpo:

```text
java Main.java
```

> Il nome del file deve essere identico al nome della classe `public`, maiuscole comprese: `public class Main` sta in `Main.java`.

Per i progetti veri si usa un **IDE** (ambiente di sviluppo) come IntelliJ IDEA, Eclipse, NetBeans o Visual Studio Code con le estensioni Java: compilano mentre scrivi, completano il codice e hanno un debugger.

:::quiz
? Quale comando esegue un programma già compilato in Main.class?
- `javac Main`
- `java Main.class`
  ! Si indica il nome della classe, senza estensione.
+ `java Main`
> javac compila, java esegue: con il nome della classe.
:::

## JShell: provare al volo
Il JDK contiene **JShell**, una console dove scrivi istruzioni Java e vedi subito il risultato, senza classe e senza `main`. È perfetta per esperimenti veloci:

```text
$ jshell
jshell> 7 / 2
$1 ==> 3
jshell> "Java".repeat(3)
$2 ==> "JavaJavaJava"
jshell> /exit
```

## Leggere uno stack trace
Quando un programma si ferma per un'eccezione, Java stampa uno **stack trace**: il tipo di errore e la pila delle chiamate, dalla più recente alla più vecchia.

```java run
public class Main {
    static int media(int[] v) {
        int s = 0;
        for (int x : v) {
            s += x;
        }
        return s / v.length;
    }

    public static void main(String[] args) {
        System.out.println(media(new int[]{6, 8}));
        System.out.println(media(new int[]{}));
    }
}
```

```output
7
```

Il secondo array è vuoto: `s / v.length` diventa `0 / 0` tra interi. Il programma stampa 7 e poi si ferma con:

```text
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Main.media(Main.java:7)
	at Main.main(Main.java:12)
```

Si legge così: **che cosa** (`ArithmeticException: / by zero`), **dove** è successo (riga 7, nel metodo `media`) e **chi** l'aveva chiamato (riga 12, in `main`). Si parte sempre dalla prima riga «at» che riguarda il **tuo** codice.

:::run
Premi **▶ Prova nell'editor** sull'esempio, esegui e leggi il riquadro rosso con la riga dell'eccezione. Poi correggi il metodo: se l'array è vuoto deve restituire 0 (`if (v.length == 0) return 0;`) ed esegui di nuovo.
expect: 0

```java solution
public class Main {
    static int media(int[] v) {
        if (v.length == 0) {
            return 0;
        }
        int s = 0;
        for (int x : v) {
            s += x;
        }
        return s / v.length;
    }

    public static void main(String[] args) {
        System.out.println(media(new int[]{6, 8}));
        System.out.println(media(new int[]{}));
    }
}
```
:::

## Tecniche di debug
- **Leggi il primo errore** e la riga indicata, come nel Corso 1.
- **Stampe di controllo**: aggiungi `System.out.println("x = " + x);` nei punti sospetti per vedere i valori (poi toglile).
- **Riduci il problema**: commenta pezzi di codice finché trovi la riga colpevole.
- **Il debugger dell'IDE**: metti un *breakpoint* su una riga, esegui in modalità debug e avanza un passo alla volta guardando le variabili. È il «👣 Passo passo» del Corso 1, nella versione professionale.
- **Spiega il codice a voce** (anche a una paperella di gomma, il famoso *rubber duck debugging*): spesso l'errore salta fuori mentre lo racconti.

:::quiz
? Nello stack trace, quale riga «at» guardi per prima?
+ La prima che riguarda il tuo codice
- Sempre l'ultima
- Quella con il numero di riga più grande
> La prima riga è il punto in cui l'errore è avvenuto; le successive dicono chi l'ha chiamato.
:::

:::lessico
- **Compilatore** (compiler): il programma, javac, che traduce il codice sorgente in bytecode.
- **Debug** (debugging): l'attività di ricerca e correzione degli errori di un programma.
- **Punto di interruzione** (breakpoint): la riga in cui il debugger ferma il programma per esaminarne lo stato.
- **Traccia dello stack** (stack trace): l'elenco dei metodi in esecuzione al momento di un'eccezione, con le righe del codice.
- **Esecuzione passo passo** (step-by-step execution): l'avanzamento del programma un'istruzione alla volta per osservarne il comportamento.
- **Shell interattiva** (REPL, JShell): lo strumento che esegue subito ogni istruzione scritta, utile per provare al volo.
:::

## Sfida
:::sfida
Il programma calcola la media dei numeri letti fino a 0, ma contiene **tre bug**: un ciclo che non si ferma bene, una divisione intera e una divisione per zero quando non ci sono numeri. Correggilo finché supera tutti i test.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int somma = 0, quanti = 0;
        int x = in.nextInt();
        while (x != 0) {
            somma += x;
            quanti++;
        }
        double media = somma / quanti;
        System.out.println("Media: " + media);
    }
}
```

```test
4
5
0
>>>
Media: 4.5
```

```test
7
0
>>>
Media: 7.0
```

```test
0
>>>
Nessun numero
```

hint: Nel ciclo manca la lettura del numero successivo: senza, x non cambia mai.
hint: Usa `(double) somma / quanti` e controlla prima `if (quanti == 0)`.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int somma = 0, quanti = 0;
        int x = in.nextInt();
        while (x != 0) {
            somma += x;
            quanti++;
            x = in.nextInt();
        }
        if (quanti == 0) {
            System.out.println("Nessun numero");
        } else {
            double media = (double) somma / quanti;
            System.out.println("Media: " + media);
        }
    }
}
```
:::

:::recap
- Con il JDK: `javac Main.java` compila, `java Main` esegue (o `java Main.java` per un file solo).
- JShell serve per provare istruzioni al volo.
- Uno stack trace dice che cosa è successo, dove e chi aveva chiamato quel metodo.
- Debug: leggi il primo errore, stampe di controllo, riduci il problema, usa il debugger.
:::
