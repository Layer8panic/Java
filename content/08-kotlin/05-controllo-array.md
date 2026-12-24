---
id: c8-controllo
title: Strutture di controllo e array
goal: Usare if e when come espressioni, i cicli for con gli intervalli, while e do-while, e lavorare con gli array.
minutes: 25
---

## if è un'espressione
In Kotlin `if` non solo sceglie quale codice eseguire, ma **restituisce un valore**: è un'**espressione condizionale**, per questo non esiste l'operatore ternario `? :` di Java.

```kotlin
val esito = if (voto >= 6) "sufficiente" else "insufficiente"
val max = if (a > b) {
    println("vince a")
    a                     // l'ultima espressione del blocco è il valore
} else b
```

:::quiz
? Come scrivi in Kotlin `String s = n % 2 == 0 ? "pari" : "dispari";`?
- `val s = n % 2 == 0 ? "pari" : "dispari"`
  ! In Kotlin l'operatore ternario non esiste.
+ `val s = if (n % 2 == 0) "pari" else "dispari"`
- `val s = if (n % 2 == 0) "pari"`
  ! Se deve produrre un valore, l'`if` ha sempre bisogno di un `else`.
> L'`if` restituisce il valore del ramo scelto, quindi si può assegnare direttamente.
:::

## when al posto di switch
L'**espressione when** sostituisce lo `switch` ed è molto più flessibile: confronta con valori, con più valori insieme, con intervalli (`in`), con tipi (`is`), oppure fa da catena di `if` se non ha argomento. Non serve `break`, e anche `when` restituisce un valore.

```kotlin run
fun giudizio(voto: Int) = when (voto) {
    10 -> "eccellente"
    8, 9 -> "ottimo"
    in 6..7 -> "sufficiente"
    in 1..5 -> "insufficiente"
    else -> "voto non valido"
}

fun main() {
    for (v in listOf(10, 9, 6, 3, 12)) println("$v: ${giudizio(v)}")
    val t = 31
    val clima = when {                  // senza argomento: come una catena di if
        t < 10 -> "freddo"
        t < 25 -> "mite"
        else -> "caldo"
    }
    println(clima)
}
```

```output
10: eccellente
9: ottimo
6: sufficiente
3: insufficiente
12: voto non valido
caldo
```

Quando `when` restituisce un valore, il ramo `else` è obbligatorio (a meno che i casi coprano già tutte le possibilità, come i valori di un `enum`).

:::run
Premi **▶ Prova nell'editor** e dai un giudizio tutto suo al 7, `discreto`: controlla l'intervallo che oggi lo comprende. Aggiungi anche un 7 ai voti da stampare.
expect: 7: discreto

```kotlin solution
fun giudizio(voto: Int) = when (voto) {
    10 -> "eccellente"
    8, 9 -> "ottimo"
    7 -> "discreto"
    6 -> "sufficiente"
    in 1..5 -> "insufficiente"
    else -> "voto non valido"
}

fun main() {
    for (v in listOf(10, 9, 7, 6, 3, 12)) println("$v: ${giudizio(v)}")
}
```
:::

:::lessico
- **Espressione condizionale** (conditional expression): un `if` o un `when` che produce un valore assegnabile a una variabile.
- **Espressione when** (when expression): la struttura di scelta multipla di Kotlin, che sostituisce lo `switch` di Java.
- **Ramo** (branch): ciascuna delle alternative di un `if` o di un `when`.
:::

## Cicli e intervalli
Il `for` di Kotlin è sempre un **ciclo for-each**: scorre gli elementi di qualcosa. Per contare si usano gli **intervalli** (*range*):

| Scrittura | Valori |
|---|---|
| `1..5` | 1, 2, 3, 4, 5 (estremi inclusi) |
| `0 until 5` (o `0..<5`) | 0, 1, 2, 3, 4 (esclude la fine) |
| `5 downTo 1` | 5, 4, 3, 2, 1 |
| `1..10 step 3` | 1, 4, 7, 10 (con un **passo** di 3) |

```kotlin run
fun main() {
    for (i in 1..3) print("$i ")
    println()
    for (i in 10 downTo 0 step 5) print("$i ")
    println()
    var n = 1
    while (n < 100) n *= 3
    println(n)
    do {
        n -= 50
    } while (n > 0)
    println(n)
    println(7 in 1..10)          // in serve anche per controllare l'appartenenza
}
```

```output
1 2 3 
10 5 0 
243
-7
true
```

`while` e `do-while` sono identici a Java; `break` e `continue` pure.

:::quiz
? Quanti giri fa `for (i in 0 until 10 step 2)`?
- 6
+ 5
- 10
> until esclude il 10: i valori sono 0, 2, 4, 6, 8.
:::

:::lessico
- **Intervallo** (range): una sequenza di valori da un inizio a una fine, scritta per esempio `1..10`.
- **Passo** (step): la distanza tra due valori consecutivi di un intervallo.
- **Ciclo for-each** (for-each loop): un ciclo che scorre uno a uno gli elementi di una collezione o di un intervallo.
:::

## Gli array
Un array ha dimensione fissa, come in Java. Si crea con `arrayOf(...)` o, per i numeri, con le classi specializzate `IntArray`, `DoubleArray` (più efficienti). Si accede con le parentesi quadre, la lunghezza è `size`.

```kotlin run
fun main() {
    val nomi = arrayOf("Ada", "Bob", "Cleo")
    val voti = IntArray(3)                      // [0, 0, 0]
    val quadrati = IntArray(5) { i -> i * i }   // calcolati da una lambda
    voti[0] = 8; voti[1] = 6; voti[2] = 9
    for (i in nomi.indices) println("${nomi[i]}: ${voti[i]}")
    for ((i, q) in quadrati.withIndex()) print("$i→$q ")
    println()
    println("media ${voti.average()}, massimo ${voti.max()}, somma ${voti.sum()}")
    println(quadrati.contentToString())
}
```

```output
Ada: 8
Bob: 6
Cleo: 9
0→0 1→1 2→4 3→9 4→16 
media 7.666666666666667, massimo 9, somma 23
[0, 1, 4, 9, 16]
```

`indices` è l'intervallo degli indici validi. La lambda di `IntArray(5) { i -> i * i }` è l'**inizializzatore**, che calcola ogni elemento dal suo indice; `withIndex()` dà insieme indice e valore. Gli array hanno già molte funzioni pronte: `sum`, `average`, `max`, `sorted`, `contains`, `indexOf`. Un indice fuori dall'array lancia `ArrayIndexOutOfBoundsException`, come in Java.

:::run
Premi **▶ Prova nell'editor**: crea un `IntArray` con i numeri da 1 a 10 (`IntArray(10) { it + 1 }`) e stampa solo i pari separati da spazio usando `step`.
expect: 2 4 6 8 10

```kotlin solution
fun main() {
    val numeri = IntArray(10) { it + 1 }
    val pari = StringBuilder()
    for (i in 1 until numeri.size step 2) pari.append(numeri[i]).append(' ')
    println(pari.toString().trim())
}
```
:::

:::lessico
- **Array** (array): una sequenza di dimensione fissa di elementi dello stesso tipo, accessibili per indice.
- **Indici validi** (indices): l'intervallo da 0 a `size - 1`, le posizioni che si possono usare in un array.
- **Inizializzatore** (initializer): la lambda che calcola il valore iniziale di ogni elemento a partire dall'indice.
:::

## Sfida
:::sfida
**Gestione di un elenco** di posti in una sala con 10 file (da 1 a 10) e 8 posti per fila. All'inizio sono tutti liberi. Comandi, uno per riga, fino alla fine dell'input:

- `prenota fila posto`: segna il posto occupato e stampa `Prenotato F-P`; se è già occupato `Occupato F-P`;
- `libera fila posto`: lo libera e stampa `Liberato F-P`; se era già libero `Già libero F-P`;
- `fila n`: stampa la fila come 8 caratteri, `X` occupato e `.` libero (per esempio `X..X....`);
- `stato`: stampa `Occupati: n, liberi: m`.

Una fila fuori da 1..10, un posto fuori da 1..8 o un numero non valido danno `Posto inesistente`; un comando sconosciuto dà `Comando non valido`. Usa un array di array (`Array(10) { BooleanArray(8) }`) e `when`.

```kotlin starter
fun main() {
    val sala = Array(10) { BooleanArray(8) }
    while (true) {
        val riga = readlnOrNull() ?: break
        val p = riga.trim().split(" ")
        // usa when sul comando
    }
}
```

```test
prenota 1 1
prenota 1 4
prenota 1 4
fila 1
libera 2 3
prenota 11 1
prenota 3 x
libera 1 1
fila 1
stato
balla
>>>
Prenotato 1-1
Prenotato 1-4
Occupato 1-4
X..X....
Già libero 2-3
Posto inesistente
Posto inesistente
Liberato 1-1
...X....
Occupati: 1, liberi: 79
Comando non valido
```

hint: Scrivi `fun valido(f: Int?, p: Int?) = f != null && p != null && f in 1..10 && p in 1..8`; leggi i numeri con `p.getOrNull(1)?.toIntOrNull()`.
hint: Ricorda che gli indici partono da 0: il posto `f p` è `sala[f - 1][p - 1]`. Per contare gli occupati: `sala.sumOf { fila -> fila.count { it } }`.

```kotlin solution
fun valido(f: Int?, p: Int?) = f != null && p != null && f in 1..10 && p in 1..8

fun main() {
    val sala = Array(10) { BooleanArray(8) }
    while (true) {
        val riga = readlnOrNull() ?: break
        if (riga.isBlank()) continue
        val p = riga.trim().split(Regex("\\s+"))
        val f = p.getOrNull(1)?.toIntOrNull()
        val n = p.getOrNull(2)?.toIntOrNull()
        when (p[0]) {
            "prenota", "libera" -> {
                if (!valido(f, n) || f == null || n == null) {
                    println("Posto inesistente")
                } else {
                    val occupato = sala[f - 1][n - 1]
                    if (p[0] == "prenota") {
                        println(if (occupato) "Occupato $f-$n" else "Prenotato $f-$n")
                        sala[f - 1][n - 1] = true
                    } else {
                        println(if (occupato) "Liberato $f-$n" else "Già libero $f-$n")
                        sala[f - 1][n - 1] = false
                    }
                }
            }
            "fila" -> {
                if (f == null || f !in 1..10) println("Posto inesistente")
                else println(sala[f - 1].joinToString("") { if (it) "X" else "." })
            }
            "stato" -> {
                val occupati = sala.sumOf { fila -> fila.count { it } }
                println("Occupati: $occupati, liberi: ${80 - occupati}")
            }
            else -> println("Comando non valido")
        }
    }
}
```
:::

:::recap
- if e when sono espressioni e restituiscono un valore; niente operatore ternario.
- when confronta con valori, elenchi (8, 9), intervalli (in 6..7), tipi (is) o condizioni; serve else quando produce un valore.
- for scorre sempre qualcosa: 1..5, 0 until 5, 5 downTo 1, step; while, do-while, break e continue come in Java.
- Array: arrayOf, IntArray(n) { … }, size, indices, withIndex, sum, average, max, contentToString.
:::
