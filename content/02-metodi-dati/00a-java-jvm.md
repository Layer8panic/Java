---
id: c2-java
title: Dal codice alla JVM
goal: Capire che cosa succede quando premi Esegui, distinguere gli errori di compilazione da quelli di esecuzione e saperli correggere.
minutes: 20
---

## Ora compila un vero Java
Nel Corso 1 il codice girava dentro un interprete fatto apposta per imparare. Da qui in avanti premi **▶ Esegui** e il programma passa da un vero compilatore Java, lo stesso che useresti sul tuo computer.

Cambiano due cose. Il controllo non avviene più mentre scrivi, ma quando premi Esegui. E se il programma legge dalla tastiera, i dati vanno scritti **prima**, nel riquadro **⌨️ Input del programma** che compare sotto il codice, una riga per valore: il programma riceve tutto insieme.

Gli errori arrivano in inglese, come sul computer. L'app li spiega in italiano ma ti lascia anche il messaggio originale, perché imparare a leggerlo ti servirà sempre.

:::quiz
? Il tuo programma legge due numeri con lo Scanner. Dove li scrivi?
- Nella console, mentre il programma gira
  ! Il programma viene eseguito tutto in una volta: l'input va preparato prima.
+ Nel riquadro «Input del programma», prima di premere Esegui
- Dentro il codice, dopo nextInt()
> Programma e input partono insieme verso il compilatore, poi torna l'output.
:::

## Dal sorgente al bytecode
Il file che scrivi, `Main.java`, si chiama **codice sorgente**. Il compilatore **javac** lo controlla e, se non trova errori, lo traduce in `Main.class`. Dentro non ci sono istruzioni per il processore del tuo computer, ma **bytecode**: un codice intermedio che capisce solo la **JVM** (*Java Virtual Machine*), il programma che poi lo esegue.

```text
Main.java ──javac──▶ Main.class (bytecode) ──java──▶ JVM di Windows, macOS, Linux…
```

È il trucco che rende Java portabile: lo stesso `.class` gira ovunque ci sia una JVM. Per scrivere programmi sul tuo computer installi il **JDK** (*Java Development Kit*), che contiene `javac`, la JVM e le librerie. Chi deve solo usare programmi già pronti ha bisogno della sola JVM.

Sul computer i comandi sono due:

```bash
javac Main.java     # compila: crea Main.class
java Main           # esegue: avvia la JVM sulla classe Main
```

Nei progetti veri si usa un **IDE**, come IntelliJ IDEA, Eclipse o NetBeans: un unico programma con editor, compilatore e strumenti per cercare gli errori. Il pulsante ▶ dell'IDE fa esattamente quei due comandi.

:::quiz
? Perché lo stesso Main.class funziona su Windows e su Linux?
- Perché javac crea una versione diversa per ogni sistema
+ Perché contiene bytecode, che ogni JVM sa eseguire
- Perché Java non viene compilato
> Cambia la JVM da un sistema all'altro, non il programma.
:::

:::lessico
- **Codice sorgente** (source code): il testo del programma scritto dal programmatore, nel file `.java`.
- **Compilatore** (compiler): il programma, `javac`, che controlla il sorgente e lo traduce in bytecode.
- **Bytecode** (bytecode): il codice intermedio dei file `.class`, uguale per tutti i sistemi operativi.
- **JVM** (Java Virtual Machine): il programma che esegue il bytecode sul computer.
- **JDK** (Java Development Kit): il pacchetto per programmare in Java, con compilatore, JVM e librerie.
- **IDE** (Integrated Development Environment): un programma che riunisce editor, compilatore ed esecuzione.
:::

## Due tipi di errore
Gli errori si dividono in due famiglie, e capire a quale appartiene è già metà della soluzione.

Gli **errori di compilazione** li trova javac prima che il programma parta: un punto e virgola dimenticato, una variabile mai dichiarata, un tipo sbagliato. Il messaggio dice il file, la riga e il problema: `Main.java:5: error: ';' expected`.

Gli **errori di esecuzione** compaiono quando il programma sta già girando: una divisione intera per zero, un testo al posto di un numero. Java ferma tutto e stampa un'**eccezione** con la sua **traccia dello stack**, l'elenco dei punti del codice in cui si trovava:

```text
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Main.main(Main.java:6)
```

Si legge dall'alto: prima il tipo di errore, poi la riga del tuo codice (`Main.java:6`).

E poi ci sono gli errori più subdoli, gli **errori di logica**: il programma parte, finisce, ma il risultato è sbagliato. Lì nessuno ti avvisa. Si trovano provando il programma con dati scelti apposta e, quando non si capisce, stampando i valori delle variabili a metà strada. Negli IDE c'è il **debugger**: fermi il programma su una riga (un *breakpoint*) e lo fai avanzare un'istruzione alla volta.

```java run
public class Main {
    public static void main(String[] args) {
        int pezzi = 10;
        int persone = 0;
        System.out.println("Prima della divisione");
        System.out.println(pezzi / persone);
        System.out.println("Questa riga non arriva mai");
    }
}
```

:::run
Premi **▶ Prova nell'editor** e leggi l'errore: è di compilazione o di esecuzione? Poi correggi il programma in modo che, se le persone sono 0, stampi `Nessuno da servire`.
expect: Nessuno da servire

```java solution
public class Main {
    public static void main(String[] args) {
        int pezzi = 10;
        int persone = 0;
        if (persone == 0) {
            System.out.println("Nessuno da servire");
        } else {
            System.out.println(pezzi / persone);
        }
    }
}
```
:::

:::lessico
- **Errore di compilazione** (compile-time error): un errore che il compilatore trova prima dell'esecuzione, come un simbolo mancante.
- **Errore di esecuzione** (runtime error): un errore che si verifica mentre il programma gira e lo interrompe con un'eccezione.
- **Traccia dello stack** (stack trace): l'elenco dei metodi e delle righe in cui si trovava il programma quando è avvenuto l'errore.
- **Errore di logica** (logic error): un errore che non blocca il programma ma gli fa dare risultati sbagliati.
- **Debugger** (debugger): lo strumento che ferma il programma su una riga e lo fa avanzare passo passo.
:::

## Sfida
:::sfida
Il programma calcola la media dei numeri letti fino a 0, ma contiene **tre bug**: un ciclo che non si ferma, una divisione intera e una divisione per zero quando non ci sono numeri. Correggilo finché supera tutti i test.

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

hint: Nel ciclo manca la lettura del numero successivo: senza, x non cambia mai e il ciclo non finisce.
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
- javac traduce Main.java in Main.class (bytecode); la JVM lo esegue su qualunque sistema.
- Per programmare serve il JDK; negli IDE il pulsante ▶ compila ed esegue.
- Errori di compilazione: li trova javac, con file e riga. Errori di esecuzione: eccezione con traccia dello stack. Errori di logica: si trovano provando.
:::
