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

Nel gruppo *Text* ci sono varianti di `EditText` già pronte per numeri, password, email, telefono e date. In XML la differenza è l'attributo **`inputType`**, che sceglie anche la tastiera mostrata al telefono:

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

:::lessico
- **Widget** (widget): un componente grafico dell'interfaccia, come un'etichetta, una casella o un pulsante.
- **Tipo di input** (input type): l'attributo che dice ad Android che dato si aspetta una casella e quale tastiera mostrare.
- **Suggerimento** (hint): il testo grigio dentro una casella vuota che spiega che cosa scriverci.
:::

## Gestire il clic
Ci sono due modi. Il primo, il più rapido, è l'attributo `onClick` nel layout, che indica il nome di un metodo pubblico dell'activity con un parametro `View`:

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

Il secondo è un **listener** scritto nel codice, come in Swing; è il modo consigliato oggi, perché un errore nel nome del metodo viene segnalato già in compilazione:

```java
Button calcola = findViewById(R.id.calcola);
calcola.setOnClickListener(v -> calcola());
```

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

`setError` mostra un punto esclamativo rosso sulla casella con il messaggio: è il modo standard di Android per indicare un campo sbagliato.

:::lessico
- **Gestore dell'evento** (event handler): il metodo eseguito quando si verifica un evento, come il tocco di un pulsante.
- **Ascoltatore del clic** (click listener): l'oggetto, spesso una lambda, registrato con `setOnClickListener`.
- **Messaggio di errore sul campo** (field error): l'avviso che `setError` mostra accanto a una casella compilata male.
:::

## Il file strings.xml
Scrivere i testi direttamente nel layout (`android:text="Calcola"`) funziona, ma Android Studio lo segnala come avviso. Lo stile corretto è mettere tutti i testi in **`res/values/strings.xml`** e richiamarli con `@string/nome`:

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

:::quiz
? Che cosa scrive `getString(R.string.saluto, "Ada", 3)` con la risorsa `Ciao %1$s, hai %2$d messaggi`?
+ Ciao Ada, hai 3 messaggi
- Ciao 3, hai Ada messaggi
- Ciao %1$s, hai %2$d messaggi
> %1$ prende il primo argomento dopo l'identificativo, %2$ il secondo.
:::

:::run
Una fotocamera con sensore da 4000 × 3000 pixel: quanti megapixel? Premi **▶ Prova nell'editor**. `String.format` usa gli stessi segnaposto posizionali di strings.xml.
expect: La fotocamera ha 12.0 megapixel

```java solution
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        String risorsa = "La fotocamera ha %1$.1f megapixel";
        long larghezza = 4000, altezza = 3000;
        double mp = larghezza * altezza / 1_000_000.0;
        System.out.println(String.format(Locale.ROOT, risorsa, mp));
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
Scrivi il `getString` di Android. Leggi le righe di uno `strings.xml` semplificato, una risorsa per riga nel formato `nome=testo`, fino a `---`. Poi leggi richieste nel formato `nome arg1 arg2 …` (gli argomenti sono parole senza spazi) fino alla fine.

Per ogni richiesta stampa il testo con i segnaposto sostituiti:

- `%N$s` diventa l'argomento N così com'è;
- `%N$d` diventa l'argomento N, che deve essere un intero, altrimenti stampa `Errore: argomento N non intero`;
- se manca l'argomento N stampa `Errore: manca l'argomento N`;
- se la risorsa non esiste stampa `Errore: risorsa nome non trovata`.

In caso di errore si stampa solo il primo errore incontrato, scorrendo il testo da sinistra.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, String> risorse = new HashMap<>();
        while (in.hasNextLine()) {
            String r = in.nextLine();
            if (r.equals("---")) break;
            int u = r.indexOf('=');
            risorse.put(r.substring(0, u), r.substring(u + 1));
        }
        // rispondi alle richieste
    }
}
```

```test
saluto=Ciao %1$s, hai %2$d messaggi
inverso=%2$s viene prima di %1$s
mp=Foto da %1$d megapixel
---
saluto Ada 3
inverso uno due
mp dodici
saluto Bob
titolo
>>>
Ciao Ada, hai 3 messaggi
due viene prima di uno
Errore: argomento 1 non intero
Errore: manca l'argomento 2
Errore: risorsa titolo non trovata
```

hint: Dividi la richiesta con `split(" ")`: il primo pezzo è il nome, gli altri gli argomenti (l'argomento N è `parti[N]`).
hint: Scorri il testo carattere per carattere: quando trovi `%`, leggi le cifre fino a `$`, poi la lettera `s` o `d`.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, String> risorse = new HashMap<>();
        while (in.hasNextLine()) {
            String r = in.nextLine();
            if (r.equals("---")) break;
            int u = r.indexOf('=');
            risorse.put(r.substring(0, u), r.substring(u + 1));
        }
        while (in.hasNextLine()) {
            String riga = in.nextLine().trim();
            if (riga.isEmpty()) continue;
            String[] parti = riga.split(" ");
            String testo = risorse.get(parti[0]);
            if (testo == null) {
                System.out.println("Errore: risorsa " + parti[0] + " non trovata");
                continue;
            }
            StringBuilder out = new StringBuilder();
            String errore = null;
            int i = 0;
            while (i < testo.length() && errore == null) {
                char c = testo.charAt(i);
                int dollaro = c == '%' ? testo.indexOf('$', i) : -1;
                if (dollaro > i + 1 && dollaro + 1 < testo.length()
                        && testo.substring(i + 1, dollaro).matches("\\d+")) {
                    int n = Integer.parseInt(testo.substring(i + 1, dollaro));
                    char tipo = testo.charAt(dollaro + 1);
                    if (n >= parti.length) {
                        errore = "Errore: manca l'argomento " + n;
                    } else if (tipo == 'd' && !parti[n].matches("-?\\d+")) {
                        errore = "Errore: argomento " + n + " non intero";
                    } else {
                        out.append(parti[n]);
                    }
                    i = dollaro + 2;
                } else {
                    out.append(c);
                    i++;
                }
            }
            System.out.println(errore != null ? errore : out.toString());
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
