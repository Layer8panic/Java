---
id: c8-collezioni
title: Liste, insiemi e mappe
goal: Usare le collezioni di Kotlin in versione di sola lettura e modificabile e trasformarle con filter, map, sumOf, groupBy e simili.
minutes: 25
---

## Collezioni di sola lettura e modificabili
Kotlin distingue due versioni di ogni collezione: la **collezione di sola lettura** e la **collezione modificabile**.

| Sola lettura | Modificabile | Si crea con |
|---|---|---|
| `List<T>` | `MutableList<T>` | `listOf(…)` / `mutableListOf(…)` |
| `Set<T>` | `MutableSet<T>` | `setOf(…)` / `mutableSetOf(…)` |
| `Map<K, V>` | `MutableMap<K, V>` | `mapOf(k to v, …)` / `mutableMapOf(…)` |

Una `List` di sola lettura non ha `add` né `remove`: il compilatore impedisce di modificarla. È la stessa idea di `val`: se una lista non deve cambiare, è meglio che non possa cambiare. Dietro le quinte sono le collezioni di Java (`ArrayList`, `LinkedHashSet`, `LinkedHashMap`).

```kotlin run
fun main() {
    val giorni = listOf("lun", "mar", "mer")
    val spesa = mutableListOf("pane")
    spesa.add("latte")
    spesa += "uova"                     // come add
    spesa.remove("pane")
    println("$giorni ${giorni.size} ${giorni[0]} ${giorni.last()}")
    println(spesa)

    val voti = mutableMapOf("Ada" to 8, "Bob" to 6)
    voti["Cleo"] = 9                    // aggiunge o sostituisce
    println(voti["Bob"])                // 6
    println(voti["Dario"])              // null: la chiave non c'è
    println(voti.getOrDefault("Dario", 0))
    for ((nome, voto) in voti) println("$nome → $voto")

    val colori = mutableSetOf("rosso", "blu", "rosso")
    println(colori)                     // niente doppioni
}
```

```output
[lun, mar, mer] 3 lun mer
[latte, uova]
6
null
0
Ada → 8
Bob → 6
Cleo → 9
[rosso, blu]
```

`"Ada" to 8` crea una **coppia** (`Pair`); `for ((nome, voto) in voti)` la divide nelle due variabili: è una **scomposizione**.

:::run
Premi **▶ Prova nell'editor** e aggiungi `giorni.add("gio")`: non si compila, perché la lista è di sola lettura. Rendila modificabile, riprova, e in fondo stampa `"Giorni: ${giorni.size}"`.
expect: Giorni: 4

```kotlin solution
fun main() {
    val giorni = mutableListOf("lun", "mar", "mer")
    giorni.add("gio")
    println(giorni)
    println("Giorni: ${giorni.size}")
}
```
:::

:::lessico
- **Collezione di sola lettura** (read-only collection): una collezione che offre solo operazioni di lettura, senza aggiungere né togliere.
- **Collezione modificabile** (mutable collection): una collezione che permette di aggiungere, togliere e sostituire elementi.
- **Coppia** (pair): un oggetto con due valori, creato in Kotlin con `a to b`.
- **Scomposizione** (destructuring declaration): l'assegnazione dei componenti di un oggetto a più variabili insieme, come `(nome, voto)`.
:::

## Trasformare le collezioni
Le collezioni di Kotlin hanno decine di **funzioni di ordine superiore**, cioè funzioni che ricevono una lambda: il **filtro** (`filter`), la **trasformazione** (`map`), il **raggruppamento** (`groupBy`) e molte altre. Fanno in una riga quello che in Java richiedeva un ciclo o uno stream:

| Funzione | Risultato |
|---|---|
| `filter { … }` | gli elementi che rispettano la condizione |
| `map { … }` | un elemento trasformato per ciascuno |
| `sumOf { … }`, `count { … }` | somma e conteggio |
| `maxByOrNull { … }`, `minByOrNull { … }` | l'elemento con il valore massimo o minimo (null se vuota) |
| `sortedBy { … }`, `sortedByDescending { … }` | una nuova lista ordinata |
| `any { … }`, `all { … }`, `none { … }` | vero se almeno uno, tutti, nessuno rispetta la condizione |
| `groupBy { … }` | una mappa dalla chiave calcolata alla lista degli elementi |
| `joinToString(", ")` | una stringa con gli elementi separati |

```kotlin run
fun main() {
    val prezzi = listOf(12.5, 3.0, 48.0, 7.25, 19.9)
    println(prezzi.filter { it > 10 })
    println(prezzi.map { it * 2 })
    println(prezzi.sumOf { it })
    println(prezzi.count { it < 10 })
    println(prezzi.sortedDescending().take(2))
    val parole = listOf("mela", "pera", "kiwi", "banana", "arancia")
    println(parole.groupBy { it.length })
    println(parole.maxByOrNull { it.length })
    println(parole.filter { 'a' in it }.joinToString(" | ") { it.uppercase() })
}
```

```output
[12.5, 48.0, 19.9]
[25.0, 6.0, 96.0, 14.5, 39.8]
90.65
2
[48.0, 19.9]
{4=[mela, pera, kiwi], 6=[banana], 7=[arancia]}
arancia
MELA | PERA | BANANA | ARANCIA
```

Queste funzioni **non modificano** la collezione originale: ne restituiscono una nuova. Per ordinare una `MutableList` sul posto ci sono `sort()` e `sortBy { … }`.

:::quiz
? Che cosa restituisce `listOf(1, 2, 3, 4).filter { it % 2 == 0 }.map { it * 10 }`?
- [10, 30]
+ [20, 40]
- [2, 4]
> filter tiene 2 e 4, map li moltiplica per 10.
:::

:::lessico
- **Funzione di ordine superiore** (higher-order function): una funzione che riceve un'altra funzione come parametro, come `filter` o `map`.
- **Filtro** (filter): l'operazione che tiene solo gli elementi che soddisfano una condizione.
- **Trasformazione** (map): l'operazione che produce un nuovo elemento a partire da ciascun elemento della collezione.
- **Raggruppamento** (groupBy): l'operazione che divide gli elementi in gruppi secondo una chiave calcolata.
:::

## Mappe modificabili in pratica
Il caso tipico: contare o sommare per chiave. `getOrDefault` evita il `null`; `getOrPut` restituisce il valore e, se manca, lo crea.

```kotlin run
fun main() {
    val testo = "il gatto e il cane e il topo"
    val conteggio = mutableMapOf<String, Int>()
    for (p in testo.split(" ")) conteggio[p] = conteggio.getOrDefault(p, 0) + 1
    println(conteggio)
    val perIniziale = mutableMapOf<Char, MutableList<String>>()
    for (p in testo.split(" ").distinct()) perIniziale.getOrPut(p[0]) { mutableListOf() }.add(p)
    println(perIniziale.toSortedMap())
}
```

```output
{il=3, gatto=1, e=2, cane=1, topo=1}
{c=[cane], e=[e], g=[gatto], i=[il], t=[topo]}
```

:::run
Premi **▶ Prova nell'editor** e trova la parola più frequente: `conteggio.maxByOrNull { it.value }` restituisce la coppia con il numero più alto, o `null` se la mappa è vuota. Stampa `Più frequente: il (3)`.
expect: Più frequente: il (3)

```kotlin solution
fun main() {
    val testo = "il gatto e il cane e il topo"
    val conteggio = mutableMapOf<String, Int>()
    for (p in testo.split(" ")) conteggio[p] = conteggio.getOrDefault(p, 0) + 1
    println(conteggio)

    val prima = conteggio.maxByOrNull { it.value }
    if (prima != null) println("Più frequente: ${prima.key} (${prima.value})")
}
```
:::

## Sfida
:::sfida
**Registro delle spese.** Leggi righe `categoria;descrizione;importo` fino alla fine dell'input; le righe con meno di tre campi o importo non numerico o negativo si ignorano (contale). Poi stampa:

1. `Totale: X` (due decimali);
2. per ogni categoria, in ordine di **totale decrescente** (a parità, alfabetico): `categoria: totale (n voci)`;
3. `Spesa maggiore: descrizione (importo)`;
4. `Righe ignorate: n` solo se ce ne sono state.

Se non c'è nessuna spesa valida stampa solo `Nessuna spesa`. Usa le funzioni delle collezioni (`groupBy`, `sumOf`, `sortedWith`, `maxByOrNull`).

```kotlin starter
import java.util.Locale

data class Spesa(val categoria: String, val descrizione: String, val importo: Double)

fun main() {
    val spese = mutableListOf<Spesa>()
    var ignorate = 0
    // leggi le righe
}
```

```test
cibo;pizza;12.50
trasporti;bus;1.70
cibo;spesa;48.30
svago;cinema;9
trasporti;treno;12
cibo;gelato
svago;libro;-3
>>>
Totale: 83.50
cibo: 60.80 (2 voci)
trasporti: 13.70 (2 voci)
svago: 9.00 (1 voci)
Spesa maggiore: spesa (48.30)
Righe ignorate: 2
```

```test
a;x;5
b;y;5
>>>
Totale: 10.00
a: 5.00 (1 voci)
b: 5.00 (1 voci)
Spesa maggiore: x (5.00)
```

```test
cibo;niente
>>>
Nessuna spesa
```

hint: `spese.groupBy { it.categoria }` dà una `Map<String, List<Spesa>>`; trasformala in coppie `categoria to lista.sumOf { it.importo }`.
hint: Ordina con `sortedWith(compareByDescending<Pair<String, Double>> { it.second }.thenBy { it.first })`.

```kotlin solution
import java.util.Locale

data class Spesa(val categoria: String, val descrizione: String, val importo: Double)

fun due(x: Double) = String.format(Locale.ROOT, "%.2f", x)

fun main() {
    val spese = mutableListOf<Spesa>()
    var ignorate = 0
    while (true) {
        val riga = readlnOrNull() ?: break
        if (riga.isBlank()) continue
        val p = riga.split(";")
        val importo = p.getOrNull(2)?.trim()?.toDoubleOrNull()
        if (p.size < 3 || importo == null || importo < 0) {
            ignorate++
            continue
        }
        spese.add(Spesa(p[0].trim(), p[1].trim(), importo))
    }
    if (spese.isEmpty()) {
        println("Nessuna spesa")
        return
    }
    println("Totale: ${due(spese.sumOf { it.importo })}")
    val perCategoria = spese.groupBy { it.categoria }
    val totali = perCategoria.map { (cat, lista) -> cat to lista.sumOf { it.importo } }
        .sortedWith(compareByDescending<Pair<String, Double>> { it.second }.thenBy { it.first })
    for ((cat, tot) in totali) println("$cat: ${due(tot)} (${perCategoria.getValue(cat).size} voci)")
    val max = spese.maxByOrNull { it.importo }
    if (max != null) println("Spesa maggiore: ${max.descrizione} (${due(max.importo)})")
    if (ignorate > 0) println("Righe ignorate: $ignorate")
}
```
:::

:::recap
- listOf, setOf, mapOf creano collezioni di sola lettura; mutableListOf, mutableSetOf, mutableMapOf quelle modificabili.
- Mappe: "chiave" to valore, mappa[chiave] (null se manca), getOrDefault, getOrPut, for ((k, v) in mappa).
- filter, map, sumOf, count, sortedBy, maxByOrNull, any, all, groupBy, joinToString restituiscono nuovi risultati senza modificare l'originale.
:::
