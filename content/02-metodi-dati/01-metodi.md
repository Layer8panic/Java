---
id: c2-01
title: I metodi: dare un nome a un compito
goal: Capire a cosa servono i metodi, scriverne uno e chiamarlo più volte.
minutes: 20
---

## Perché servono i metodi
Immagina di dover stampare la stessa cornice in tre punti del programma. Copiare e incollare le stesse righe tre volte funziona, ma se poi vuoi cambiare la cornice devi correggerla in tre posti (e prima o poi ne dimentichi uno).

Un **metodo** è un blocco di istruzioni con un **nome**. Lo scrivi una volta, dentro la classe, e lo **chiami** ogni volta che serve. Scrivere il nome del metodo seguito da `()` è una **chiamata di metodo**. Così eviti di copiare codice: è il **riuso del codice**, e in più dividi un problema grande in pezzi con un nome, la **scomposizione del problema**.

```java run
public class Main {
    static void cornice() {          // definizione del metodo
        System.out.println("+--------+");
    }

    public static void main(String[] args) {
        cornice();                   // chiamata
        System.out.println("| Ciao!  |");
        cornice();                   // seconda chiamata
    }
}
```

```output
+--------+
| Ciao!  |
+--------+
```

- `static` per ora scrivilo sempre: vuol dire che il metodo appartiene alla classe e si può chiamare direttamente da `main` (nel Corso 3 vedrai i metodi senza `static`).
- `void` significa che il metodo **non restituisce** nessun valore: esegue solo delle azioni.
- `cornice` è il nome; le parentesi `()` vuote dicono che non riceve dati.
- Per **chiamarlo** scrivi il nome seguito da `()` e dal punto e virgola.

> Anche `main` è un metodo: è quello che la JVM chiama per primo. In altri linguaggi i metodi si chiamano «funzioni»: in Java ogni funzione sta dentro una classe, e per questo si chiama metodo.

:::quiz
? Quante volte viene stampata la riga `+--------+` nell'esempio?
- 1
+ 2
- 3
> Il metodo è definito una volta ma chiamato due volte: ogni chiamata esegue tutto il suo corpo.
:::

## Dove scrivere i metodi
In Java l'**ordine** dei metodi dentro la classe **non conta**: puoi scrivere `main` per primo e gli altri metodi sotto, oppure il contrario. Il compilatore legge prima tutta la classe. Conta invece che ogni metodo stia **dentro** le graffe della classe e **fuori** dagli altri metodi.

```java run
public class Main {
    public static void main(String[] args) {
        saluta();
        saluta();
    }

    static void saluta() {
        System.out.println("Buongiorno!");
    }
}
```

```output
Buongiorno!
Buongiorno!
```

>! Un metodo scritto **dentro** un altro metodo non è permesso: javac risponde con «illegal start of expression». Di solito succede quando manca la `}` che chiude `main`.

:::run
Prova: premi **▶ Prova nell'editor** sul secondo esempio, poi cambia il nome della chiamata in `Saluta();` (con la S maiuscola) e premi **▶ Esegui**. Leggi l'errore «cannot find symbol», rimetti la s minuscola ed esegui di nuovo finché vedi «Buongiorno!».
expect: Buongiorno!
:::

:::lessico
- **Metodo** (method): un blocco di istruzioni con un nome, che si esegue chiamandolo da altre parti del programma.
- **Chiamata di metodo** (method call): l'istruzione che esegue un metodo scrivendone il nome seguito dalle parentesi.
- **Scomposizione del problema** (decomposition): la divisione di un compito grande in compiti più piccoli, ognuno affidato a un metodo.
- **Riuso del codice** (code reuse): la possibilità di usare più volte lo stesso codice senza riscriverlo.
:::

## Sfida
:::sfida
Scrivi un metodo `static void linea()` che stampa 10 trattini `----------` e va a capo. Usalo in `main` per ottenere esattamente:

```output
----------
Menu
----------
1. Nuova partita
2. Esci
----------
```

```java starter
public class Main {
    // scrivi qui il metodo linea()

    public static void main(String[] args) {
        // usa linea() tre volte
        System.out.println("Menu");
        System.out.println("1. Nuova partita");
        System.out.println("2. Esci");
    }
}
```

```test
----------
Menu
----------
1. Nuova partita
2. Esci
----------
```

hint: Il metodo è `static void linea() { System.out.println("----------"); }` e va scritto dentro la classe, fuori da `main`.
hint: In `main` chiama `linea();` prima di «Menu», dopo «Menu» e alla fine.

```java solution
public class Main {
    static void linea() {
        System.out.println("----------");
    }

    public static void main(String[] args) {
        linea();
        System.out.println("Menu");
        linea();
        System.out.println("1. Nuova partita");
        System.out.println("2. Esci");
        linea();
    }
}
```
:::

:::recap
- Un metodo è un blocco di istruzioni con un nome, riutilizzabile.
- `void` indica che il metodo non restituisce un valore; per ora i metodi sono tutti `static`.
- Si chiama scrivendo `nome();` e può essere chiamato quante volte vuoi.
- I metodi stanno dentro la classe, fuori dagli altri metodi; il loro ordine non conta.
:::
