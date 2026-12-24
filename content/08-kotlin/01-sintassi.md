---
id: c8-sintassi
title: Kotlin: un Java più conciso
goal: Capire che cos'è Kotlin e come si lega a Java, scrivere e provare il primo programma con print, println e readln.
minutes: 20
---

## Che cos'è Kotlin
Questo è l'ultimo corso: un secondo linguaggio. Dopo sette corsi di Java lo imparerai in fretta, perché gira sulla stessa macchina virtuale e usa le stesse librerie. Da qui in poi l'editor parla Kotlin.

**Kotlin** è un linguaggio orientato agli oggetti creato dal 2011 da **JetBrains**, la stessa azienda di IntelliJ IDEA (su cui è costruito Android Studio). La versione 1.0 è del 2016; dal 2019 Google lo indica come linguaggio preferito per le app Android. È **open source** e gratuito.

Le sue caratteristiche principali:

- la sintassi viene da Java ma è più **concisa**: meno simboli, meno righe;
- ha piena **interoperabilità** con Java: un programma Kotlin può usare qualunque classe Java (`ArrayList`, `LocalDate`, `Scanner`) e viceversa;
- di solito si compila in **bytecode** per la JVM, come Java; può anche produrre programmi nativi per Windows, macOS e Linux o codice JavaScript (*Kotlin Multiplatform*);
- è progettato per evitare l'errore più comune di Java, la `NullPointerException` (lo vedrai nella lezione 3).

Il primo programma, nelle due versioni:

```kotlin
fun main() {
    println("Come ti chiami?")
}
```

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Come ti chiami?");
    }
}
```

Le differenze si vedono subito:

| Java | Kotlin |
|---|---|
| `main` deve stare in una classe | `main` è una **funzione di primo livello**, fuori da ogni classe |
| `public static void main(String[] args)` | `fun main()`: gli argomenti si scrivono solo se servono (`fun main(args: Array<String>)`) |
| `System.out.println(...)` | `println(...)` e `print(...)` |
| `;` obbligatorio | il punto e virgola a fine riga non serve |

:::quiz
? Quale di queste è una riga Kotlin corretta per scrivere un saluto?
- System.out.println("Ciao");
+ println("Ciao")
- print.ln("Ciao")
> In Kotlin println è una funzione disponibile ovunque, e il punto e virgola finale non serve.
:::

:::lessico
- **Funzione** (function): in Kotlin, un blocco di istruzioni con un nome, dichiarato con `fun`; corrisponde al metodo di Java.
- **Interoperabilità** (interoperability): la possibilità per due linguaggi di usare l'uno le classi dell'altro nello stesso progetto.
- **Funzione di primo livello** (top-level function): una funzione scritta direttamente nel file, fuori da qualunque classe.
:::

## Leggere e scrivere
`print` scrive senza andare a capo, `println` va a capo. Per leggere una riga dallo **standard input**, la tastiera, c'è **`readln()`**; dentro le stringhe, `$nome` inserisce il valore di una variabile (il **template di stringa**, *string template*, l'equivalente della concatenazione con `+`).

```kotlin run stdin="Ada"
fun main() {
    println("Come ti chiami?")
    // legge una riga dallo standard input
    val nome = readln()
    println("Ciao $nome")
}
```

```output
Come ti chiami?
Ciao Ada
```

`readln()` lancia un'eccezione se l'input è finito; **`readlnOrNull()`** in quel caso restituisce `null` ed è la scelta più sicura quando non sai quante righe arriveranno. I commenti sono gli stessi di Java: `//` per una riga, `/* … */` per più righe.

:::run
Premi **▶ Prova nell'editor** e chiedi anche la città: con `Ada` e `Torino` nel riquadro dell'input, su due righe, il programma deve stampare `Ciao Ada da Torino`.
input: Ada\nTorino
expect: Ciao Ada da Torino

```kotlin solution
fun main() {
    print("Nome: ")
    val nome = readln()
    print("Città: ")
    val citta = readln()
    println("Ciao $nome da $citta")
}
```
:::

:::lessico
- **Template di stringa** (string template): la sintassi `$nome` o `${espressione}` che inserisce un valore dentro una stringa.
- **Standard input** (standard input): il flusso da cui un programma legge i dati, di solito la tastiera.
:::

## Compilare ed eseguire
Per scrivere programmi Kotlin sul computer si usa **IntelliJ IDEA** (la *Community Edition* è gratuita): *New Project*, linguaggio **Kotlin**, build system *IntelliJ*, il JDK da usare. Il codice sta in `src/main/kotlin/Main.kt`: ogni **file sorgente Kotlin** ha estensione `.kt`. Con *Run* (Maiusc+F10) l'IDE compila ed esegue.

Il compilatore `kotlinc` trasforma `Main.kt` nel file **`MainKt.class`**: una classe Java a tutti gli effetti, con dentro il metodo statico `main`. Per questo un programma Kotlin si avvia con `java`, purché sia disponibile la libreria standard di Kotlin:

```bash
kotlinc Main.kt -include-runtime -d programma.jar
java -jar programma.jar
```

:::quiz
? Compili `Saluti.kt`, che contiene `fun main()`. Quale file ottieni?
- `Saluti.class`
  ! È la regola di Java. In Kotlin `main` sta fuori dalle classi, e il compilatore deve crearne una lui.
+ `SalutiKt.class`
- `Saluti.exe`
> Il compilatore prende il nome del file e aggiunge `Kt`: è una normale classe Java, con dentro il metodo `main`.
:::

:::lessico
- **Bytecode** (bytecode): il codice intermedio prodotto dal compilatore ed eseguito dalla Java Virtual Machine.
- **Libreria standard** (standard library): le classi e funzioni fornite con il linguaggio, come `println` e le collezioni di Kotlin.
- **File sorgente Kotlin** (Kotlin source file): un file con estensione `.kt` che contiene funzioni e classi Kotlin.
:::

## Sfida
:::sfida
**Registrazione dei contatti.** Leggi tre righe: nome, numero di telefono ed email. Stampa una sola riga nel formato

`Contatto: nome, Tel: numero, Email: email`

con il nome e l'email senza spazi all'inizio e alla fine e l'email in minuscolo. Se una delle tre righe manca o è vuota stampa `Dati incompleti`. Se l'email non contiene una `@` stampa `Email non valida`.

```kotlin starter
fun main() {
    val nome = readlnOrNull()
    val tel = readlnOrNull()
    val email = readlnOrNull()
    // controlla e stampa
}
```

```test
  Ada Lovelace
333 1234567
Ada@Example.org
>>>
Contatto: Ada Lovelace, Tel: 333 1234567, Email: ada@example.org
```

```test
Bob
3331234567
>>>
Dati incompleti
```

```test
Bob
3331234567
bob.example.org
>>>
Email non valida
```

hint: `readlnOrNull()` restituisce `null` se la riga manca: controlla con `nome == null || nome.isBlank()`.
hint: In Kotlin `trim()` e `lowercase()` funzionano come `trim()` e `toLowerCase()` di Java; `"@" in email` controlla se la contiene.

```kotlin solution
fun main() {
    val nome = readlnOrNull()
    val tel = readlnOrNull()
    val email = readlnOrNull()
    if (nome == null || tel == null || email == null || nome.isBlank() || tel.isBlank() || email.isBlank()) {
        println("Dati incompleti")
        return
    }
    val e = email.trim().lowercase()
    if ("@" !in e) {
        println("Email non valida")
        return
    }
    println("Contatto: ${nome.trim()}, Tel: ${tel.trim()}, Email: $e")
}
```
:::

:::recap
- Kotlin, di JetBrains, è conciso, interoperabile con Java e compilato in bytecode per la JVM; è il linguaggio consigliato per Android.
- Il programma parte da fun main(), fuori da ogni classe; niente punto e virgola.
- print e println scrivono, readln e readlnOrNull leggono una riga; $nome inserisce un valore nella stringa.
- I sorgenti sono file .kt; Main.kt diventa MainKt.class; si usa IntelliJ IDEA o kotlinc.
:::
