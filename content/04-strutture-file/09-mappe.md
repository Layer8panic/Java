---
title: Le mappe
goal: Associare chiavi e valori con HashMap e TreeMap, contare occorrenze e scorrere una mappa.
minutes: 20
---

## Chiave → valore
Una **mappa** associa a ogni **chiave** (unica) un **valore**, come una rubrica associa il nome al numero. Le operazioni sono velocissime anche con milioni di elementi.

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
Premi **▶ Prova nell'editor** sull'ultimo esempio e conta le lettere della parola `mississippi`.
expect: {i=4, m=1, p=2, s=4}

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String testo = "mississippi";
        Map<Character, Integer> conta = new TreeMap<>();
        for (char c : testo.toCharArray()) {
            conta.merge(c, 1, Integer::sum);
        }
        System.out.println(conta);
    }
}
```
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
