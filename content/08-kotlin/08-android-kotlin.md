---
id: c8-android
title: App Android in Kotlin
goal: Scrivere un'activity in Kotlin, collegare i componenti con lateinit e findViewById, gestire i clic con le lambda e separare la logica in classi Kotlin.
minutes: 25
---

## La stessa app, in Kotlin
Quando crei un progetto in Android Studio puoi scegliere **Kotlin** come linguaggio: Manifest, layout XML, risorse e `build.gradle` restano identici a quelli che conosci. Cambia solo il codice delle activity, che finisce in file `.kt`.

Un **contatore** che aumenta a ogni tocco:

```xml
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:orientation="vertical" android:gravity="center"
    android:layout_width="match_parent" android:layout_height="match_parent">
    <TextView android:id="@+id/valore" android:text="0" android:textSize="64sp"
        android:layout_width="wrap_content" android:layout_height="wrap_content"/>
    <Button android:id="@+id/incrementa" android:text="@string/incrementa"
        android:layout_width="wrap_content" android:layout_height="wrap_content"/>
    <Button android:id="@+id/azzera" android:text="@string/azzera"
        android:layout_width="wrap_content" android:layout_height="wrap_content"/>
</LinearLayout>
```

```kotlin
class MainActivity : AppCompatActivity() {
    private var contatore = 0
    private lateinit var valore: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        valore = findViewById(R.id.valore)
        findViewById<Button>(R.id.incrementa).setOnClickListener {
            contatore++
            mostra()
        }
        findViewById<Button>(R.id.azzera).setOnClickListener {
            contatore = 0
            mostra()
            Toast.makeText(this, R.string.azzerato, Toast.LENGTH_SHORT).show()
        }
        mostra()
    }

    private fun mostra() {
        valore.text = contatore.toString()       // al posto di setText(...)
    }
}
```

Le differenze rispetto alla versione Java:

| Java | Kotlin |
|---|---|
| `extends AppCompatActivity` | `: AppCompatActivity()` |
| `@Override protected void onCreate(Bundle b)` | `override fun onCreate(savedInstanceState: Bundle?)`: il `?` dice che può essere `null` |
| `private TextView valore;` | `private lateinit var valore: TextView` |
| `b.setOnClickListener(v -> { … })` | `b.setOnClickListener { … }`: è una **lambda finale**, scritta fuori dalle parentesi |
| `valore.setText("…")`, `edit.getText()` | `valore.text = "…"`, `edit.text`: ogni coppia getter e setter Java diventa una **proprietà sintetica** |

**`lateinit`**, l'**inizializzazione ritardata**, dice al compilatore: «questa variabile non è nulla, ma la inizializzo più tardi» (in `onCreate`, perché prima di `setContentView` i componenti non esistono). Se la usi prima di assegnarla ottieni `UninitializedPropertyAccessException`, un errore chiaro al posto di un `NullPointerException`.

:::quiz
? Perché nell'activity si scrive `private lateinit var valore: TextView` invece di `private var valore: TextView? = null`?
+ Per non dover gestire un tipo annullabile ogni volta: la variabile sarà assegnata in onCreate prima di essere usata
- Perché le TextView non possono essere null
- Perché lateinit rende l'app più veloce
> Con il tipo annullabile ogni uso richiederebbe ?. o !!; lateinit promette al compilatore che il valore arriverà prima dell'uso.
:::

:::lessico
- **Inizializzazione ritardata** (lateinit): la dichiarazione di una proprietà non nulla a cui il valore viene assegnato dopo la creazione dell'oggetto.
- **Proprietà sintetica** (synthetic property): una coppia getter/setter di una classe Java usata in Kotlin come se fosse una proprietà, come `text`.
- **Lambda finale** (trailing lambda): la lambda passata come ultimo argomento scritta fuori dalle parentesi, come in `setOnClickListener { … }`.
:::

## La logica in classi separate
Come in Java, conviene tenere la logica fuori dall'activity, in un **modello indipendente dalla piattaforma**: classi Kotlin che non usano niente di Android. L'app **Corso in palestra** gestisce le iscrizioni a un corso con due giorni a settimana e un numero massimo di iscritti per giorno. Le classi del modello non sanno niente di Android, quindi si provano subito:

```kotlin run
class Partecipanti(val max: Int) {
    private val nomi = mutableListOf<String>()
    val numIscritti get() = nomi.size
    fun aggiungi(nome: String): Boolean {
        if (nomi.size >= max || nome.isBlank() || nomi.any { it.equals(nome, ignoreCase = true) }) return false
        nomi.add(nome.trim())
        return true
    }
}

class Corso(val nome: String, max: Int, val giorno1: String, val giorno2: String) {
    private val iscritti = arrayOf(Partecipanti(max), Partecipanti(max))
    fun aggiungiPartecipante(giorno: Int, nome: String) = iscritti[giorno - 1].aggiungi(nome)
    fun postiLiberi(giorno: Int) = iscritti[giorno - 1].let { it.max - it.numIscritti }
}

fun main() {
    val corso = Corso("Fitness", 2, "Martedì", "Giovedì")
    println(corso.aggiungiPartecipante(1, "Ada"))
    println(corso.aggiungiPartecipante(1, "ada"))       // c'è già
    println(corso.aggiungiPartecipante(1, "Bob"))
    println(corso.aggiungiPartecipante(1, "Cleo"))      // non c'è più posto
    println("${corso.giorno1}: posti liberi ${corso.postiLiberi(1)}")
    println("${corso.giorno2}: posti liberi ${corso.postiLiberi(2)}")
}
```

```output
true
false
true
false
Martedì: posti liberi 0
Giovedì: posti liberi 2
```

L'activity si limita a leggere l'interfaccia (una casella per il nome e due `RadioButton`, i **pulsanti di opzione**, per il giorno), chiamare il modello e mostrare il risultato:

```kotlin
class MainActivity : AppCompatActivity() {
    private val corso = Corso("Fitness", 5, "Martedì", "Giovedì")
    private lateinit var partecipante: EditText
    private lateinit var giorno1: RadioButton

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        partecipante = findViewById(R.id.partecipante)
        giorno1 = findViewById(R.id.giorno1)
        findViewById<TextView>(R.id.nomeCorso).text = corso.nome
        giorno1.text = corso.giorno1
        findViewById<RadioButton>(R.id.giorno2).text = corso.giorno2
        findViewById<Button>(R.id.iscrivi).setOnClickListener { iscrivi() }
    }

    private fun iscrivi() {
        val giorno = if (giorno1.isChecked) 1 else 2
        val ok = corso.aggiungiPartecipante(giorno, partecipante.text.toString())
        val msg = if (ok) R.string.iscritto else R.string.non_iscritto
        Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()
        if (ok) partecipante.text.clear()
    }
}
```

`isChecked` è la proprietà Kotlin del metodo Java `isChecked()` del `RadioButton`. In `postiLiberi` compare `let`, una **funzione di contesto let**: esegue il blocco sull'oggetto, chiamato `it`.

:::run
Premi **▶ Prova nell'editor** e aggiungi a `Corso` il metodo `pieno()`, vero quando non ci sono posti liberi in nessuno dei due giorni. In `main` iscrivi due persone anche al giovedì e stampa `"Corso pieno: ${corso.pieno()}"`.
expect: Corso pieno: true

```kotlin solution
class Partecipanti(val max: Int) {
    private val nomi = mutableListOf<String>()
    val numIscritti get() = nomi.size
    fun aggiungi(nome: String): Boolean {
        if (nomi.size >= max || nome.isBlank() || nomi.any { it.equals(nome, ignoreCase = true) }) return false
        nomi.add(nome.trim())
        return true
    }
}

class Corso(val nome: String, max: Int, val giorno1: String, val giorno2: String) {
    private val iscritti = arrayOf(Partecipanti(max), Partecipanti(max))
    fun aggiungiPartecipante(giorno: Int, nome: String) = iscritti[giorno - 1].aggiungi(nome)
    fun postiLiberi(giorno: Int) = iscritti[giorno - 1].let { it.max - it.numIscritti }
    fun pieno() = postiLiberi(1) == 0 && postiLiberi(2) == 0
}

fun main() {
    val corso = Corso("Fitness", 2, "Martedì", "Giovedì")
    corso.aggiungiPartecipante(1, "Ada")
    corso.aggiungiPartecipante(1, "Bob")
    corso.aggiungiPartecipante(2, "Cleo")
    corso.aggiungiPartecipante(2, "Dario")
    println("Corso pieno: ${corso.pieno()}")
}
```
:::

:::lessico
- **Pulsante di opzione** (radio button): un componente che permette di scegliere una sola voce tra più alternative.
- **Modello indipendente dalla piattaforma** (platform-independent model): le classi della logica che non usano librerie Android e si possono provare con la sola JVM.
- **Funzione di contesto let** (scope function let): la funzione che esegue un blocco sull'oggetto, chiamato `it` dentro il blocco.
:::

## Sfida
:::sfida
Scrivi la logica completa del **Corso in palestra** e provala con dei comandi. La prima riga contiene `nomeCorso max giorno1 giorno2` (per esempio `Fitness 3 Martedì Giovedì`). Poi comandi fino alla fine dell'input:

- `iscrivi g nome` (g è 1 o 2): stampa `nome iscritto a giorno` oppure `nome non iscritto: corso pieno`, `nome non iscritto: già iscritto` (stesso giorno, senza distinguere maiuscole), `Giorno non valido`;
- `ritira g nome`: stampa `nome ritirato da giorno` oppure `nome non risulta iscritto a giorno`;
- `elenco g`: stampa `giorno: nome1, nome2` in ordine di iscrizione oppure `giorno: nessun iscritto`;
- `riepilogo`: stampa `nomeCorso: n1/max giorno1, n2/max giorno2`.

Scrivi le classi `Partecipanti` e `Corso` e usa `when` per i comandi.

```kotlin starter
class Partecipanti(val max: Int) {
    val nomi = mutableListOf<String>()
}

class Corso(val nome: String, val max: Int, val giorno1: String, val giorno2: String) {
    val iscritti = arrayOf(Partecipanti(max), Partecipanti(max))
}

fun main() {
    val p = (readlnOrNull() ?: return).trim().split(" ")
    val corso = Corso(p[0], p[1].toInt(), p[2], p[3])
    // leggi i comandi
}
```

```test
Fitness 2 Martedì Giovedì
iscrivi 1 Ada
iscrivi 1 ada
iscrivi 1 Bob
iscrivi 1 Cleo
iscrivi 3 Dario
iscrivi 2 Cleo
elenco 1
ritira 1 Ada
ritira 2 Ada
iscrivi 1 Cleo
elenco 1
elenco 2
riepilogo
>>>
Ada iscritto a Martedì
ada non iscritto: già iscritto
Bob iscritto a Martedì
Cleo non iscritto: corso pieno
Giorno non valido
Cleo iscritto a Giovedì
Martedì: Ada, Bob
Ada ritirato da Martedì
Ada non risulta iscritto a Giovedì
Cleo iscritto a Martedì
Martedì: Bob, Cleo
Giovedì: Cleo
Fitness: 2/2 Martedì, 1/2 Giovedì
```

```test
Yoga 1 Lunedì Venerdì
elenco 2
riepilogo
>>>
Venerdì: nessun iscritto
Yoga: 0/1 Lunedì, 0/1 Venerdì
```

hint: Il controllo «già iscritto» va fatto prima di quello «corso pieno»; il ritiro usa `nomi.indexOfFirst { it.equals(nome, ignoreCase = true) }`.
hint: Scrivi in `Corso` una funzione `fun giorno(g: Int): String? = when (g) { 1 -> giorno1; 2 -> giorno2; else -> null }` e usala per controllare il giorno.

```kotlin solution
class Partecipanti(val max: Int) {
    val nomi = mutableListOf<String>()
    fun contiene(nome: String) = nomi.any { it.equals(nome, ignoreCase = true) }
    fun aggiungi(nome: String): String = when {
        contiene(nome) -> "già iscritto"
        nomi.size >= max -> "corso pieno"
        else -> { nomi.add(nome); "ok" }
    }
    fun ritira(nome: String): Boolean {
        val i = nomi.indexOfFirst { it.equals(nome, ignoreCase = true) }
        if (i < 0) return false
        nomi.removeAt(i)
        return true
    }
}

class Corso(val nome: String, val max: Int, val giorno1: String, val giorno2: String) {
    val iscritti = arrayOf(Partecipanti(max), Partecipanti(max))
    fun giorno(g: Int?): String? = when (g) { 1 -> giorno1; 2 -> giorno2; else -> null }
}

fun main() {
    val p = (readlnOrNull() ?: return).trim().split(" ")
    val corso = Corso(p[0], p[1].toInt(), p[2], p[3])
    while (true) {
        val riga = readlnOrNull() ?: break
        if (riga.isBlank()) continue
        val c = riga.trim().split(Regex("\\s+"), limit = 3)
        val g = c.getOrNull(1)?.toIntOrNull()
        val giorno = corso.giorno(g)
        val nome = c.getOrNull(2) ?: ""
        when (c[0]) {
            "iscrivi", "ritira", "elenco" -> {
                if (giorno == null || g == null) {
                    println("Giorno non valido")
                    continue
                }
                val lista = corso.iscritti[g - 1]
                when (c[0]) {
                    "iscrivi" -> {
                        val esito = lista.aggiungi(nome)
                        println(if (esito == "ok") "$nome iscritto a $giorno" else "$nome non iscritto: $esito")
                    }
                    "ritira" -> println(if (lista.ritira(nome)) "$nome ritirato da $giorno" else "$nome non risulta iscritto a $giorno")
                    else -> println("$giorno: " + if (lista.nomi.isEmpty()) "nessun iscritto" else lista.nomi.joinToString(", "))
                }
            }
            "riepilogo" -> println("${corso.nome}: ${corso.iscritti[0].nomi.size}/${corso.max} ${corso.giorno1}, ${corso.iscritti[1].nomi.size}/${corso.max} ${corso.giorno2}")
            else -> println("Comando non valido")
        }
    }
}
```
:::

:::recap
- Un progetto Android in Kotlin ha gli stessi file XML; cambia solo il codice delle activity (.kt).
- class MainActivity : AppCompatActivity(), override fun onCreate(savedInstanceState: Bundle?).
- lateinit var per i componenti collegati in onCreate con findViewById; setOnClickListener { … }; text e isChecked come proprietà.
- La logica sta in classi Kotlin indipendenti da Android, provabili con la sola JVM.
:::
