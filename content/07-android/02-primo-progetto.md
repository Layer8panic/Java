---
id: c7-progetto
title: La prima app: progetto, Manifest, layout e Gradle
goal: Creare un progetto in Android Studio, riconoscerne i file (Manifest, layout, activity, build.gradle), eseguirlo sull'emulatore e leggere i messaggi di Logcat.
minutes: 25
---

## Creare il progetto
Realizzare un'app Android passa sempre da quattro fasi:

1. **sviluppo**: si scrivono il codice Java e i file XML delle risorse;
2. **test e debug**: si prova l'app sugli emulatori e sui telefoni e si correggono gli errori;
3. **pubblicazione**: si prepara il pacchetto firmato e lo si carica su un negozio (lo vedrai alla fine del corso);
4. **manutenzione**: si correggono i difetti e si pubblicano nuove versioni.

Dalla schermata di benvenuto di Android Studio: **New Project**, poi si sceglie un modello (*Empty Views Activity* è il più semplice per Java) e si compilano:

| Campo | Esempio | Significato |
|---|---|---|
| Name | `Orario` | il nome che l'utente vedrà sotto l'icona |
| Package name | `it.scuola.orario` | il **nome del pacchetto**, identificativo **unico al mondo** dell'app: per convenzione il dominio al contrario |
| Save location | `…/AndroidStudioProjects/Orario` | la cartella del progetto |
| Language | Java | o Kotlin |
| Minimum SDK | API 28 | la versione minima di Android |

Con *Finish* Android Studio crea il progetto. Nel riquadro **Project** (vista *Android*) trovi:

```text
app/
├── manifests/AndroidManifest.xml     ← descrizione dell'app
├── java/it/scuola/orario/
│   └── MainActivity.java             ← il codice della schermata principale
└── res/                              ← le risorse
    ├── layout/activity_main.xml      ← il disegno della schermata
    ├── values/strings.xml            ← i testi
    ├── values/colors.xml, themes/    ← colori e tema grafico
    ├── drawable/                     ← immagini e forme
    └── mipmap/                       ← l'icona dell'app nelle varie risoluzioni
Gradle Scripts/build.gradle (Module :app)
```

:::quiz
? Sul telefono ci sono due app che si chiamano «Orario». Come fa Android a distinguerle?
- Dall'icona
- Dal nome dello sviluppatore
+ Dal nome del pacchetto, che è unico al mondo
> Nome e icona li può scegliere chiunque uguali. Il nome del pacchetto, come `it.scuola.orario`, no: per questo non si cambia mai dopo la pubblicazione.
:::

## Il Manifest
`AndroidManifest.xml` presenta l'app al sistema: nome, icona, schermate, permessi.

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET"/>
    <application
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:theme="@style/Theme.Orario">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>
    </application>
</manifest>
```

Il **filtro degli intent** (`intent-filter`) con `MAIN` e `LAUNCHER` dice che quella activity è il punto di partenza e che deve comparire tra le icone. Ogni nuova activity va dichiarata qui, altrimenti l'app si chiude con un errore quando provi ad aprirla.

:::quiz
? Aggiungi all'app una seconda activity, ma ti dimentichi di scriverla nel Manifest. Quando te ne accorgi?
- Durante la compilazione
  ! Il codice Java è corretto: per il compilatore va tutto bene.
+ Quando provi ad aprirla: l'app si chiude con un errore
- Mai, Android la aggiunge da solo
> Il sistema apre solo le activity che conosce, cioè quelle del Manifest.
:::

:::lessico
- **Manifest** (manifest file): il file `AndroidManifest.xml` che descrive al sistema l'app, le sue schermate e i permessi.
- **Nome del pacchetto** (package name, application ID): l'identificativo unico dell'app, scritto come un dominio al contrario.
- **Risorsa** (resource): un elemento non di codice, come un testo, un colore, un'immagine o un layout, salvato nella cartella `res`.
- **Filtro degli intent** (intent filter): la dichiarazione dei tipi di richiesta a cui un'activity risponde.
:::

## Il layout e l'activity
Il **layout** della schermata sta nel file `activity_main.xml` e si modifica in due modi: con l'editor grafico (**Design**), trascinando i componenti dalla *Palette* e impostandone le proprietà negli *Attributes*, oppure scrivendo l'XML (**Code**). Le due viste restano allineate.

```xml
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="match_parent"
    android:orientation="vertical" android:gravity="center" android:padding="16dp">
    <TextView android:id="@+id/orario" android:textSize="40sp"
        android:layout_width="wrap_content" android:layout_height="wrap_content"/>
    <Button android:id="@+id/aggiorna" android:text="@string/aggiorna"
        android:layout_width="wrap_content" android:layout_height="wrap_content"/>
</LinearLayout>
```

- `match_parent` occupa tutto lo spazio del contenitore, `wrap_content` solo quello che serve al contenuto;
- `dp` (*density-independent pixel*, il **pixel indipendente dalla densità**) è l'unità per le misure: ha la stessa dimensione reale su schermi con densità diverse; per i caratteri si usa `sp`, che rispetta anche la dimensione del testo scelta dall'utente;
- `@+id/orario` crea un identificativo che il codice Java userà per trovare il componente.

```java
public class MainActivity extends AppCompatActivity {
    private TextView orario;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        orario = findViewById(R.id.orario);
        Button aggiorna = findViewById(R.id.aggiorna);
        aggiorna.setOnClickListener(v -> mostraOra());
        mostraOra();
    }

    private void mostraOra() {
        String s = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"));
        orario.setText(s);
        Log.i("MainActivity", "Orario = " + s);
    }
}
```

La parte che costruisce il testo è Java normale, e si può provare senza telefono:

```java run
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

public class Main {
    static String testo(LocalTime ora) {
        return ora.format(DateTimeFormatter.ofPattern("HH:mm:ss"));
    }

    public static void main(String[] args) {
        System.out.println("Orario = " + testo(LocalTime.of(8, 5, 30)));
    }
}
```

```output
Orario = 08:05:30
```

:::run
Premi **▶ Prova nell'editor** e cambia il formato: l'app deve mostrare solo ore e minuti, separati da un punto.
expect: Orario = 08.05

```java solution
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

public class Main {
    static String testo(LocalTime ora) {
        return ora.format(DateTimeFormatter.ofPattern("HH.mm"));
    }

    public static void main(String[] args) {
        System.out.println("Orario = " + testo(LocalTime.of(8, 5, 30)));
    }
}
```
:::

:::lessico
- **Layout** (layout): il file XML che descrive i componenti di una schermata e la loro disposizione.
- **Pixel indipendente dalla densità** (dp, density-independent pixel): l'unità di misura che mantiene la stessa grandezza fisica su schermi diversi.
:::

## Il file build.gradle
Il file `build.gradle` del modulo `app` contiene le impostazioni di compilazione:

```groovy
android {
    namespace 'it.scuola.orario'
    compileSdk 36
    defaultConfig {
        applicationId "it.scuola.orario"
        minSdk 28            // versione minima per installare l'app
        targetSdk 36         // versione su cui l'app è stata provata
        versionCode 1        // numero intero, cresce a ogni pubblicazione
        versionName "1.0"    // la versione mostrata all'utente
    }
}
dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'      // librerie usate dall'app
}
```

`targetSdk` va tenuto aggiornato: Google Play accetta solo app pensate per una versione recente, e ogni anno alza il minimo (36 da agosto 2026).

Dopo ogni modifica Android Studio chiede di **sincronizzare** (*Sync Now*): Gradle scarica le librerie indicate in `dependencies`. Ognuna è una **dipendenza** del progetto. Il `versionCode` è il **codice di versione**, un intero che deve crescere a ogni pubblicazione.

:::quiz
? Pubblichi un aggiornamento dell'app. Che cosa devi cambiare per forza in build.gradle?
- minSdk
+ versionCode, aumentandolo
- applicationId
> Google Play accetta un aggiornamento solo se versionCode è maggiore di quello già pubblicato. applicationId invece non deve cambiare mai, altrimenti è un'app diversa.
:::

:::lessico
- **Dipendenza** (dependency): una libreria esterna che il progetto usa e che Gradle scarica.
- **Codice di versione** (version code): il numero intero che identifica ogni versione pubblicata e deve sempre crescere.
:::

## Eseguire e cercare gli errori
Con **Run** (Maiusc+F10) Android Studio compila l'APK, lo installa sull'emulatore scelto e avvia l'app, che compare tra le icone con il nome e l'icona del Manifest.

Gli errori durante l'esecuzione e i messaggi del programma finiscono in **Logcat**, il pannello in basso. Con la classe `Log` scrivi i tuoi messaggi, ognuno con un livello di gravità:

| Metodo | Livello |
|---|---|
| `Log.v` | *verbose*, descrittivo |
| `Log.d` | *debug* |
| `Log.i` | *info*, informativo |
| `Log.w` | *warning*, avviso |
| `Log.e` | *error* |

Il primo parametro è l'**etichetta di log** (*tag*), di solito il nome della classe: la scrivi nella casella di ricerca di Logcat per vedere solo i tuoi messaggi. Quando l'app si chiude da sola, con un **arresto anomalo** (*crash*), in Logcat c'è l'eccezione in rosso con lo stack trace, come in Java.

:::quiz
? L'app si è chiusa da sola sull'emulatore. Dove leggi il perché?
- Nel Manifest
+ In Logcat, dove c'è l'eccezione con lo stack trace
- Nel file build.gradle
> La riga che comincia con «Caused by» e la prima che nomina una tua classe dicono che cosa è successo e dove.
:::

:::lessico
- **Logcat** (Logcat): il pannello di Android Studio che raccoglie i messaggi e gli errori delle app in esecuzione.
- **Etichetta di log** (log tag): la stringa che identifica chi ha scritto un messaggio e serve a filtrarlo.
- **Arresto anomalo** (crash): la chiusura improvvisa di un'app causata da un'eccezione non gestita.
:::

## Sfida
:::sfida
Prima di pubblicare, controlli il `defaultConfig` di un `build.gradle`. Leggi righe `chiave valore` fino a `fine` (le chiavi possono essere `applicationId`, `minSdk`, `targetSdk`, `compileSdk`, `versionCode`, `versionName`, in qualunque ordine; `versionName` può essere tra virgolette). Poi leggi il `versionCode` dell'ultima versione pubblicata.

Stampa nell'ordine gli errori trovati:

- `Manca chiave` per ogni chiave assente, nell'ordine dell'elenco sopra;
- `minSdk maggiore di targetSdk`;
- `targetSdk maggiore di compileSdk`;
- `versionCode deve essere maggiore di N` (N = quello pubblicato);
- `applicationId non valido` se non contiene almeno un punto o contiene spazi o maiuscole.

Se non c'è nessun errore stampa `Pronto per la versione nome (codice)`, con versionName senza virgolette. I controlli che coinvolgono una chiave mancante si saltano.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, String> conf = new HashMap<>();
        while (in.hasNext()) {
            String chiave = in.next();
            if (chiave.equals("fine")) break;
            conf.put(chiave, in.next());
        }
        int pubblicato = in.nextInt();
        // controlla la configurazione
    }
}
```

```test
applicationId it.scuola.orario
minSdk 28
targetSdk 34
compileSdk 34
versionCode 3
versionName "1.2"
fine
2
>>>
Pronto per la versione 1.2 (3)
```

```test
versionName "2.0"
targetSdk 33
minSdk 34
applicationId Orario
versionCode 5
fine
5
>>>
Manca compileSdk
minSdk maggiore di targetSdk
versionCode deve essere maggiore di 5
applicationId non valido
```

hint: Per le chiavi mancanti scorri un array `{"applicationId", "minSdk", "targetSdk", "compileSdk", "versionCode", "versionName"}` e controlla `conf.containsKey`.
hint: Per l'applicationId: `!id.contains(".") || !id.equals(id.toLowerCase())`. Togli le virgolette con `replace("\"", "")`.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, String> conf = new HashMap<>();
        while (in.hasNext()) {
            String chiave = in.next();
            if (chiave.equals("fine")) break;
            conf.put(chiave, in.next());
        }
        int pubblicato = in.nextInt();
        List<String> errori = new ArrayList<>();
        String[] chiavi = { "applicationId", "minSdk", "targetSdk", "compileSdk", "versionCode", "versionName" };
        for (String k : chiavi) {
            if (!conf.containsKey(k)) errori.add("Manca " + k);
        }
        if (conf.containsKey("minSdk") && conf.containsKey("targetSdk")
                && Integer.parseInt(conf.get("minSdk")) > Integer.parseInt(conf.get("targetSdk"))) {
            errori.add("minSdk maggiore di targetSdk");
        }
        if (conf.containsKey("targetSdk") && conf.containsKey("compileSdk")
                && Integer.parseInt(conf.get("targetSdk")) > Integer.parseInt(conf.get("compileSdk"))) {
            errori.add("targetSdk maggiore di compileSdk");
        }
        if (conf.containsKey("versionCode") && Integer.parseInt(conf.get("versionCode")) <= pubblicato) {
            errori.add("versionCode deve essere maggiore di " + pubblicato);
        }
        if (conf.containsKey("applicationId")) {
            String id = conf.get("applicationId");
            if (!id.contains(".") || id.contains(" ") || !id.equals(id.toLowerCase())) {
                errori.add("applicationId non valido");
            }
        }
        if (errori.isEmpty()) {
            System.out.println("Pronto per la versione " + conf.get("versionName").replace("\"", "")
                    + " (" + conf.get("versionCode") + ")");
        } else {
            for (String e : errori) System.out.println(e);
        }
    }
}
```
:::

:::recap
- Fasi: sviluppo, test e debug, pubblicazione, manutenzione.
- Un progetto ha il Manifest, il codice Java in java/, le risorse in res/ (layout, values, drawable, mipmap) e build.gradle.
- Il Manifest dichiara activity, icona, nome e permessi; MAIN e LAUNCHER indicano la schermata iniziale.
- Nel layout: match_parent e wrap_content, misure in dp e testi in sp, @+id per gli identificativi.
- build.gradle: minSdk, targetSdk, compileSdk, versionCode che cresce a ogni pubblicazione, dipendenze.
- Logcat mostra errori e messaggi scritti con Log.v/d/i/w/e.
:::
