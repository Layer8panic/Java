---
id: c8-funzioni
title: Funzioni
goal: Dichiarare funzioni con parametri e tipo di ritorno, usare le funzioni a espressione singola, i parametri con valore predefinito e gli argomenti con nome.
minutes: 20
---

## Dichiarare una funzione
In Kotlin i metodi si chiamano **funzioni** e si dichiarano con `fun`. I parametri si scrivono `nome: Tipo`, il tipo di ritorno va dopo le parentesi:

```kotlin
fun area(base: Double, altezza: Double): Double {
    return base * altezza / 2
}
```

Rispetto a Java cambia l'ordine (prima il nome, poi il tipo) e non serve `static`: le funzioni scritte fuori dalle classi si chiamano direttamente da `main`.

Se la funzione non restituisce niente, il tipo di ritorno è **`Unit`** (l'equivalente di `void`) e si può omettere:

```kotlin
fun saluta(nome: String) {          // : Unit sottinteso
    println("Ciao $nome")
}
```

Quando il corpo è una sola espressione si può scrivere una **funzione a espressione singola**, con `=`: niente graffe, niente `return`, e il tipo di ritorno viene dedotto.

```kotlin
fun quadrato(x: Int) = x * x
fun massimo(a: Int, b: Int) = if (a > b) a else b
```

I parametri sono sempre `val`: dentro la funzione non si possono riassegnare.

:::lessico
- **Parametro** (parameter): la variabile dichiarata tra le parentesi della funzione, che riceve un valore a ogni chiamata.
- **Tipo di ritorno** (return type): il tipo del valore che la funzione restituisce, scritto dopo i due punti.
- **Unit** (Unit): il tipo delle funzioni che non restituiscono un valore utile, come `void` in Java.
- **Funzione a espressione singola** (single-expression function): una funzione scritta con `=` seguito dall'espressione che calcola il risultato.
:::

## Valori predefiniti e argomenti con nome
Un parametro può avere un **valore predefinito**: chi chiama può ometterlo. In Java per ottenere lo stesso effetto servivano più metodi sovraccarichi.

```kotlin run
fun prezzoFinale(prezzo: Double, sconto: Int = 0, iva: Int = 22): Double {
    val scontato = prezzo * (100 - sconto) / 100
    return scontato * (100 + iva) / 100
}

fun main() {
    println(prezzoFinale(100.0))                      // sconto 0, iva 22
    println(prezzoFinale(100.0, 10))                  // iva 22
    println(prezzoFinale(100.0, iva = 4))             // argomento con nome: salta lo sconto
    println(prezzoFinale(iva = 10, prezzo = 50.0))    // con i nomi l'ordine è libero
}
```

```output
122.0
109.8
104.0
55.0
```

Gli **argomenti con nome** rendono anche più leggibili le chiamate con molti parametri dello stesso tipo: `creaUtente(nome = "Ada", cognome = "Lovelace")` non si può confondere.

Il numero variabile di argomenti si dichiara con `vararg`:

```kotlin
fun media(vararg numeri: Double) = if (numeri.isEmpty()) 0.0 else numeri.sum() / numeri.size
// media(6.0, 7.5, 8.0)
```

:::quiz
? Con `fun f(a: Int, b: Int = 1, c: Int = 2)`, quale chiamata imposta c a 5 lasciando b predefinito?
- f(3, 5)
+ f(3, c = 5)
- f(3, , 5)
> Con l'argomento con nome si salta b, che resta 1.
:::

:::lessico
- **Valore predefinito** (default argument): il valore che un parametro assume quando chi chiama non lo specifica.
- **Argomento con nome** (named argument): un argomento passato scrivendo il nome del parametro, come `iva = 4`.
- **Numero variabile di argomenti** (vararg): un parametro che accetta zero o più valori dello stesso tipo.
:::

## Funzioni come valori
In Kotlin una funzione si può mettere in una variabile e passare a un'altra funzione, come le lambda di Java. Una **lambda** si scrive tra graffe, e il suo tipo è un **tipo funzione**, come `(Int) -> Int`: `{ x: Int -> x * 2 }`. Se ha un solo parametro, non serve dargli un nome: è il **parametro implicito it**.

```kotlin run
fun applica(n: Int, f: (Int) -> Int) = f(n)

fun main() {
    val doppio = { x: Int -> x * 2 }
    println(applica(5, doppio))
    println(applica(5) { it * it })          // l'ultima lambda può stare fuori dalle parentesi
    println(listOf(3, 1, 2).sortedBy { -it })
}
```

```output
10
25
[3, 2, 1]
```

:::run
La **media geometrica** di n numeri positivi è la radice n-esima del loro prodotto. Premi **▶ Prova nell'editor**: scrivi `fun mediaGeometrica(vararg x: Double): Double` con `Math.pow(prodotto, 1.0 / x.size)` e stampa quella di 2, 8 (deve dare 4.0).
expect: 4.0

```kotlin solution
fun mediaGeometrica(vararg x: Double): Double {
    var prodotto = 1.0
    for (v in x) prodotto *= v
    return Math.pow(prodotto, 1.0 / x.size)
}

fun main() {
    println(mediaGeometrica(2.0, 8.0))
}
```
:::

:::lessico
- **Lambda** (lambda expression): una funzione senza nome scritta tra graffe, che si può assegnare o passare come argomento.
- **Tipo funzione** (function type): il tipo di una funzione, come `(Int) -> Int`, usato per parametri e variabili.
- **Parametro implicito it** (implicit parameter it): il nome automatico dell'unico parametro di una lambda.
:::

## Sfida
:::sfida
**Media geometrica dei rendimenti.** Leggi una riga con dei numeri separati da spazi: sono i fattori di crescita annuali di un investimento (per esempio `1.10` vuol dire +10%). Scrivi e usa:

- `fun leggiNumeri(riga: String): List<Double>?` che restituisce `null` se un pezzo non è un numero;
- `fun mediaGeometrica(valori: List<Double>): Double?` che restituisce `null` se la lista è vuota o contiene un valore minore o uguale a 0;
- `fun percentuale(f: Double, decimali: Int = 2): String` che trasforma un fattore in testo (`1.0512` → `+5.12%`, `0.97` → `-3.00%`, sempre con il segno).

Stampa `Media geometrica: X` (quattro decimali) e `Crescita media annua: P`, oppure `Dati non validi`.

```kotlin starter
import java.util.Locale

fun main() {
    val riga = readlnOrNull() ?: ""
    // usa le tue funzioni
}
```

```test
1.10 0.95 1.08
>>>
Media geometrica: 1.0412
Crescita media annua: +4.12%
```

```test
0.90 0.90
>>>
Media geometrica: 0.9000
Crescita media annua: -10.00%
```

```test
1.1 abc
>>>
Dati non validi
```

```test
1.2 0
>>>
Dati non validi
```

hint: `riga.trim().split(Regex("\\s+")).map { it.toDoubleOrNull() }` dà una lista di `Double?`; se contiene `null` restituisci `null`, altrimenti `filterNotNull()`.
hint: Per il segno usa il formato `"%+.${decimali}f%%"` con `String.format(Locale.ROOT, …)`, applicato a `(f - 1) * 100`.

```kotlin solution
import java.util.Locale

fun leggiNumeri(riga: String): List<Double>? {
    if (riga.isBlank()) return null
    val numeri = riga.trim().split(Regex("\\s+")).map { it.toDoubleOrNull() }
    return if (numeri.any { it == null }) null else numeri.filterNotNull()
}

fun mediaGeometrica(valori: List<Double>): Double? {
    if (valori.isEmpty() || valori.any { it <= 0 }) return null
    var prodotto = 1.0
    for (v in valori) prodotto *= v
    return Math.pow(prodotto, 1.0 / valori.size)
}

fun percentuale(f: Double, decimali: Int = 2): String =
    String.format(Locale.ROOT, "%+.${decimali}f%%", (f - 1) * 100)

fun main() {
    val riga = readlnOrNull() ?: ""
    val numeri = leggiNumeri(riga)
    val media = if (numeri == null) null else mediaGeometrica(numeri)
    if (media == null) {
        println("Dati non validi")
        return
    }
    println("Media geometrica: ${String.format(Locale.ROOT, "%.4f", media)}")
    println("Crescita media annua: ${percentuale(media)}")
}
```
:::

:::recap
- fun nome(param: Tipo): TipoRitorno { … }; Unit al posto di void, sottinteso.
- Forma breve: fun quadrato(x: Int) = x * x.
- Parametri con valore predefinito e argomenti con nome sostituiscono molti overload; vararg per un numero variabile di argomenti.
- Le funzioni sono valori: lambda { x -> … }, parametro implicito it, tipo (Int) -> Int.
:::
