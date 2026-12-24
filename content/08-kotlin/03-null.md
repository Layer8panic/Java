---
id: c8-null
title: Valori nulli: la sicurezza di Kotlin
goal: Distinguere i tipi che ammettono null da quelli che non lo ammettono e usare ?., ?:, !! e i controlli per lavorare senza NullPointerException.
minutes: 20
---

## Il problema del null
In Java qualunque riferimento può valere `null`, e il compilatore non dice niente: l'errore arriva durante l'esecuzione, come `NullPointerException`. È probabilmente l'eccezione più frequente di tutto Java (l'hai incontrata con `getParameter`, `readLine`, le mappe).

Kotlin sposta il controllo **in compilazione**: è la **sicurezza rispetto al null** (*null safety*). Ogni tipo esiste in due versioni:

- `String`, un **tipo non annullabile**: **non può** valere `null`;
- `String?` (con il punto interrogativo), un **tipo annullabile**: **può** valere `null`.

```kotlin
var a: String = "ciao"
// a = null                 // errore di compilazione: Null can not be a value of a non-null type String
var b: String? = "ciao"
b = null                    // va bene
// println(b.length)        // errore: Only safe (?.) or non-null asserted (!!.) calls are allowed
```

Il compilatore non ti lascia usare un `String?` come se fosse un `String`: prima devi gestire il caso `null`. Così le eccezioni spariscono dalle esecuzioni e diventano errori segnalati mentre scrivi.

:::quiz
? Hai `val citta: String? = leggiCitta()` e scrivi `println(citta.length)`. Che cosa succede?
- Stampa la lunghezza, o 0 se la città manca
- Si ferma con una `NullPointerException` quando la città manca
  ! È quello che farebbe Java. In Kotlin il programma non parte nemmeno.
+ Non si compila: `citta` potrebbe essere `null`, e va controllata prima
> Il punto interrogativo nel tipo ricorda al compilatore, e a te, che il valore può mancare.
:::

:::lessico
- **Tipo annullabile** (nullable type): un tipo con il `?` finale, come `String?`, che ammette anche il valore `null`.
- **Tipo non annullabile** (non-null type): un tipo senza `?`, che il compilatore garantisce non sia mai `null`.
- **Sicurezza rispetto al null** (null safety): il sistema di Kotlin che impedisce in compilazione di usare un valore che potrebbe essere `null`.
:::

## Gli operatori per il null
| Operatore | Nome | Che cosa fa |
|---|---|---|
| `if (x != null)` | controllo | dentro il ramo `x` viene trattato come non nullo: è la **conversione automatica dopo un controllo** (*smart cast*) |
| `x?.length` | chiamata sicura | se `x` è `null` il risultato è `null`, altrimenti chiama `length` |
| `x ?: valore` | operatore Elvis | usa `x` se non è `null`, altrimenti il **valore predefinito** |
| `x!!` | asserzione di non nullità | «sono sicuro che non è null»: se lo è, lancia `NullPointerException` |
| `x?.let { … }` | let | esegue il blocco solo se `x` non è `null`, con il valore in `it` |

```kotlin run stdin="Ada\nLovelace"
fun main() {
    val nome: String? = readlnOrNull()
    val cognome: String? = readlnOrNull()
    val citta: String? = null

    println(nome?.length)                       // 3
    println(citta?.length)                      // null
    println(citta ?: "città sconosciuta")       // Elvis
    if (cognome != null) println("cognome lungo ${cognome.length}")   // smart cast
    nome?.let { println("Ciao ${it.uppercase()}") }
    val lunghezza = citta?.length ?: 0          // si combinano
    println(lunghezza)
}
```

```output
3
null
città sconosciuta
cognome lungo 8
Ciao ADA
0
```

L'Elvis si chiama così perché `?:` ruotato ricorda il ciuffo di Elvis Presley. Si usa spesso con `return` o `break` per uscire subito quando manca un dato: `val riga = readlnOrNull() ?: return`.

>! `!!` va usato pochissimo: rimette nel programma proprio l'eccezione che Kotlin cercava di eliminare. Se ti trovi a scrivere molti `!!`, è il segnale che manca un controllo.

:::quiz
? Che cosa vale `val n: String? = null; val l = n?.length ?: -1`?
- Lancia NullPointerException
- null
+ -1
> n?.length dà null perché n è null; l'Elvis sostituisce null con -1.
:::

:::lessico
- **Chiamata sicura** (safe call): l'operatore `?.` che chiama un metodo solo se l'oggetto non è `null`.
- **Operatore Elvis** (Elvis operator): l'operatore `?:` che fornisce un valore alternativo quando quello a sinistra è `null`.
- **Asserzione di non nullità** (non-null assertion): l'operatore `!!` che forza un valore annullabile e lancia un'eccezione se è `null`.
- **Conversione automatica dopo un controllo** (smart cast): il compilatore tratta una variabile come non nulla dopo che il codice ha controllato che non lo sia.
:::

## Null e codice Java
Quando Kotlin chiama una libreria Java non sa se un metodo può restituire `null` (in Java non c'è il `?`). Il tipo di ritorno diventa un **tipo piattaforma**, scritto nei messaggi come `String!`: Kotlin si fida, ma tocca a te controllare. Per esempio `System.getenv("CASA")` restituisce `null` se la variabile d'ambiente non esiste.

```kotlin run
fun main() {
    val mappa = HashMap<String, Int>()     // la classe di Java
    mappa["Ada"] = 9
    val voto: Int? = mappa["Bob"]          // get di una chiave che non c'è: null
    println(voto ?: "nessun voto")
    val casa: String? = System.getenv("VARIABILE_CHE_NON_ESISTE")
    println(casa?.lowercase() ?: "variabile non impostata")
}
```

```output
nessun voto
variabile non impostata
```

:::run
Premi **▶ Prova nell'editor**: leggi un numero con `readlnOrNull()?.toIntOrNull()` e stampa il suo quadrato, oppure `Numero non valido` se manca o non è un numero. Prova con l'input `7`.
input: 7
expect: 49

```kotlin solution
fun main() {
    val n = readlnOrNull()?.trim()?.toIntOrNull()
    if (n == null) println("Numero non valido") else println(n * n)
}
```
:::

:::lessico
- **Tipo piattaforma** (platform type): il tipo di un valore che arriva da codice Java, di cui Kotlin non sa se può essere `null`.
- **Valore predefinito** (default value): il valore usato al posto di uno mancante, spesso fornito con l'Elvis.
:::

## Sfida
:::sfida
**Rubrica con dati mancanti.** Leggi righe `nome;telefono;email` fino alla fine dell'input; telefono ed email possono essere vuoti (per esempio `Bob;;bob@x.it`). Il nome non può essere vuoto: la riga si scarta con `Riga senza nome`.

Poi stampa per ogni contatto, nell'ordine di lettura, `nome: tel telefono, email email`, scrivendo `-` al posto di un dato mancante. Alla fine stampa `Senza telefono: n` e `Senza email: m`; se tutti hanno entrambi i dati stampa invece `Rubrica completa`.

Usa i tipi `String?` per i dati che possono mancare.

```kotlin starter
fun vuotoANull(s: String?): String? = if (s.isNullOrBlank()) null else s.trim()

fun main() {
    // leggi e memorizza i contatti
}
```

```test
Ada;333111;ada@x.it
Bob;;bob@x.it
;444;nessuno@x.it
Cleo;555
Dario
>>>
Riga senza nome
Ada: tel 333111, email ada@x.it
Bob: tel -, email bob@x.it
Cleo: tel 555, email -
Dario: tel -, email -
Senza telefono: 2
Senza email: 2
```

```test
Ada;333;ada@x.it
>>>
Ada: tel 333, email ada@x.it
Rubrica completa
```

hint: `split(";")` può restituire meno di tre pezzi: `p.getOrNull(1)` restituisce `null` invece di lanciare un'eccezione.
hint: Conta i dati mancanti con `count { it.tel == null }` su una lista di oggetti, oppure con due contatori `var`.

```kotlin solution
fun vuotoANull(s: String?): String? = if (s.isNullOrBlank()) null else s.trim()

class Contatto(val nome: String, val tel: String?, val email: String?)

fun main() {
    val rubrica = mutableListOf<Contatto>()
    while (true) {
        val riga = readlnOrNull() ?: break
        if (riga.isBlank()) continue
        val p = riga.split(";")
        val nome = vuotoANull(p.getOrNull(0))
        if (nome == null) {
            println("Riga senza nome")
            continue
        }
        rubrica.add(Contatto(nome, vuotoANull(p.getOrNull(1)), vuotoANull(p.getOrNull(2))))
    }
    for (c in rubrica) {
        println("${c.nome}: tel ${c.tel ?: "-"}, email ${c.email ?: "-"}")
    }
    val senzaTel = rubrica.count { it.tel == null }
    val senzaEmail = rubrica.count { it.email == null }
    if (senzaTel == 0 && senzaEmail == 0) {
        println("Rubrica completa")
    } else {
        println("Senza telefono: $senzaTel")
        println("Senza email: $senzaEmail")
    }
}
```
:::

:::recap
- String non ammette null, String? sì: il compilatore impedisce di usare un tipo annullabile senza controllo.
- if (x != null) attiva lo smart cast; x?.metodo() è la chiamata sicura; x ?: alternativa è l'Elvis; x!! forza e può lanciare l'eccezione.
- x?.let { … } esegue il blocco solo se x non è null.
- I valori che arrivano da Java hanno tipo piattaforma: vanno controllati.
:::
