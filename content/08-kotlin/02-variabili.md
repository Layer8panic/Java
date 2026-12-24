---
id: c8-variabili
title: Variabili, tipi e operatori
goal: Dichiarare variabili con val e var, conoscere i tipi di Kotlin e l'inferenza di tipo, convertire tra tipi e usare operatori e stringhe.
minutes: 20
---

## val e var
In Kotlin una variabile si dichiara con una di due parole chiave:

- **`val`** (*value*), un **valore immutabile**: si assegna **una sola volta**, come una variabile `final` di Java;
- **`var`** (*variable*), una **variabile mutabile**: il valore può cambiare.

```kotlin
var totale = 0
val descrizione = "Maglietta"
totale = totale + 15          // va bene
// descrizione = "Felpa"      // errore: Val cannot be reassigned
```

Il consiglio di Kotlin è usare `val` ogni volta che si può: meno cose cambiano, meno errori si fanno. Si passa a `var` solo quando il valore deve davvero cambiare (un contatore, un totale).

Il **tipo** si può scrivere dopo il nome, con i due punti, ma spesso non serve: il compilatore lo **deduce** dal valore iniziale (*inferenza di tipo*). Il tipo resta comunque fisso: Kotlin ha una **tipizzazione statica**, come Java.

```kotlin
val anni: Int = 17          // tipo esplicito
val altezza = 1.72          // dedotto: Double
var nome: String            // senza valore iniziale il tipo è obbligatorio
nome = "Ada"
```

:::quiz
? Vuoi contare le parole di una frase, una alla volta, dentro un ciclo. Come dichiari il contatore?
- `val quante = 0`
  ! Al primo `quante++` il compilatore risponde «Val cannot be reassigned».
+ `var quante = 0`
- `quante = 0`
  ! Manca la dichiarazione: serve sempre `val` o `var`.
> Un contatore cambia a ogni giro, quindi è uno dei casi in cui `var` serve davvero.
:::

:::lessico
- **Valore immutabile** (val, read-only variable): una variabile a cui si assegna un valore una sola volta.
- **Variabile mutabile** (var, mutable variable): una variabile il cui valore può cambiare durante l'esecuzione.
- **Inferenza di tipo** (type inference): la capacità del compilatore di dedurre il tipo di una variabile dal valore che riceve.
:::

## I tipi
In Kotlin **tutto è un oggetto**: non ci sono tipi primitivi da scrivere in minuscolo. Il compilatore poi usa da solo i primitivi della JVM dove può, quindi non si perde velocità.

| Kotlin | Java | Esempio |
|---|---|---|
| `Byte`, `Short`, `Int`, `Long` | `byte`, `short`, `int`, `long` | `42`, `3_000_000_000L` |
| `Float`, `Double` | `float`, `double` | `2.5f`, `3.14` |
| `Boolean` | `boolean` | `true`, `false` |
| `Char` | `char` | `'A'` |
| `String` | `String` | `"testo"` |

Gli **operatori** aritmetici (`+ - * / %`), di confronto (`< <= > >=`) e logici (`&& || !`) sono quelli di Java, e la divisione tra interi tronca (`7 / 2` vale `3`). Due differenze da ricordare:

- `==` confronta il **contenuto** (in Java era `equals`), anche per le stringhe: è l'**uguaglianza strutturale**; per confrontare i riferimenti, l'**uguaglianza referenziale**, c'è `===`;
- non esistono conversioni automatiche tra numeri: un `Int` non entra in una variabile `Long` o `Double` senza conversione esplicita.

```kotlin run
fun main() {
    val a = 7
    val b = 2
    println(a / b)                       // divisione intera
    println(a.toDouble() / b)            // conversione esplicita
    println(a % b)
    val s1 = "ciao"
    val s2 = "CIAO".lowercase()
    println(s1 == s2)                    // confronta il contenuto
    println('A'.code)                    // il codice del carattere
}
```

```output
3
3.5
1
true
65
```

:::quiz
? In Kotlin, `"ab" == "a" + "b"` vale…
+ true, perché == confronta il contenuto delle stringhe
- false, perché sono due oggetti diversi
- Non compila
> In Kotlin == chiama equals; per sapere se due riferimenti indicano lo stesso oggetto si usa ===.
:::

:::lessico
- **Tipizzazione statica** (static typing): il tipo di ogni variabile è noto in compilazione e non cambia.
- **Conversione esplicita** (explicit conversion): la trasformazione di un valore in un altro tipo con una funzione come `toDouble()` o `toInt()`.
- **Uguaglianza strutturale** (structural equality): il confronto del contenuto di due oggetti, che in Kotlin si scrive `==`.
- **Uguaglianza referenziale** (referential equality): il confronto tra riferimenti, cioè se due variabili indicano lo stesso oggetto, scritto `===`.
:::

## Conversioni e stringhe
Ogni tipo numerico ha le funzioni di conversione `toInt()`, `toLong()`, `toDouble()`, `toString()`. Le stringhe hanno `toInt()` e `toDouble()`, che lanciano `NumberFormatException` se il testo non è un numero, e le versioni per la **conversione sicura**, `toIntOrNull()` e `toDoubleOrNull()`, che restituiscono `null`: con l'input dell'utente si usano quasi sempre queste.

Nei template, `$x` inserisce una variabile e `${…}` un'espressione qualsiasi. Le stringhe tra tre virgolette `"""…"""`, ognuna una **stringa grezza** (*raw string*), possono andare a capo e non interpretano le sequenze `\n`.

```kotlin run stdin="12\nabc"
fun main() {
    val a = readln().toIntOrNull()
    val b = readln().toIntOrNull()
    println("a = $a, b = $b")
    println("doppio di a: ${if (a != null) a * 2 else "non calcolabile"}")
    println("Lunghezza di \"Kotlin\": ${"Kotlin".length}")
    println(String.format("%.2f", 10.0 / 3))       // le funzioni di Java funzionano
}
```

```output
a = 12, b = null
doppio di a: 24
Lunghezza di "Kotlin": 6
3.33
```

:::run
Premi **▶ Prova nell'editor** e calcola il prezzo scontato: prezzo `49.90`, sconto `20` (per cento). Stampa `Prezzo scontato: 39.92 euro` con due decimali.
expect: Prezzo scontato: 39.92 euro

```kotlin solution
fun main() {
    val prezzo = 49.90
    val sconto = 20
    val finale = prezzo * (100 - sconto) / 100
    println("Prezzo scontato: ${String.format(java.util.Locale.ROOT, "%.2f", finale)} euro")
}
```
:::

:::lessico
- **Conversione sicura** (safe conversion): una funzione come `toIntOrNull()` che restituisce `null` invece di lanciare un'eccezione.
- **Stringa grezza** (raw string): una stringa tra tre virgolette che può occupare più righe e non interpreta i caratteri di escape.
:::

## Sfida
:::sfida
**Scontrino.** Leggi righe nel formato `descrizione;quantità;prezzo` (prezzo con il punto decimale) fino a una riga `fine` o alla fine dell'input. Per ogni riga valida stampa `descrizione x quantità = importo` (importo con due decimali). Le righe con quantità non intera, minore di 1, prezzo non numerico o negativo si scartano stampando `Riga scartata: riga`.

Alla fine stampa `Totale: X` con due decimali e, se il totale supera 100, anche `Sconto 10%: Y` e `Da pagare: Z`.

```kotlin starter
fun main() {
    var totale = 0.0
    while (true) {
        val riga = readlnOrNull() ?: break
        if (riga.trim() == "fine") break
        // analizza la riga
    }
}
```

```test
Maglietta;2;15.50
Felpa;1;39.9
Calze;tre;4
Cappello;1;-5
fine
>>>
Maglietta x 2 = 31.00
Felpa x 1 = 39.90
Riga scartata: Calze;tre;4
Riga scartata: Cappello;1;-5
Totale: 70.90
```

```test
Giacca;1;120
>>>
Giacca x 1 = 120.00
Totale: 120.00
Sconto 10%: 12.00
Da pagare: 108.00
```

hint: `val p = riga.split(";")`; controlla `p.size == 3`, poi `p[1].trim().toIntOrNull()` e `p[2].trim().toDoubleOrNull()`.
hint: Per formattare: `"%.2f".format(java.util.Locale.ROOT, x)` oppure `String.format(java.util.Locale.ROOT, "%.2f", x)`.

```kotlin solution
import java.util.Locale

fun due(x: Double) = String.format(Locale.ROOT, "%.2f", x)

fun main() {
    var totale = 0.0
    while (true) {
        val riga = readlnOrNull() ?: break
        if (riga.trim() == "fine") break
        if (riga.isBlank()) continue
        val p = riga.split(";")
        val q = if (p.size == 3) p[1].trim().toIntOrNull() else null
        val prezzo = if (p.size == 3) p[2].trim().toDoubleOrNull() else null
        if (q == null || prezzo == null || q < 1 || prezzo < 0) {
            println("Riga scartata: $riga")
            continue
        }
        val importo = q * prezzo
        totale += importo
        println("${p[0].trim()} x $q = ${due(importo)}")
    }
    println("Totale: ${due(totale)}")
    if (totale > 100) {
        val sconto = totale * 0.10
        println("Sconto 10%: ${due(sconto)}")
        println("Da pagare: ${due(totale - sconto)}")
    }
}
```
:::

:::recap
- val per i valori che non cambiano, var per quelli che cambiano; il tipo si scrive dopo i due punti o viene dedotto.
- Tipi: Int, Long, Double, Float, Boolean, Char, String; tutto è un oggetto.
- Operatori come in Java; == confronta il contenuto, === i riferimenti; niente conversioni numeriche automatiche.
- toInt, toDouble, toString per convertire; toIntOrNull e toDoubleOrNull per l'input dell'utente.
- Template $x e ${espressione}; raw string tra tre virgolette.
:::
