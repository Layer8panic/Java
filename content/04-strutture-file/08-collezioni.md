---
id: c4-08
title: Il Collection framework
goal: Scegliere tra List e Set, scorrere con gli iteratori e ordinare con Comparable e Comparator.
minutes: 25
---

## Interfacce e implementazioni
Le strutture che hai costruito a mano esistono già, ottimizzate, nel **Collection framework** di `java.util`. Ci sono liste, code e l'**insieme** (*set*), che non ammette doppioni. È organizzato in **interfacce** (che cosa sa fare una collezione) e **classi** che le implementano (come lo fa):

| Interfaccia | Caratteristiche | Implementazioni |
|---|---|---|
| `List` | ordine di inserimento, duplicati, accesso per indice | `ArrayList`, `LinkedList` |
| `Set` | **niente duplicati** | `HashSet` (nessun ordine), `LinkedHashSet` (ordine di inserimento), `TreeSet` (ordinato) |
| `Queue` / `Deque` | code e pile | `ArrayDeque`, `LinkedList`, `PriorityQueue` |
| `Map` | coppie chiave → valore | `HashMap`, `LinkedHashMap`, `TreeMap` |

Buona abitudine: dichiarare la variabile con il tipo dell'**interfaccia**, così puoi cambiare implementazione cambiando una sola parola.

```java run
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> nomi = new ArrayList<>(List.of("Luca", "Ada", "Bob", "Ada", "Cleo"));
        Set<String> unici = new HashSet<>(nomi);
        Set<String> ordinati = new TreeSet<>(nomi);
        System.out.println("lista:   " + nomi + " (" + nomi.size() + ")");
        System.out.println("set:     " + unici.size() + " nomi diversi");
        System.out.println("treeset: " + ordinati);
        System.out.println("add Bob al set? " + ordinati.add("Bob"));

        Collections.sort(nomi);
        System.out.println("ordinata: " + nomi + ", max: " + Collections.max(nomi));
        System.out.println("Ada compare " + Collections.frequency(nomi, "Ada") + " volte");
    }
}
```

```output
lista:   [Luca, Ada, Bob, Ada, Cleo] (5)
set:     4 nomi diversi
treeset: [Ada, Bob, Cleo, Luca]
add Bob al set? false
ordinata: [Ada, Ada, Bob, Cleo, Luca], max: Luca
Ada compare 2 volte
```

> `List.of(…)` crea una lista **immutabile**: chiamare `add` su di essa lancia `UnsupportedOperationException`. Per questo l'abbiamo copiata in un `new ArrayList<>(…)`.

:::quiz
? Ti serve un elenco di email iscritte, senza ripetizioni e in ordine alfabetico. Quale collezione?
- ArrayList
- HashSet
+ TreeSet
> Set esclude i duplicati; TreeSet in più li tiene ordinati.
:::

## Gli iteratori
Il ciclo for-each funziona con tutte le collezioni perché ognuna fornisce un **iteratore**. Usarlo esplicitamente serve quando vuoi **rimuovere** elementi mentre scorri: farlo con `list.remove` dentro un for-each lancia `ConcurrentModificationException`.

```java run
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> voti = new ArrayList<>(List.of(7, 4, 9, 5, 8, 3));
        Iterator<Integer> it = voti.iterator();
        while (it.hasNext()) {
            int v = it.next();
            if (v < 6) it.remove();          // rimozione sicura
        }
        System.out.println(voti);

        voti.removeIf(v -> v == 9);          // stessa idea, in una riga (Java 8+)
        System.out.println(voti);
    }
}
```

```output
[7, 9, 8]
[7, 8]
```

In `removeIf`, `v -> v == 9` è un'**espressione lambda**: un metodo in miniatura, senza nome. Prima della freccia c'è il parametro, dopo c'è il risultato: «dato `v`, rispondi se vale 9».

:::run
Premi **▶ Prova nell'editor** e cambia la condizione dell'iteratore: deve togliere i voti **pari** al posto di quelli insufficienti.
expect: [7, 9, 5, 3]

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> voti = new ArrayList<>(List.of(7, 4, 9, 5, 8, 3));

        Iterator<Integer> it = voti.iterator();
        while (it.hasNext()) {
            int v = it.next();
            if (v % 2 == 0) it.remove();
        }
        System.out.println(voti);

        voti.removeIf(v -> v == 9);
        System.out.println(voti);
    }
}
```
:::

## Ordinare oggetti: Comparable e Comparator
Per ordinare oggetti tuoi, Java deve sapere come confrontarli. Due strade:

- la classe implementa **`Comparable<T>`** e scrive `compareTo` (negativo se `this` viene prima, 0 se sono uguali, positivo se viene dopo): è il suo **ordinamento naturale**;
- a `sort` si passa un **comparatore** (`Comparator`), un oggetto esterno che stabilisce un altro criterio senza toccare la classe.

```java run
import java.util.*;

class Studente implements Comparable<Studente> {
    final String nome;
    final double media;
    Studente(String nome, double media) { this.nome = nome; this.media = media; }

    @Override
    public int compareTo(Studente altro) {           // ordine naturale: per nome
        return nome.compareTo(altro.nome);
    }

    @Override
    public String toString() { return nome + "(" + media + ")"; }
}

public class Main {
    public static void main(String[] args) {
        List<Studente> classe = new ArrayList<>();
        classe.add(new Studente("Marco", 7.5));
        classe.add(new Studente("Anna", 8.2));
        classe.add(new Studente("Luca", 6.8));

        Collections.sort(classe);
        System.out.println(classe);

        classe.sort(Comparator.comparingDouble((Studente s) -> s.media).reversed());
        System.out.println(classe);
    }
}
```

```output
[Anna(8.2), Luca(6.8), Marco(7.5)]
[Anna(8.2), Marco(7.5), Luca(6.8)]
```

`Comparator.comparingDouble` costruisce il comparatore: la lambda dice quale numero guardare, `reversed()` mette prima i più grandi.

:::run
Premi **▶ Prova nell'editor** e aggiungi in fondo un terzo ordinamento, per media **crescente**, stampando di nuovo la classe.
expect: [Luca(6.8), Marco(7.5), Anna(8.2)]

```java solution
import java.util.*;

class Studente implements Comparable<Studente> {
    final String nome;
    final double media;
    Studente(String nome, double media) { this.nome = nome; this.media = media; }

    @Override
    public int compareTo(Studente altro) {
        return nome.compareTo(altro.nome);
    }

    @Override
    public String toString() { return nome + "(" + media + ")"; }
}

public class Main {
    public static void main(String[] args) {
        List<Studente> classe = new ArrayList<>();
        classe.add(new Studente("Marco", 7.5));
        classe.add(new Studente("Anna", 8.2));
        classe.add(new Studente("Luca", 6.8));
        Collections.sort(classe);
        System.out.println(classe);

        classe.sort(Comparator.comparingDouble((Studente s) -> s.media).reversed());
        System.out.println(classe);

        classe.sort(Comparator.comparingDouble((Studente s) -> s.media));
        System.out.println(classe);
    }
}
```
:::

:::lessico
- **Collection framework** (Collection framework): l'insieme di interfacce e classi di Java per gestire gruppi di oggetti.
- **Insieme** (set): una collezione che non ammette elementi duplicati.
- **Iteratore** (iterator): l'oggetto che permette di scorrere una collezione un elemento alla volta, anche togliendo elementi.
- **Espressione lambda** (lambda expression): un metodo senza nome scritto in forma breve, con i parametri prima della freccia e il risultato dopo.
- **Ordinamento naturale** (natural ordering): l'ordine definito dalla classe stessa implementando Comparable.
- **Comparatore** (comparator): un oggetto che stabilisce un criterio di ordinamento esterno alla classe.
:::

## Sfida
:::sfida
Leggi una frase (una riga) e stampa: il numero di parole, il numero di parole **diverse** (ignorando maiuscole/minuscole), le parole diverse in ordine alfabetico, e le parole diverse ordinate per **lunghezza decrescente** (a parità di lunghezza in ordine alfabetico). Considera parole solo le sequenze di lettere.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String riga = in.nextLine().toLowerCase();
        String[] parole = riga.split("[^a-zàèéìòù]+");
        // attenzione: split può produrre una stringa vuota iniziale
    }
}
```

```test
Il gatto e il cane, il gatto e la volpe.
>>>
Parole: 10
Diverse: 6
[cane, e, gatto, il, la, volpe]
[gatto, volpe, cane, il, la, e]
```

```test
...
>>>
Parole: 0
Diverse: 0
[]
[]
```

hint: Metti in una `List` solo le parole non vuote, poi `new TreeSet<>(lista)` per le diverse in ordine.
hint: `List<String> perLung = new ArrayList<>(set); perLung.sort(Comparator.comparingInt(String::length).reversed().thenComparing(Comparator.naturalOrder()));`

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String riga = in.nextLine().toLowerCase();
        String[] parole = riga.split("[^a-zàèéìòù]+");
        List<String> lista = new ArrayList<>();
        for (String p : parole) {
            if (!p.isEmpty()) lista.add(p);
        }
        Set<String> diverse = new TreeSet<>(lista);
        System.out.println("Parole: " + lista.size());
        System.out.println("Diverse: " + diverse.size());
        System.out.println(diverse);
        List<String> perLung = new ArrayList<>(diverse);
        perLung.sort(Comparator.comparingInt(String::length).reversed()
                .thenComparing(Comparator.naturalOrder()));
        System.out.println(perLung);
    }
}
```
:::

:::recap
- Interfacce: List (ordine, duplicati), Set (niente duplicati), Queue/Deque, Map (chiave → valore).
- Implementazioni: ArrayList, LinkedList, HashSet, TreeSet, ArrayDeque, HashMap, TreeMap.
- Dichiara con l'interfaccia: List<String> l = new ArrayList<>();
- Iterator con it.remove() (o removeIf) per togliere elementi mentre scorri.
- Comparable = ordine naturale (compareTo); Comparator = ordini alternativi.
:::
