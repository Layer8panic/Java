---
id: c2-parole
title: Identificatori, parole chiave e commenti
goal: Conoscere le regole complete per i nomi, l'elenco delle parole riservate di Java e i tre tipi di commento.
minutes: 15
---

## Gli identificatori
Un **identificatore** è un nome scelto da te: il nome di una variabile, di un metodo, di una classe. Le regole di Java sono precise:

- può contenere **lettere**, **cifre**, il trattino basso `_` e il dollaro `$`;
- **non può iniziare con una cifra**: `voto1` sì, `1voto` no;
- **maiuscole e minuscole sono diverse**: `totale`, `Totale` e `TOTALE` sono tre nomi distinti;
- **non può essere una parola chiave** del linguaggio (`class`, `int`, `for`…);
- non ha limiti di lunghezza; le lettere accentate sono permesse, ma si evitano.

Oltre alle regole ci sono le **convenzioni**, che tutti i programmatori Java seguono:

| Che cosa | Convenzione | Esempi |
|---|---|---|
| variabili e metodi | camelCase con l'iniziale minuscola | `prezzoTotale`, `calcolaMedia()` |
| classi e interfacce | PascalCase, iniziale maiuscola | `ContoCorrente`, `Scanner` |
| costanti (`final static`) | tutto maiuscolo con `_` | `MAX_STUDENTI`, `PI` |
| package | tutto minuscolo | `java.util`, `it.scuola.registro` |

```java run
public class Main {
    static final int MAX_POSTI = 30;

    public static void main(String[] args) {
        int $cassa = 100;           // valido, ma il $ si usa solo nel codice generato
        int _contatore = 1;         // valido, poco usato
        int numeroStudenti = 25;    // valido e convenzionale
        int NumeroStudenti = 27;    // valido: è un'altra variabile!
        System.out.println($cassa + " " + _contatore);
        System.out.println(numeroStudenti + " " + NumeroStudenti + " su " + MAX_POSTI);
    }
}
```

```output
100 1
25 27 su 30
```

:::quiz
? Quale identificatore NON è valido?
- `_tmp`
- `prezzo$`
+ `3volte`
- `città`
> Un identificatore non può iniziare con una cifra. Gli altri sono validi (anche se `prezzo$` e `città` non sono convenzionali).
:::

:::lessico
- **Identificatore** (identifier): il nome dato dal programmatore a variabili, metodi, classi e package.
- **Case sensitive** (case-sensitive): detto di un linguaggio che distingue le maiuscole dalle minuscole, come Java.
- **PascalCase** (PascalCase): la convenzione per i nomi delle classi, con la maiuscola all'inizio di ogni parola: `ContoCorrente`.
:::

## Le parole chiave
Le **parole chiave** (o parole riservate) hanno un significato fisso per il compilatore e non si possono usare come nomi. Sono tutte minuscole:

| Gruppo | Parole chiave |
|---|---|
| tipi primitivi | `boolean` `byte` `char` `short` `int` `long` `float` `double` `void` |
| controllo del flusso | `if` `else` `switch` `case` `default` `for` `while` `do` `break` `continue` `return` |
| classi e oggetti | `class` `interface` `enum` `extends` `implements` `new` `this` `super` `instanceof` `package` `import` |
| modificatori | `public` `private` `protected` `static` `final` `abstract` `native` `synchronized` `transient` `volatile` `strictfp` |
| eccezioni | `try` `catch` `finally` `throw` `throws` `assert` |
| riservate ma non usate | `goto` `const` |

Ci sono poi i **letterali** `true`, `false` e `null`, che non sono parole chiave ma non si possono comunque usare come nomi, e alcune **parole chiave contestuali** delle versioni recenti (`var`, `record`, `yield`, `sealed`, `permits`): hanno un significato speciale solo in certi punti del codice.

> Se provi a chiamare una variabile `int class = 5;` il compilatore risponde con un errore come *&lt;identifier&gt; expected*: si aspettava un nome e ha trovato una parola riservata.

:::quiz
? Quale di queste è una parola chiave di Java?
- `String`
- `main`
+ `static`
- `System`
> `String` e `System` sono nomi di classi, `main` è il nome di un metodo: sono identificatori, anche se speciali.
:::

:::lessico
- **Parola chiave** (keyword, reserved word): una parola con un significato fisso per il compilatore, che non si può usare come nome.
- **Modificatore** (modifier): una parola chiave che cambia le caratteristiche di una dichiarazione, come `public`, `static`, `final`.
- **Parola chiave contestuale** (contextual keyword): una parola che ha un significato speciale solo in certi punti, come `var` o `record`.
:::

## I commenti
Java ha tre tipi di commento:

```java
// commento su una riga: tutto ciò che segue // fino alla fine della riga

/* commento su più righe:
   utile per spiegare un pezzo di codice
   o per disattivarlo temporaneamente */

/**
 * Commento di documentazione (javadoc): sta prima di una classe o di un metodo.
 * @param base la base del rettangolo
 * @return l'area
 */
static double area(double base, double altezza) { return base * altezza; }
```

Un buon commento spiega il **perché**, non ripete il **che cosa**: `i++; // aumenta i` non aiuta nessuno, `i++; // salto la riga di intestazione del file` sì.

> I commenti `/* */` non si possono annidare: il primo `*/` chiude il commento, anche se dentro ne avevi aperto un altro.

:::run
Premi **▶ Prova nell'editor** sul primo esempio e aggiungi un commento `/* … */` su due righe sopra `MAX_POSTI` che spiega a che cosa serve la costante. Il programma deve stampare le stesse righe di prima.
expect: 25 27 su 30

```java solution
public class Main {
    /* Numero massimo di posti in aula:
       serve per controllare le iscrizioni */
    static final int MAX_POSTI = 30;

    public static void main(String[] args) {
        int $cassa = 100;
        int _contatore = 1;
        int numeroStudenti = 25;
        int NumeroStudenti = 27;
        System.out.println($cassa + " " + _contatore);
        System.out.println(numeroStudenti + " " + NumeroStudenti + " su " + MAX_POSTI);
    }
}
```
:::

:::lessico
- **Commento di riga** (line comment): il commento che inizia con `//` e termina alla fine della riga.
- **Commento a blocco** (block comment): il commento racchiuso tra `/*` e `*/`, anche su più righe.
- **Commentare il codice** (comment out): disattivare istruzioni trasformandole in commento, senza cancellarle.
:::

## Sfida
:::sfida
Scrivi un **controllore di identificatori**. Per ogni parola letta (fino a `FINE`) stampa una riga:

- `nome: parola chiave` se è una parola chiave o uno tra `true`, `false`, `null`;
- `nome: non valido (inizia con una cifra)` se il primo carattere è una cifra;
- `nome: non valido (carattere X)` al primo carattere non permesso (né lettera, né cifra, né `_`, né `$`);
- `nome: valido` altrimenti.

Usa l'array `PAROLE` già pronto e i metodi `Character.isLetter`, `Character.isDigit`.

```java starter
import java.util.Scanner;

public class Main {
    static final String[] PAROLE = { "abstract", "assert", "boolean", "break", "byte", "case", "catch", "char",
        "class", "const", "continue", "default", "do", "double", "else", "enum", "extends", "final", "finally",
        "float", "for", "goto", "if", "implements", "import", "instanceof", "int", "interface", "long", "native",
        "new", "package", "private", "protected", "public", "return", "short", "static", "strictfp", "super",
        "switch", "synchronized", "this", "throw", "throws", "transient", "try", "void", "volatile", "while",
        "true", "false", "null" };

    static String controlla(String nome) {
        return "valido";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String w = in.next();
        while (!w.equals("FINE")) {
            System.out.println(w + ": " + controlla(w));
            w = in.next();
        }
    }
}
```

```test
voto1 1voto class prezzo-netto _tmp null città totale$
FINE
>>>
voto1: valido
1voto: non valido (inizia con una cifra)
class: parola chiave
prezzo-netto: non valido (carattere -)
_tmp: valido
null: parola chiave
città: valido
totale$: valido
```

```test
Main x.y
FINE
>>>
Main: valido
x.y: non valido (carattere .)
```

hint: Prima scorri l'array `PAROLE` con un for-each e confronta con `equals`.
hint: Poi `if (Character.isDigit(nome.charAt(0)))`, infine un ciclo sui caratteri: ok se `Character.isLetter(c) || Character.isDigit(c) || c == '_' || c == '$'`.

```java solution
import java.util.Scanner;

public class Main {
    static final String[] PAROLE = { "abstract", "assert", "boolean", "break", "byte", "case", "catch", "char",
        "class", "const", "continue", "default", "do", "double", "else", "enum", "extends", "final", "finally",
        "float", "for", "goto", "if", "implements", "import", "instanceof", "int", "interface", "long", "native",
        "new", "package", "private", "protected", "public", "return", "short", "static", "strictfp", "super",
        "switch", "synchronized", "this", "throw", "throws", "transient", "try", "void", "volatile", "while",
        "true", "false", "null" };

    static String controlla(String nome) {
        for (String p : PAROLE) {
            if (p.equals(nome)) {
                return "parola chiave";
            }
        }
        if (Character.isDigit(nome.charAt(0))) {
            return "non valido (inizia con una cifra)";
        }
        for (char c : nome.toCharArray()) {
            if (!(Character.isLetter(c) || Character.isDigit(c) || c == '_' || c == '$')) {
                return "non valido (carattere " + c + ")";
            }
        }
        return "valido";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String w = in.next();
        while (!w.equals("FINE")) {
            System.out.println(w + ": " + controlla(w));
            w = in.next();
        }
    }
}
```
:::

:::recap
- Identificatori: lettere, cifre, `_` e `$`; non iniziano con una cifra; maiuscole ≠ minuscole; niente parole chiave.
- Convenzioni: camelCase per variabili e metodi, PascalCase per le classi, MAIUSCOLO per le costanti.
- Le parole chiave (circa 50, tutte minuscole) più `true`, `false`, `null` non sono usabili come nomi.
- Commenti: `//` di riga, `/* */` a blocco, `/** */` di documentazione per javadoc.
:::
