---
id: c4-09
title: Le mappe
goal: Associare chiavi e valori con HashMap e TreeMap, contare occorrenze e scorrere una mappa.
minutes: 20
---

## Chiave → valore
Una **mappa** associa a ogni **chiave** (unica) un **valore**: ogni elemento è una **coppia chiave-valore**, come una rubrica associa il nome al numero. Le operazioni sono velocissime anche con milioni di elementi.

```java run
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, String> capitali = new HashMap<>();
        capitali.put("Italia", "Roma");
        capitali.put("Francia", "Parigi");
        capitali.put("Spagna", "Madrid");
        capitali.put("Italia", "Roma Capitale");   // stessa chiave: sostituisce il valore

        System.out.println(capitali.get("Francia"));
        System.out.println(capitali.get("Germania"));               // chiave assente: null
        System.out.println(capitali.getOrDefault("Germania", "?"));
        System.out.println(capitali.containsKey("Spagna") + " " + capitali.size());
        capitali.remove("Spagna");

        Map<String, String> ordinata = new TreeMap<>(capitali);     // chiavi in ordine
        for (Map.Entry<String, String> e : ordinata.entrySet()) {
            System.out.println(e.getKey() + " → " + e.getValue());
        }
    }
}
```

```output
Parigi
null
?
true 3
Francia → Parigi
Italia → Roma Capitale
```

| Metodo | Che cosa fa |
|---|---|
| `put(k, v)` | associa v a k (sostituisce se k c'era) |
| `get(k)` | il valore, oppure `null` |
| `getOrDefault(k, d)` | il valore, oppure d |
| `containsKey(k)` | true se k è presente |
| `remove(k)` | toglie la coppia |
| `keySet()`, `values()`, `entrySet()` | le chiavi, i valori, le coppie |
| `merge(k, v, f)` | se k manca mette v, altrimenti combina con f |

>! `HashMap` non garantisce nessun ordine quando la scorri. Se ti serve l'ordine delle chiavi usa `TreeMap`, se ti serve l'ordine di inserimento `LinkedHashMap`.

:::quiz
? Che cosa restituisce `get` per una chiave che non c'è?
- 0
+ null
- lancia NoSuchElementException
> Per questo con i valori Integer si usa getOrDefault(k, 0): fare int x = map.get(k) con k assente lancia NullPointerException.
:::

## Contare con una mappa
L'uso più frequente: contare quante volte compare ogni cosa.

```java run
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String testo = "abracadabra";
        Map<Character, Integer> conta = new TreeMap<>();
        for (char c : testo.toCharArray()) {
            conta.merge(c, 1, Integer::sum);     // come: put(c, getOrDefault(c, 0) + 1)
        }
        System.out.println(conta);
    }
}
```

```output
{a=5, b=2, c=1, d=1, r=2}
```

Anche il valore può essere una collezione: `Map<String, List<String>>` raggruppa (per esempio classe → elenco studenti).

:::run
Premi **▶ Prova nell'editor** e conta le **parole** al posto delle lettere. Il testo è `"il gatto e il cane e il topo"`: dividilo con `split(" ")` e usa una `Map<String, Integer>`.
expect: {cane=1, e=2, gatto=1, il=3, topo=1}

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String testo = "il gatto e il cane e il topo";
        Map<String, Integer> conta = new TreeMap<>();
        for (String parola : testo.split(" ")) {
            conta.merge(parola, 1, Integer::sum);
        }
        System.out.println(conta);
    }
}
```
:::

## Come funziona una tabella hash
Perché `get` è così veloce anche con milioni di chiavi? `HashMap` è una **tabella hash**: un array di «cassetti» (*bucket*). Per sapere in quale cassetto mettere una chiave, Java calcola il suo **codice hash** con `hashCode()`, una **funzione hash**, e lo riduce alla dimensione dell'array. Per cercare la chiave si rifà lo stesso calcolo e si guarda subito nel cassetto giusto, senza scorrere tutto: in media O(1).

```text
 chiave "Ada"  → hashCode → 2  ┐      0: [ ]
 chiave "Bob"  → hashCode → 5  │      1: [ ]
 chiave "Cleo" → hashCode → 2  ┘      2: [ Ada → 333…  ,  Cleo → 347… ]   ← collisione: due chiavi nello stesso cassetto
                                      …
                                      5: [ Bob → 320… ]
```

Quando due chiavi finiscono nello stesso cassetto c'è una **collisione**: il cassetto tiene una piccola lista e si confronta con `equals`. Per questo le chiavi devono avere `equals` e `hashCode` coerenti (lezione sulla classe Object).

:::quiz
? Le chiavi `"Ada"` e `"Cleo"` finiscono nello stesso cassetto. Che cosa fa la mappa?
- Sostituisce la prima con la seconda
  ! Succede solo se le due chiavi sono uguali secondo `equals`.
+ Le tiene tutte e due e le distingue con `equals`
- Lancia un'eccezione
> Una collisione rallenta un po' la ricerca, ma non fa perdere niente.
:::

## Hashtable, la versione storica

Nel codice vecchio, insieme a `Vector`, trovi **`Hashtable`**: stessi metodi di `HashMap` (`put`, `get`, `containsKey`, `remove`), ma è sincronizzata, quindi più lenta, e non accetta `null` né come chiave né come valore.

```java run
import java.util.Hashtable;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Hashtable<String, String> rubrica = new Hashtable<>();
        rubrica.put("Ada", "333 1111111");
        rubrica.put("Bob", "347 2222222");
        rubrica.put("Ada", "333 9999999");            // la chiave esiste: il numero viene sostituito
        System.out.println(rubrica.get("Ada") + " " + rubrica.containsKey("Cleo") + " " + rubrica.size());
        try {
            rubrica.put("Cleo", null);
        } catch (NullPointerException e) {
            System.out.println("Hashtable non accetta null");
        }
        Map<String, String> ordinata = new TreeMap<>(rubrica);
        System.out.println(ordinata);
    }
}
```

```output
333 9999999 false 2
Hashtable non accetta null
{Ada=333 9999999, Bob=347 2222222}
```

:::run
Premi **▶ Prova nell'editor** e ammoderna il programma: al posto di `Hashtable` usa `HashMap`. Prima di eseguire prova a prevedere quale riga cambia, visto che `HashMap` accetta i valori `null`.
expect: {Ada=333 9999999, Bob=347 2222222, Cleo=null}

```java solution
import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Map<String, String> rubrica = new HashMap<>();
        rubrica.put("Ada", "333 1111111");
        rubrica.put("Bob", "347 2222222");
        rubrica.put("Ada", "333 9999999");
        System.out.println(rubrica.get("Ada") + " " + rubrica.containsKey("Cleo") + " " + rubrica.size());
        rubrica.put("Cleo", null);             // con HashMap è permesso
        Map<String, String> ordinata = new TreeMap<>(rubrica);
        System.out.println(ordinata);
    }
}
```
:::

:::lessico
- **Tabella hash** (hash table): una struttura che usa il codice hash della chiave per trovare subito il posto dove è memorizzato il valore.
- **Funzione hash** (hash function): il calcolo che trasforma una chiave in un numero, come `hashCode()`.
- **Collisione** (collision): il caso in cui due chiavi diverse finiscono nello stesso cassetto della tabella.
- **Coppia chiave-valore** (key-value pair): l'elemento di una mappa, formato da una chiave unica e dal valore associato.
:::

## Sfida
:::sfida
Registro dei voti: ogni riga è `Nome voto`, fino a `fine`. Raggruppa i voti per studente in una `Map<String, List<Integer>>` e stampa, in ordine alfabetico, `Nome: [voti] media X.XX`. Se un voto non è un numero tra 1 e 10 stampa subito `Riga ignorata: …` con la riga intera. Infine stampa il nome dello studente con la media più alta.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, List<Integer>> registro = new TreeMap<>();
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            // leggi nome e voto, controlla e aggiungi
            riga = in.nextLine();
        }
        // stampa il riepilogo
    }
}
```

```test
Bea 8
Ada 7
Bea 6
Ada 9
Carlo dieci
Ada 10
Carlo 5
Dario 12
fine
>>>
Riga ignorata: Carlo dieci
Riga ignorata: Dario 12
Ada: [7, 9, 10] media 8.67
Bea: [8, 6] media 7.00
Carlo: [5] media 5.00
Migliore: Ada
```

```test
fine
>>>
Nessun voto
```

hint: `registro.computeIfAbsent(nome, k -> new ArrayList<>()).add(voto);` crea la lista la prima volta.
hint: Per il formato usa `System.out.printf("%s: %s media %.2f%n", nome, lista, media);`. Se la mappa è vuota stampa `Nessun voto`.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, List<Integer>> registro = new TreeMap<>();
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            String[] p = riga.trim().split("\\s+");
            try {
                int voto = Integer.parseInt(p[1]);
                if (voto < 1 || voto > 10) throw new NumberFormatException();
                registro.computeIfAbsent(p[0], k -> new ArrayList<>()).add(voto);
            } catch (NumberFormatException | ArrayIndexOutOfBoundsException e) {
                System.out.println("Riga ignorata: " + riga);
            }
            riga = in.nextLine();
        }
        if (registro.isEmpty()) {
            System.out.println("Nessun voto");
            return;
        }
        String migliore = null;
        double best = -1;
        for (Map.Entry<String, List<Integer>> e : registro.entrySet()) {
            double somma = 0;
            for (int v : e.getValue()) somma += v;
            double media = somma / e.getValue().size();
            System.out.printf("%s: %s media %.2f%n", e.getKey(), e.getValue(), media);
            if (media > best) {
                best = media;
                migliore = e.getKey();
            }
        }
        System.out.println("Migliore: " + migliore);
    }
}
```
:::

:::recap
- Map<K, V>: put, get (null se manca), getOrDefault, containsKey, remove.
- HashMap è la più veloce ma senza ordine; TreeMap ordina le chiavi; LinkedHashMap mantiene l'inserimento.
- Si scorre con for (Map.Entry<K, V> e : map.entrySet()).
- Contare: merge(k, 1, Integer::sum). Raggruppare: computeIfAbsent(k, x -> new ArrayList<>()).add(v).
:::
