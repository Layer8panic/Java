---
id: c2-07
title: ArrayList, l'elenco che cresce
goal: Usare ArrayList per gestire elenchi di lunghezza variabile.
minutes: 20
---

## Il limite degli array
Un array ha una lunghezza **fissa**, decisa quando lo crei. Ma spesso non sai in anticipo quanti dati arriveranno: una lista della spesa, i messaggi di una chat. Per questo Java ha **`ArrayList`**, un elenco che **cresce e si accorcia** da solo: una **lista dinamica**. Si scrive `ArrayList<String>`: il tipo tra `< >` dice che cosa contiene, ed è per questo che ArrayList si chiama **tipo generico**. Il numero di elementi, la **dimensione**, si legge con `size()`.

```java run
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<String> spesa = new ArrayList<>();
        spesa.add("pane");
        spesa.add("latte");
        spesa.add("uova");
        System.out.println(spesa);
        System.out.println("Elementi: " + spesa.size());
        System.out.println("Il primo: " + spesa.get(0));
        spesa.remove("latte");
        spesa.set(0, "pane integrale");
        System.out.println(spesa);
    }
}
```

```output
[pane, latte, uova]
Elementi: 3
Il primo: pane
[pane integrale, uova]
```

| Operazione | Significato |
|---|---|
| `add(x)` | aggiunge in fondo |
| `get(i)` | legge l'elemento in posizione i |
| `set(i, x)` | sostituisce l'elemento in posizione i |
| `remove(i)` o `remove(x)` | toglie per posizione o per valore |
| `size()` | numero di elementi |
| `contains(x)` | true se x c'è |

- tra `< >` si scrive il **tipo degli elementi**; a destra basta `<>` (si chiama *diamond*);
- serve `import java.util.ArrayList;`;
- `println` di un ArrayList stampa tutti gli elementi tra quadre.

:::quiz
? Come si ottiene il numero di elementi di un ArrayList chiamato lista?
- `lista.length`
  ! length è per gli array (e length() per le String).
+ `lista.size()`
- `lista.count()`
> Tre modi diversi per tre cose diverse: array.length, stringa.length(), lista.size().
:::

## Numeri in un ArrayList: le classi wrapper
Tra `< >` non si può scrivere un tipo primitivo come `int`: servono le classi «involucro», le **classi wrapper**: `Integer`, `Double`, `Character`, `Boolean`. Java converte da solo tra `int` e `Integer` (è l'**autoboxing**), quindi in pratica le usi quasi come numeri normali:

```java run
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> numeri = new ArrayList<>();
        for (int i = 1; i <= 5; i++) {
            numeri.add(i * i);
        }
        int somma = 0;
        for (int x : numeri) {
            somma += x;
        }
        System.out.println(numeri + " somma " + somma);
        numeri.remove(Integer.valueOf(9));   // toglie il valore 9
        numeri.remove(0);                    // toglie la posizione 0
        System.out.println(numeri);
    }
}
```

```output
[1, 4, 9, 16, 25] somma 55
[4, 16, 25]
```

>! Con `ArrayList<Integer>`, `remove(0)` toglie la **posizione** 0, non il valore 0. Per togliere un valore si scrive `remove(Integer.valueOf(9))`.

:::run
Premi **▶ Prova nell'editor** e fai in modo che alla fine resti `[1, 4, 16]`: al posto di `numeri.remove(0);` togli il **valore** 25. Prima di eseguire, prova a prevedere che cosa succederebbe con `numeri.remove(25)`.
expect: [1, 4, 16]

```java solution
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> numeri = new ArrayList<>();
        for (int i = 1; i <= 5; i++) {
            numeri.add(i * i);
        }
        int somma = 0;
        for (int x : numeri) {
            somma += x;
        }
        System.out.println(numeri + " somma " + somma);
        numeri.remove(Integer.valueOf(9));    // toglie il valore 9
        numeri.remove(Integer.valueOf(25));   // toglie il valore 25 (remove(25) cercherebbe la posizione 25!)
        System.out.println(numeri);
    }
}
```
:::

## Array o ArrayList?
- **array** quando la lunghezza è nota e fissa (i 12 mesi, una scacchiera 8×8) o per i tipi primitivi in programmi che devono essere velocissimi;
- **ArrayList** in quasi tutti gli altri casi: è il contenitore più usato in Java.

> `ArrayList` fa parte delle **Collezioni** di Java, insieme a `HashMap`, `HashSet` e altre: le studierai a fondo nel Corso 4. Più avanti scriverai spesso `List<String> nomi = new ArrayList<>();`, usando il tipo più generale `List` a sinistra.

:::quiz
? Devi salvare i messaggi di una chat, man mano che arrivano. Che cosa usi?
- Un array da 100 posti
  ! Al messaggio 101 il programma si ferma, e con pochi messaggi sprechi spazio.
+ Un ArrayList
- Una variabile per messaggio
> Non sai quanti messaggi arriveranno: serve un elenco che cresce.
:::

:::lessico
- **Lista dinamica** (dynamic list): una sequenza di elementi che cresce e si riduce durante l'esecuzione, come ArrayList.
- **Classe wrapper** (wrapper class): la classe che rappresenta come oggetto un tipo primitivo, come Integer per int.
- **Autoboxing** (autoboxing): la conversione automatica di un valore primitivo nel corrispondente oggetto wrapper e viceversa.
- **Tipo generico** (generic type): un tipo che si completa indicando tra parentesi angolari il tipo degli elementi, come ArrayList<String>.
- **Dimensione** (size): il numero di elementi presenti in una lista, letto con il metodo size().
:::

## Sfida
:::sfida
Il programma legge parole finché arriva la parola `fine`. Le parole **ripetute** vanno ignorate. Alla fine stampa l'elenco e quante parole diverse ci sono.

```java starter
import java.util.ArrayList;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<String> parole = new ArrayList<>();
        String p = in.next();
        while (!p.equals("fine")) {
            // aggiungi p solo se non c'è già
            p = in.next();
        }
        // stampa l'elenco e il numero di parole
    }
}
```

```test
mela
pera
mela
kiwi
pera
fine
>>>
[mela, pera, kiwi]
Parole diverse: 3
```

```test
fine
>>>
[]
Parole diverse: 0
```

hint: `if (!parole.contains(p)) { parole.add(p); }`
hint: `System.out.println(parole);` stampa già l'elenco tra quadre.

```java solution
import java.util.ArrayList;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<String> parole = new ArrayList<>();
        String p = in.next();
        while (!p.equals("fine")) {
            if (!parole.contains(p)) {
                parole.add(p);
            }
            p = in.next();
        }
        System.out.println(parole);
        System.out.println("Parole diverse: " + parole.size());
    }
}
```
:::

:::recap
- `ArrayList<Tipo>` è un elenco che cresce: add, get, set, remove, size, contains.
- Tra `< >` servono le classi wrapper: Integer, Double, Character, Boolean.
- Java converte da solo tra int e Integer (autoboxing).
- Con un ArrayList di Integer, remove(i) toglie la posizione; per un valore usa remove(Integer.valueOf(x)).
:::
