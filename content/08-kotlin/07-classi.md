---
id: c8-classi
title: Classi, oggetti ed ereditarietà
goal: Scrivere classi con costruttore primario, proprietà, blocco init e metodi, usare le data class e l'ereditarietà con open e override.
minutes: 25
---

## Una classe in una riga
In Java una classe con due attributi privati, costruttore, getter e setter occupava venti righe. In Kotlin il **costruttore primario** sta nell'intestazione e, con `val` o `var` davanti ai parametri, crea direttamente le **proprietà**:

```kotlin
class Rettangolo(val base: Double, val altezza: Double) {
    fun area() = base * altezza
    fun perimetro() = 2 * (base + altezza)
}
```

```java
// l'equivalente Java
public class Rettangolo {
    private final double base, altezza;
    public Rettangolo(double base, double altezza) { this.base = base; this.altezza = altezza; }
    public double getBase() { return base; }
    public double getAltezza() { return altezza; }
    public double area() { return base * altezza; }
    public double perimetro() { return 2 * (base + altezza); }
}
```

Gli oggetti si creano **senza `new`**: `val r = Rettangolo(3.0, 4.0)`. Le proprietà si leggono con il punto, `r.base`; dietro c'è comunque un getter, generato dal compilatore (e un setter per le `var`). Le proprietà sono **pubbliche** per default; per nasconderle si scrive `private val`.

Il **blocco di inizializzazione** `init` viene eseguito alla creazione dell'oggetto: è il posto per controllare i parametri. `require(condizione) { "messaggio" }` lancia `IllegalArgumentException` se la condizione è falsa. Una proprietà con `get()` e senza valore memorizzato, come `quadrato` qui sotto, è una **proprietà calcolata**: il risultato si ricalcola a ogni lettura.

```kotlin run
class Rettangolo(val base: Double, val altezza: Double) {
    init {
        require(base > 0 && altezza > 0) { "dimensioni non positive: $base x $altezza" }
    }
    val quadrato: Boolean get() = base == altezza      // proprietà calcolata
    fun area() = base * altezza
    override fun toString() = "Rettangolo $base x $altezza"
}

fun main() {
    val r = Rettangolo(3.0, 4.0)
    println("$r: area ${r.area()}, quadrato ${r.quadrato}")
    try {
        Rettangolo(-1.0, 2.0)
    } catch (e: IllegalArgumentException) {
        println("Errore: ${e.message}")
    }
}
```

```output
Rettangolo 3.0 x 4.0: area 12.0, quadrato false
Errore: dimensioni non positive: -1.0 x 2.0
```

:::run
Premi **▶ Prova nell'editor** e aggiungi alla classe una seconda proprietà calcolata, `perimetro`. In `main` stampa `"Perimetro: ${r.perimetro}"`, senza parentesi: si legge come un dato, non si chiama come un metodo.
expect: Perimetro: 14.0

```kotlin solution
class Rettangolo(val base: Double, val altezza: Double) {
    init {
        require(base > 0 && altezza > 0) { "dimensioni non positive: $base x $altezza" }
    }

    val quadrato: Boolean get() = base == altezza
    val perimetro: Double get() = 2 * (base + altezza)

    fun area() = base * altezza

    override fun toString() = "Rettangolo $base x $altezza"
}

fun main() {
    val r = Rettangolo(3.0, 4.0)
    println("$r: area ${r.area()}, quadrato ${r.quadrato}")
    println("Perimetro: ${r.perimetro}")
}
```
:::

:::lessico
- **Costruttore primario** (primary constructor): il costruttore dichiarato nell'intestazione della classe, tra parentesi dopo il nome.
- **Proprietà** (property): un dato dell'oggetto con getter (e setter se è `var`) generati automaticamente.
- **Blocco di inizializzazione** (init block): il codice eseguito alla creazione di ogni oggetto, subito dopo il costruttore primario.
- **Proprietà calcolata** (computed property): una proprietà senza valore memorizzato, il cui getter calcola il risultato ogni volta.
:::

## Data class
Molte classi servono solo a tenere dei dati. Con **`data class`**, la **classe di dati**, Kotlin genera da solo `equals`, `hashCode`, `toString`, `copy` (la **copia con modifiche**: un oggetto uguale con alcuni campi cambiati) e la scomposizione nei componenti: è il `record` di Java, ma con più funzioni.

```kotlin run
data class Studente(val nome: String, val classe: String, val media: Double)

fun main() {
    val a = Studente("Ada", "4A", 8.5)
    val b = Studente("Ada", "4A", 8.5)
    println(a)                     // toString generato
    println(a == b)                // equals generato: confronta i campi
    val c = a.copy(media = 9.0)    // copia con un campo cambiato
    val (nome, classe, media) = c  // scomposizione
    println("$nome $classe $media")
    println(setOf(a, b, c).size)   // hashCode generato: a e b contano una volta
}
```

```output
Studente(nome=Ada, classe=4A, media=8.5)
true
Ada 4A 9.0
2
```

:::quiz
? Che cosa genera il compilatore per una `data class` e non per una classe normale?
+ equals, hashCode, toString, copy e le funzioni per la scomposizione
- Solo il costruttore
- I setter per tutte le proprietà
> Il costruttore e i getter ci sono in ogni classe; data class aggiunge i metodi basati sui valori delle proprietà.
:::

:::lessico
- **Classe di dati** (data class): una classe che serve a contenere dati, per cui il compilatore genera equals, hashCode, toString e copy.
- **Copia con modifiche** (copy): la funzione che crea un nuovo oggetto uguale all'originale tranne i campi indicati.
:::

## Ereditarietà
In Kotlin le classi sono **chiuse** per default (come se fossero `final` in Java): per poterle estendere bisogna dichiararle **`open`**: una **classe aperta**. Lo stesso vale per i metodi: si possono ridefinire solo se sono `open`, e la **ridefinizione** richiede di scrivere **`override`** (obbligatorio, non un'annotazione facoltativa come `@Override`).

```kotlin run
open class Figura(val nome: String) {
    open fun area(): Double = 0.0
    fun descrivi() = "$nome di area ${"%.2f".format(java.util.Locale.ROOT, area())}"
}

class Cerchio(val raggio: Double) : Figura("cerchio") {
    override fun area() = Math.PI * raggio * raggio
}

class Quadrato(val lato: Double) : Figura("quadrato") {
    override fun area() = lato * lato
}

abstract class Solido(val nome: String) {
    abstract fun volume(): Double        // le classi astratte sono già aperte
}

fun main() {
    val figure: List<Figura> = listOf(Cerchio(1.0), Quadrato(2.0))
    for (f in figure) println(f.descrivi())                  // polimorfismo
    val cubo = object : Solido("cubo") { override fun volume() = 8.0 }
    println("${cubo.nome}: ${cubo.volume()}")
    for (f in figure) if (f is Cerchio) println("raggio ${f.raggio}")   // smart cast dopo is
}
```

```output
cerchio di area 3.14
quadrato di area 4.00
cubo: 8.0
raggio 1.0
```

Una classe `abstract`, la **classe astratta**, non si può istanziare ed è già aperta; con `object : Tipo { … }` si crea al volo un **oggetto anonimo**. La sottoclasse si scrive con i **due punti** e chiama subito il costruttore della superclasse: `class Cerchio(...) : Figura("cerchio")`. Le interfacce si implementano allo stesso modo, senza parentesi: `class A : Comparable<A>`. `is` sostituisce `instanceof` e, dopo il controllo, la variabile è già del tipo giusto (smart cast).

:::run
Premi **▶ Prova nell'editor** e aggiungi la sottoclasse `Triangolo`, con base e altezza. Metti nella lista un triangolo di base 3 e altezza 4: `descrivi()` funziona senza toccarlo.
expect: triangolo di area 6.00

```kotlin solution
open class Figura(val nome: String) {
    open fun area(): Double = 0.0
    fun descrivi() = "$nome di area ${"%.2f".format(java.util.Locale.ROOT, area())}"
}

class Cerchio(val raggio: Double) : Figura("cerchio") {
    override fun area() = Math.PI * raggio * raggio
}

class Quadrato(val lato: Double) : Figura("quadrato") {
    override fun area() = lato * lato
}

class Triangolo(val base: Double, val altezza: Double) : Figura("triangolo") {
    override fun area() = base * altezza / 2
}

fun main() {
    val figure: List<Figura> = listOf(Cerchio(1.0), Quadrato(2.0), Triangolo(3.0, 4.0))
    for (f in figure) println(f.descrivi())
}
```
:::

:::lessico
- **Classe aperta** (open class): una classe che si può estendere; in Kotlin le classi sono chiuse se non sono dichiarate `open`.
- **Ridefinizione** (override): la nuova versione di un metodo della superclasse scritta nella sottoclasse.
- **Classe astratta** (abstract class): una classe che non si può istanziare e che può avere metodi senza corpo.
- **Oggetto anonimo** (object expression): un oggetto creato al volo con `object : Tipo { … }`, senza dichiarare una classe con nome.
:::

## Sfida
:::sfida
**Insieme di rettangoli.** Leggi righe `nome base altezza` fino alla fine dell'input. Crea un oggetto `Rettangolo` per ogni riga valida: la classe deve controllare nel blocco `init` (con `require`) che base e altezza siano positive. Le righe non valide stampano `Scartato: nome (motivo)`, dove il motivo è `dati non numerici` oppure il messaggio dell'eccezione `dimensioni non positive`.

Poi stampa:

- ogni rettangolo in ordine di **area decrescente**, nel formato `nome: base x altezza, area A, perimetro P` (valori con un decimale), aggiungendo ` (quadrato)` se base e altezza sono uguali;
- `Area totale: T` con un decimale;
- `Quadrati: n`.

Se non ci sono rettangoli validi stampa `Nessun rettangolo`.

```kotlin starter
import java.util.Locale

class Rettangolo(val nome: String, val base: Double, val altezza: Double) {
    init {
        // controlla le dimensioni
    }
}

fun main() {
    val rettangoli = mutableListOf<Rettangolo>()
    // leggi le righe
}
```

```test
A 3 4
B 5 5
C x 2
D 2 -1
E 10 0.5
>>>
Scartato: C (dati non numerici)
Scartato: D (dimensioni non positive)
B: 5.0 x 5.0, area 25.0, perimetro 20.0 (quadrato)
A: 3.0 x 4.0, area 12.0, perimetro 14.0
E: 10.0 x 0.5, area 5.0, perimetro 21.0
Area totale: 42.0
Quadrati: 1
```

```test
Z 0 0
>>>
Scartato: Z (dimensioni non positive)
Nessun rettangolo
```

hint: Nel blocco `init`: `require(base > 0 && altezza > 0) { "dimensioni non positive" }`. Nel `main` crea l'oggetto dentro un `try` e nel `catch (e: IllegalArgumentException)` stampa `e.message`.
hint: Aggiungi alla classe `fun area() = base * altezza`, `fun perimetro() = 2 * (base + altezza)` e `val quadrato get() = base == altezza`; ordina con `sortedByDescending { it.area() }`.

```kotlin solution
import java.util.Locale

class Rettangolo(val nome: String, val base: Double, val altezza: Double) {
    init {
        require(base > 0 && altezza > 0) { "dimensioni non positive" }
    }
    val quadrato: Boolean get() = base == altezza
    fun area() = base * altezza
    fun perimetro() = 2 * (base + altezza)
}

fun uno(x: Double) = String.format(Locale.ROOT, "%.1f", x)

fun main() {
    val rettangoli = mutableListOf<Rettangolo>()
    while (true) {
        val riga = readlnOrNull() ?: break
        if (riga.isBlank()) continue
        val p = riga.trim().split(Regex("\\s+"))
        val nome = p[0]
        val b = p.getOrNull(1)?.toDoubleOrNull()
        val h = p.getOrNull(2)?.toDoubleOrNull()
        if (b == null || h == null) {
            println("Scartato: $nome (dati non numerici)")
            continue
        }
        try {
            rettangoli.add(Rettangolo(nome, b, h))
        } catch (e: IllegalArgumentException) {
            println("Scartato: $nome (${e.message})")
        }
    }
    if (rettangoli.isEmpty()) {
        println("Nessun rettangolo")
        return
    }
    for (r in rettangoli.sortedByDescending { it.area() }) {
        val q = if (r.quadrato) " (quadrato)" else ""
        println("${r.nome}: ${uno(r.base)} x ${uno(r.altezza)}, area ${uno(r.area())}, perimetro ${uno(r.perimetro())}$q")
    }
    println("Area totale: ${uno(rettangoli.sumOf { it.area() })}")
    println("Quadrati: ${rettangoli.count { it.quadrato }}")
}
```
:::

:::recap
- class Nome(val a: Tipo, var b: Tipo): costruttore primario e proprietà in una riga; oggetti creati senza new.
- init { require(…) } controlla i dati alla creazione; le proprietà possono essere calcolate con get().
- data class genera equals, hashCode, toString, copy e la scomposizione.
- Classi e metodi sono chiusi per default: open per estenderli, override obbligatorio; sottoclasse con : Super(argomenti).
- is controlla il tipo e fa lo smart cast; abstract e object : Tipo { } come in Java.
:::
