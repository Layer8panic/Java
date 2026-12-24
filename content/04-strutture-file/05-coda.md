---
id: c4-05
title: La coda
goal: Implementare una coda circolare con un array e usare Queue della libreria.
minutes: 20
---

## FIFO: chi arriva prima esce prima
Una **coda** (*queue*) funziona come la fila alla cassa: si entra in fondo (**enqueue**, in Java `offer` o `add`) e si esce dalla testa (**dequeue**, `poll` o `remove`). **Accodare e servire** sono le sue due operazioni. È una struttura **FIFO**: *First In, First Out*.

Esempi: la coda di stampa, i messaggi da elaborare, i clienti in attesa di un operatore.

:::quiz
? In una coda entrano A, B, C; poi ne esce uno e entra D. Chi esce adesso?
- A
+ B
- D
> FIFO: era già uscito A, ora tocca a B, il più vecchio rimasto.
:::

## La coda circolare
Con un array normale, togliere dalla testa costringerebbe a spostare tutti gli elementi. Nella **coda circolare** invece gli elementi restano fermi e si muovono gli indici, che **ricominciano da 0** quando arrivano in fondo, grazie al resto della divisione `%`. Basta ricordare dove comincia la coda (`testa`) e quanti elementi contiene (`size`):

```text
capacità 5     [ 30 | 40 | __ | __ | 20 ]
                       ↑ fine       ↑ testa      (20 è il primo, poi 30, poi 40)
```

```java run
class CodaCircolare {
    private final int[] dati;
    private int testa = 0, size = 0;

    CodaCircolare(int capacita) { dati = new int[capacita]; }

    boolean offer(int x) {                       // false se piena
        if (size == dati.length) return false;
        dati[(testa + size) % dati.length] = x;
        size++;
        return true;
    }

    int poll() {
        if (size == 0) throw new IllegalStateException("coda vuota");
        int x = dati[testa];
        testa = (testa + 1) % dati.length;
        size--;
        return x;
    }

    boolean isEmpty() { return size == 0; }
}

public class Main {
    public static void main(String[] args) {
        CodaCircolare q = new CodaCircolare(3);
        System.out.println(q.offer(10) + " " + q.offer(20) + " " + q.offer(30) + " " + q.offer(40));
        System.out.println(q.poll() + " " + q.poll());
        q.offer(50);
        q.offer(60);                             // gli indici hanno fatto il giro
        while (!q.isEmpty()) System.out.print(q.poll() + " ");
        System.out.println();
    }
}
```

```output
true true true false
10 20
30 50 60 
```

:::run
Premi **▶ Prova nell'editor** e in fondo a `main` chiama `poll()` ancora una volta, quando la coda è vuota: mettilo in un `try`/`catch` che stampa il messaggio dell'eccezione.
expect: coda vuota

```java solution
class CodaCircolare {
    private final int[] dati;
    private int testa = 0, size = 0;

    CodaCircolare(int capacita) { dati = new int[capacita]; }

    boolean offer(int x) {
        if (size == dati.length) return false;
        dati[(testa + size) % dati.length] = x;
        size++;
        return true;
    }

    int poll() {
        if (size == 0) throw new IllegalStateException("coda vuota");
        int x = dati[testa];
        testa = (testa + 1) % dati.length;
        size--;
        return x;
    }

    boolean isEmpty() { return size == 0; }
}

public class Main {
    public static void main(String[] args) {
        CodaCircolare q = new CodaCircolare(3);
        q.offer(10);
        q.poll();
        try {
            q.poll();
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}
```
:::

## Queue nella libreria
`Queue` è un'interfaccia del Collection framework; `ArrayDeque` e `LinkedList` la implementano:

| Operazione | lancia eccezione | restituisce un valore speciale |
|---|---|---|
| inserisci | `add(x)` | `offer(x)` → false |
| togli la testa | `remove()` | `poll()` → null |
| guarda la testa | `element()` | `peek()` → null |

```java run
import java.util.ArrayDeque;
import java.util.Queue;

public class Main {
    public static void main(String[] args) {
        Queue<String> sportello = new ArrayDeque<>();
        sportello.offer("Ada");
        sportello.offer("Bob");
        sportello.offer("Cleo");
        System.out.println("Prossimo: " + sportello.peek());
        String servito;
        while ((servito = sportello.poll()) != null) {
            System.out.println("Servo " + servito + ", in attesa: " + sportello.size());
        }
        System.out.println(sportello.poll());
    }
}
```

```output
Prossimo: Ada
Servo Ada, in attesa: 2
Servo Bob, in attesa: 1
Servo Cleo, in attesa: 0
null
```

:::run
Premi **▶ Prova nell'editor** e fai arrivare un cliente mentre lo sportello lavora: subito dopo aver servito `Ada`, metti in coda `Dan`. Sarà servito per ultimo.
expect: Servo Dan, in attesa: 0

```java solution
import java.util.ArrayDeque;
import java.util.Queue;

public class Main {
    public static void main(String[] args) {
        Queue<String> sportello = new ArrayDeque<>();
        sportello.offer("Ada");
        sportello.offer("Bob");
        sportello.offer("Cleo");
        System.out.println("Prossimo: " + sportello.peek());

        String servito;
        while ((servito = sportello.poll()) != null) {
            System.out.println("Servo " + servito + ", in attesa: " + sportello.size());
            if (servito.equals("Ada")) {
                sportello.offer("Dan");
            }
        }
        System.out.println(sportello.poll());
    }
}
```
:::

:::lessico
- **Coda** (queue): una struttura dati in cui si inserisce da una parte e si preleva dall'altra.
- **FIFO** (First In, First Out): la regola per cui il primo elemento inserito è il primo a uscire.
- **Accodare e servire** (enqueue and dequeue): le operazioni di inserimento in fondo e di prelievo dalla testa della coda.
- **Coda circolare** (circular buffer): una coda realizzata con un array in cui gli indici ripartono da zero arrivati alla fine.
:::

## Sfida
:::sfida
Simula uno sportello. Ogni riga è un comando, fino a `fine`: `arriva Nome` mette in coda (massimo 3 persone: se è piena stampa `Coda piena, Nome se ne va`), `servi` stampa `Servito: Nome` (oppure `Nessuno in coda`). Alla fine stampa chi è ancora in attesa nell'ordine della coda, oppure `Coda vuota`.

```java starter
import java.util.ArrayDeque;
import java.util.Queue;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Queue<String> coda = new ArrayDeque<>();
        String cmd = in.next();
        while (!cmd.equals("fine")) {
            // gestisci arriva e servi
            cmd = in.next();
        }
        // stampa chi è in attesa
    }
}
```

```test
arriva Ada
arriva Bob
servi
arriva Cleo
arriva Dan
arriva Eva
servi
fine
>>>
Servito: Ada
Coda piena, Eva se ne va
Servito: Bob
In attesa: [Cleo, Dan]
```

```test
servi
fine
>>>
Nessuno in coda
Coda vuota
```

hint: Per `arriva` leggi il nome con un altro `in.next()`; controlla `coda.size() == 3`.
hint: `System.out.println("In attesa: " + coda);` stampa la coda tra parentesi quadre.

```java solution
import java.util.ArrayDeque;
import java.util.Queue;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Queue<String> coda = new ArrayDeque<>();
        String cmd = in.next();
        while (!cmd.equals("fine")) {
            if (cmd.equals("arriva")) {
                String nome = in.next();
                if (coda.size() == 3) {
                    System.out.println("Coda piena, " + nome + " se ne va");
                } else {
                    coda.offer(nome);
                }
            } else if (cmd.equals("servi")) {
                String s = coda.poll();
                System.out.println(s == null ? "Nessuno in coda" : "Servito: " + s);
            }
            cmd = in.next();
        }
        if (coda.isEmpty()) System.out.println("Coda vuota");
        else System.out.println("In attesa: " + coda);
    }
}
```
:::

:::recap
- Coda = FIFO: si inserisce in fondo, si toglie dalla testa.
- La coda circolare su array usa (indice + 1) % capacità per riusare lo spazio.
- Queue<T> con ArrayDeque: offer, poll, peek (restituiscono false/null invece di lanciare).
:::
