---
id: c7-widget
title: Etichette, caselle di testo, pulsanti e strings.xml
goal: Usare TextView, EditText e Button, gestire il clic con onClick o con un listener, leggere e convertire i dati inseriti e tenere i testi in strings.xml.
minutes: 25
---

## I tre componenti di base
Nella **Palette** di Android Studio trovi i componenti grafici (*widget*), raggruppati per tipo. I tre che userai sempre:

| Componente | Classe | Gruppo della Palette | A che cosa serve |
|---|---|---|---|
| etichetta | `TextView` | Common | mostrare un testo: descrizioni, risultati |
| casella di testo | `EditText` | Text | far scrivere l'utente |
| pulsante | `Button` | Buttons | avviare un'azione |

Nel gruppo *Text* ci sono varianti di `EditText` già pronte per numeri, password, email, telefono e date. In XML la differenza è il **tipo di input**, l'attributo `inputType`, che sceglie anche la tastiera mostrata al telefono:

```xml
<EditText android:id="@+id/larghezza"
    android:inputType="number"
    android:hint="Larghezza in pixel"
    android:layout_width="match_parent" android:layout_height="wrap_content"/>
```

| `inputType` | Tastiera |
|---|---|
| `text` | normale |
| `number`, `numberDecimal`, `numberSigned` | solo cifre (con virgola, con segno) |
| `textPassword` | testo nascosto |
| `textEmailAddress` | con la @ in evidenza |
| `phone` | tastierino telefonico |

L'attributo `hint` mostra un suggerimento in grigio che sparisce quando l'utente scrive.

:::quiz
? L'utente deve scrivere la sua età. Quale `inputType` scegli?
- `text`
  ! Funziona, ma mostra la tastiera con le lettere: sbagliare è più facile.
+ `number`
- `phone`
  ! Mostra un tastierino, ma accetta anche simboli come + e *.
> La tastiera giusta fa risparmiare tempo e previene gli errori prima ancora di controllarli.
:::

:::lessico
- **Widget** (widget): un componente grafico dell'interfaccia, come un'etichetta, una casella o un pulsante.
- **Tipo di input** (input type): l'attributo che dice ad Android che dato si aspetta una casella e quale tastiera mostrare.
- **Suggerimento** (hint): il testo grigio dentro una casella vuota che spiega che cosa scriverci.
:::

## Gestire il clic
Il metodo che reagisce al clic è il **gestore dell'evento**. Ci sono due modi per collegarlo. Il primo, il più rapido, è l'attributo `onClick` nel layout, che indica il nome di un metodo pubblico dell'activity con un parametro `View`:

```xml
<Button android:id="@+id/calcola" android:text="@string/calcola"
    android:onClick="calcola"
    android:layout_width="wrap_content" android:layout_height="wrap_content"/>
```

```java
public void calcola(View view) {
    // azioni da eseguire al clic
}
```

Il secondo è un **ascoltatore del clic** (*listener*) scritto nel codice, come in Swing; è il modo consigliato oggi, perché un errore nel nome del metodo viene segnalato già in compilazione:

```java
Button calcola = findViewById(R.id.calcola);
calcola.setOnClickListener(v -> calcola());
```

:::quiz
? Nel layout hai scritto `android:onClick="calcola"`, ma nell'activity il metodo si chiama `calcolo`. Quando te ne accorgi?
- Durante la compilazione
  ! È il vantaggio di `setOnClickListener`: lì un nome sbagliato non si compila.
+ Quando tocchi il pulsante: l'app si chiude con un errore
- Mai: il pulsante non fa niente
> Il nome scritto nell'XML è solo un testo, e il compilatore Java non lo controlla.
:::

## Leggere e controllare i dati
`getText()` di una `EditText` restituisce un oggetto `Editable`: lo si trasforma in stringa con `toString()` e poi lo si converte. Anche con `inputType="number"` l'utente può lasciare la casella vuota, quindi il controllo serve sempre:

```java
public void calcola(View view) {
    EditText l = findViewById(R.id.larghezza), a = findViewById(R.id.altezza);
    TextView risultato = findViewById(R.id.risultato);
    String sl = l.getText().toString().trim(), sa = a.getText().toString().trim();
    if (sl.isEmpty()) { l.setError(getString(R.string.campo_obbligatorio)); return; }
    if (sa.isEmpty()) { a.setError(getString(R.string.campo_obbligatorio)); return; }
    try {
        long pixel = Long.parseLong(sl) * Long.parseLong(sa);
        risultato.setText(getString(R.string.megapixel, pixel / 1_000_000.0));
    } catch (NumberFormatException e) {
        risultato.setText(R.string.numero_non_valido);
    }
}
```

`setError` mostra un punto esclamativo rosso sulla casella con il **messaggio di errore sul campo**: è il modo standard di Android per indicare un campo sbagliato.

:::quiz
? La casella ha `inputType="number"`. Perché controlli lo stesso che non sia vuota?
- Perché l'utente potrebbe scrivere delle lettere
  ! Con la tastiera numerica è difficile. Il caso tipico è un altro.
+ Perché l'utente può non scriverci niente, e `Long.parseLong("")` lancia un'eccezione
- Non serve: ci pensa già `inputType`
> Il tipo di input sceglie la tastiera, non obbliga a usarla.
:::

:::lessico
- **Gestore dell'evento** (event handler): il metodo eseguito quando si verifica un evento, come il tocco di un pulsante.
- **Ascoltatore del clic** (click listener): l'oggetto, spesso una lambda, registrato con `setOnClickListener`.
- **Messaggio di errore sul campo** (field error): l'avviso che `setError` mostra accanto a una casella compilata male.
:::

## Il file strings.xml
Scrivere i testi direttamente nel layout (`android:text="Calcola"`), il cosiddetto **testo cablato**, funziona, ma Android Studio lo segnala come avviso. Ogni testo dovrebbe essere una **risorsa stringa**, scritta in `res/values/strings.xml` e richiamata con `@string/nome`:

```xml
<resources>
    <string name="app_name">Megapixel</string>
    <string name="calcola">Calcola</string>
    <string name="campo_obbligatorio">Campo obbligatorio</string>
    <string name="numero_non_valido">Inserisci numeri interi</string>
    <string name="megapixel">La fotocamera ha %1$.1f megapixel</string>
    <string name="saluto">Ciao %1$s, hai %2$d messaggi</string>
</resources>
```

I vantaggi: i testi sono tutti in un posto, si traducono senza toccare il codice (lo vedrai nella prossima lezione) e lo stesso testo si riusa in più schermate.

I **segnaposto** `%1$s`, `%2$d`, `%1$.1f` funzionano come in `String.format`: il numero indica quale argomento usare, la lettera il tipo (`s` stringa, `d` intero, `f` decimale). Nel codice: `getString(R.string.saluto, "Ada", 3)`. Il numero di posizione permette ai traduttori di cambiare l'ordine delle parole senza toccare il codice.

`String.format` usa gli stessi segnaposto, quindi le frasi si possono provare anche qui:

```java run
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        String megapixel = "La fotocamera ha %1$.1f megapixel";       // come in strings.xml
        long larghezza = 4000, altezza = 3000;
        System.out.println(String.format(Locale.ROOT, megapixel, larghezza * altezza / 1_000_000.0));
    }
}
```

```output
La fotocamera ha 12.0 megapixel
```

:::run
Premi **▶ Prova nell'editor** e aggiungi la risorsa `Ciao %1$s, hai %2$d messaggi`: riempila con `"Ada"` e 3 e stampala.
expect: Ciao Ada, hai 3 messaggi

```java solution
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        String megapixel = "La fotocamera ha %1$.1f megapixel";
        long larghezza = 4000, altezza = 3000;
        System.out.println(String.format(Locale.ROOT, megapixel, larghezza * altezza / 1_000_000.0));

        String saluto = "Ciao %1$s, hai %2$d messaggi";
        System.out.println(String.format(saluto, "Ada", 3));
    }
}
```
:::

:::lessico
- **Risorsa stringa** (string resource): un testo dichiarato in `strings.xml` e richiamato con `@string/nome` o `getString`.
- **Segnaposto** (placeholder, format specifier): la parte `%1$s` di una stringa che viene sostituita da un valore.
- **Testo cablato** (hardcoded string): un testo scritto direttamente nel codice o nel layout invece che nelle risorse.
:::

## Sfida
:::sfida
Scrivi la logica del pulsante **Calcola** dell'app Megapixel, quella che in Android sta nel metodo `calcola`. Leggi due righe, il contenuto delle caselle larghezza e altezza (possono essere vuote o contenere spazi). Per ogni casella vuota stampa `larghezza: Campo obbligatorio` o `altezza: Campo obbligatorio`, come farebbe `setError`. Se una casella non contiene un numero intero positivo stampa `Inserisci numeri interi`.

Se tutto va bene stampa la risorsa `La fotocamera ha %1$.1f megapixel` riempita con `String.format(Locale.ROOT, …)`.

```java starter
import java.util.Locale;
import java.util.Scanner;

public class Main {
    static final String MEGAPIXEL = "La fotocamera ha %1$.1f megapixel";

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String sl = in.hasNextLine() ? in.nextLine().trim() : "";
        String sa = in.hasNextLine() ? in.nextLine().trim() : "";
        // controlla i campi e calcola
    }
}
```

```test
4000
3000
>>>
La fotocamera ha 12.0 megapixel
```

```test
 
3000
>>>
larghezza: Campo obbligatorio
```

```test
4000
tremila
>>>
Inserisci numeri interi
```

```test


>>>
larghezza: Campo obbligatorio
altezza: Campo obbligatorio
```

hint: Controlla prima i campi vuoti con `isEmpty()`, ognuno con il suo messaggio, e fermati con `return` se almeno uno è vuoto.
hint: Poi converti con `Long.parseLong` dentro un `try`; se il risultato è minore o uguale a 0 consideralo non valido anche lui.

```java solution
import java.util.Locale;
import java.util.Scanner;

public class Main {
    static final String MEGAPIXEL = "La fotocamera ha %1$.1f megapixel";

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String sl = in.hasNextLine() ? in.nextLine().trim() : "";
        String sa = in.hasNextLine() ? in.nextLine().trim() : "";
        if (sl.isEmpty()) System.out.println("larghezza: Campo obbligatorio");
        if (sa.isEmpty()) System.out.println("altezza: Campo obbligatorio");
        if (sl.isEmpty() || sa.isEmpty()) return;
        try {
            long l = Long.parseLong(sl), a = Long.parseLong(sa);
            if (l <= 0 || a <= 0) throw new NumberFormatException();
            System.out.println(String.format(Locale.ROOT, MEGAPIXEL, l * a / 1_000_000.0));
        } catch (NumberFormatException e) {
            System.out.println("Inserisci numeri interi");
        }
    }
}
```
:::

:::recap
- TextView mostra testi, EditText li fa inserire (inputType sceglie la tastiera, hint suggerisce), Button avvia un'azione.
- Il clic si gestisce con l'attributo onClick (metodo pubblico con parametro View) o con setOnClickListener.
- getText().toString(), trim, controllo del campo vuoto, conversione in un try; setError segnala il campo sbagliato.
- I testi vanno in res/values/strings.xml e si usano con @string/nome o getString(R.string.nome, argomenti).
- I segnaposto %1$s, %2$d, %1$.1f indicano posizione e tipo dell'argomento.
:::
