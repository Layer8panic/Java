---
id: c7-activity
title: Activity, Intent e ciclo di vita
goal: Capire la classe Activity, passare da una schermata all'altra con gli Intent e i loro extra, aprire altre app e gestire il ciclo di vita.
minutes: 25
---

## La classe Activity
In Swing ogni finestra era un `JFrame`. In Android il ruolo del contenitore lo fa l'**Activity**: ogni schermata dell'app è una sottoclasse di `Activity` (in pratica di `AppCompatActivity`, che mantiene la compatibilità con le versioni vecchie di Android) e ridefinisce `onCreate`.

Il disegno della schermata sta nel layout, in XML, simile all'FXML di JavaFX:

```xml
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="match_parent"
    android:orientation="vertical" android:padding="16dp">

    <EditText android:id="@+id/nome" android:hint="Il tuo nome"
        android:layout_width="match_parent" android:layout_height="wrap_content"/>
    <Button android:id="@+id/saluta" android:text="Saluta"
        android:layout_width="wrap_content" android:layout_height="wrap_content"/>
    <TextView android:id="@+id/risposta"
        android:layout_width="wrap_content" android:layout_height="wrap_content"/>
</LinearLayout>
```

L'activity lo carica con `setContentView`. Poi, con `findViewById`, deve **trovare una vista** per ogni componente che le serve, cioè collegarlo a una variabile:

```java
public class MainActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);              // carica il layout

        EditText nome = findViewById(R.id.nome);              // collega i componenti
        TextView risposta = findViewById(R.id.risposta);
        Button saluta = findViewById(R.id.saluta);

        saluta.setOnClickListener(v -> {                      // lo stesso modello a eventi di Swing
            String n = nome.getText().toString().trim();
            if (n.isEmpty()) {
                nome.setError("Scrivi il nome");
            } else {
                risposta.setText(getString(R.string.saluto, n));
            }
        });
    }
}
```

`R` è la **classe generata R**, creata automaticamente: `R.layout.activity_main` e `R.id.nome` sono i riferimenti alle risorse.

> Questo codice usa le librerie di Android, che non fanno parte del JDK: si prova in Android Studio, con l'emulatore o con il tuo telefono collegato.

:::quiz
? Che cosa fa `TextView risposta = findViewById(R.id.risposta);`?
- Crea una nuova etichetta e la aggiunge alla schermata
  ! L'etichetta c'è già: l'ha creata `setContentView` leggendo il layout.
+ Trova l'etichetta disegnata nel layout e la collega a una variabile
- Scrive il testo «risposta» nell'etichetta
> Per questo va chiamata dopo `setContentView`: prima non c'è ancora niente da trovare, e restituirebbe `null`.
:::

:::lessico
- **Activity** (activity): la classe che rappresenta una schermata dell'app con la sua logica.
- **Classe generata R** (R class): la classe creata automaticamente con i riferimenti numerici a tutte le risorse dell'app.
- **Trovare una vista** (findViewById): collegare un componente del layout a una variabile Java tramite il suo identificativo.
:::

## Passare da una schermata all'altra: gli Intent
Un **Intent** è una richiesta al sistema: «apri questa activity», «componi questo numero», «condividi questo testo». L'**Intent esplicito** indica proprio la classe da aprire; i dati da passare si aggiungono come **extra**, coppie chiave-valore:

```java
// nella prima activity, al clic su «Calcola»
public static final String PARAM_CONSUMO = "it.scuola.carburante.CONSUMO";

Intent intent = new Intent(this, ConsumoActivity.class);
intent.putExtra(PARAM_CONSUMO, consumo);          // double
intent.putExtra("veicolo", "Panda");              // String
startActivity(intent);
```

```java
// nella seconda activity
@Override
protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.activity_consumo);
    Intent intent = getIntent();                                  // l'Intent che l'ha aperta
    double consumo = intent.getDoubleExtra(MainActivity.PARAM_CONSUMO, 0);   // 0 se manca
    String veicolo = intent.getStringExtra("veicolo");            // null se manca
    // ...
}
```

La seconda activity va dichiarata nel Manifest (`<activity android:name=".ConsumoActivity"/>`). Il pulsante *Indietro* la chiude e torna alla prima; da codice si chiude con `finish()`.

Un **Intent implicito** invece descrive un'**azione** e lascia al sistema la scelta dell'app che la sa fare. L'indirizzo dell'azione, come `tel:…` o `https://…`, è un **URI**:

```java
startActivity(new Intent(Intent.ACTION_DIAL, Uri.parse("tel:0212345678")));     // apre il tastierino con il numero
startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://www.example.org")));  // apre il browser
```

`ACTION_DIAL` prepara la chiamata ma lascia all'utente il tasto verde; `ACTION_CALL` chiamerebbe subito, e per questo richiede il permesso `CALL_PHONE`.

:::quiz
? La seconda activity legge `getStringExtra("veicolo")` ma la prima non l'ha messo. Che cosa succede?
- L'app si chiude con un errore
+ Restituisce null, che va controllato prima di usarlo
- Restituisce una stringa vuota
> I metodi get…Extra per gli oggetti restituiscono null se la chiave manca; quelli per i numeri restituiscono il valore predefinito passato come secondo parametro.
:::

:::lessico
- **Intent esplicito** (explicit intent): un Intent che indica la classe precisa dell'activity da aprire.
- **Intent implicito** (implicit intent): un Intent che descrive un'azione, come chiamare o aprire un sito, e lascia scegliere al sistema l'app adatta.
- **Extra** (extra): un dato aggiunto a un Intent come coppia chiave-valore con `putExtra`.
- **URI** (Uniform Resource Identifier): la stringa che identifica una risorsa, come `tel:…` o `https://…`.
:::

## Il ciclo di vita di un'activity
Su un telefono l'utente cambia app di continuo, riceve chiamate, ruota lo schermo. Il sistema avvisa l'activity con dei metodi di callback:

```text
          onCreate ──▶ onStart ──▶ onResume ──▶ [ ATTIVA: l'utente la usa ]
                                     ▲                    │ arriva una chiamata
                                     │                    ▼
                                     └───────────────  onPause
                                       torna l'utente     │ non più visibile
                                                          ▼
              onRestart ◀────────────────────────────  onStop
                                                          │ chiusa o memoria scarsa
                                                          ▼
                                                      onDestroy
```

| Callback | Cosa fare |
|---|---|
| `onCreate` | preparare il layout e i listener (una volta) |
| `onResume` / `onPause` | avviare e fermare ciò che serve solo quando è in primo piano (fotocamera, animazioni) |
| `onStop` | salvare i dati (l'app potrebbe essere chiusa dal sistema senza avvisi) |
| `onDestroy` | liberare le risorse |

>! Quando ruoti lo schermo, Android **distrugge e ricrea** l'activity: i dati che erano solo negli attributi vanno persi, se non li salvi (in `onSaveInstanceState` o in un ViewModel).

:::quiz
? Arriva una telefonata mentre usi l'app. Quale callback viene chiamata per prima?
+ onPause
- onStop
- onDestroy
> L'activity perde il primo piano: onPause; se non è più visibile anche onStop.
:::

:::lessico
- **Ciclo di vita** (lifecycle): la sequenza di stati che un'activity attraversa dalla creazione alla distruzione.
- **Metodo di callback** (callback): un metodo che non chiami tu, ma che il sistema chiama quando succede qualcosa.
- **Primo piano** (foreground): la condizione di un'activity visibile e in uso; il contrario è il secondo piano (background).
:::

## Il ciclo di vita come macchina a stati
Il ciclo di vita è una **macchina a stati**: un insieme di stati, con le regole che dicono da quale stato si può passare a quale altro. Ogni passaggio è una **transizione**.

Per scrivere gli stati in Java c'è il **tipo enumerativo**, `enum`: una classe con un elenco fisso di valori. Una variabile di tipo `Stato` può valere solo uno di questi sei, e un nome sbagliato non si compila:

```java run
enum Stato { CREATA, AVVIATA, ATTIVA, IN_PAUSA, FERMATA, DISTRUTTA }

public class Main {
    public static void main(String[] args) {
        Stato s = Stato.CREATA;
        System.out.println(s + " ordine=" + s.ordinal());
        for (Stato x : Stato.values()) {
            System.out.print(x.name().toLowerCase() + " ");
        }
        System.out.println();
        System.out.println(Stato.valueOf("ATTIVA") == Stato.ATTIVA);
    }
}
```

```output
CREATA ordine=0
creata avviata attiva in_pausa fermata distrutta 
true
```

:::run
Un `enum` può avere anche dei metodi. Premi **▶ Prova nell'editor** e aggiungi a `Stato`, dopo l'elenco dei valori chiuso con `;`, il metodo `boolean visibile()`: vero per `AVVIATA`, `ATTIVA` e `IN_PAUSA`. In `main` stampa `"In pausa si vede? " + Stato.IN_PAUSA.visibile()`.
expect: In pausa si vede? true

```java solution
enum Stato {
    CREATA, AVVIATA, ATTIVA, IN_PAUSA, FERMATA, DISTRUTTA;

    boolean visibile() {
        return this == AVVIATA || this == ATTIVA || this == IN_PAUSA;
    }
}

public class Main {
    public static void main(String[] args) {
        for (Stato x : Stato.values()) {
            System.out.println(x + " " + x.visibile());
        }
        System.out.println("In pausa si vede? " + Stato.IN_PAUSA.visibile());
    }
}
```
:::

:::lessico
- **Macchina a stati** (state machine): un modello fatto di stati e di transizioni permesse da uno stato all'altro.
- **Transizione** (transition): il passaggio da uno stato a un altro, provocato da un evento.
- **Tipo enumerativo** (enumerated type, enum): un tipo con un elenco fisso di valori possibili, ognuno con un nome.
:::

## Sfida
:::sfida
Simula il sistema Android: l'activity parte da **non creata**. Ogni riga è un evento dell'utente o del sistema; stampa le callback chiamate, nell'ordine giusto, una per riga.

- `apri`: da non creata → `onCreate`, `onStart`, `onResume`; da fermata → `onRestart`, `onStart`, `onResume`
- `chiamata` (l'app va in secondo piano ma resta visibile): da attiva → `onPause`
- `fine chiamata`: da in pausa → `onResume`
- `home` (l'app non è più visibile): da attiva → `onPause`, `onStop`; da in pausa → `onStop`
- `ruota`: da attiva → `onPause`, `onStop`, `onDestroy`, poi `onCreate`, `onStart`, `onResume` (l'activity viene ricreata)
- `chiudi`: da attiva → `onPause`, `onStop`, `onDestroy`; da fermata → `onDestroy`
- ogni evento non permesso nello stato corrente → `Ignorato: evento (stato)` con lo stato in minuscolo

Alla fine stampa `Stato finale: …`.

```java starter
import java.util.Scanner;

enum Stato { NON_CREATA, ATTIVA, IN_PAUSA, FERMATA, DISTRUTTA }

public class Main {
    static Stato s = Stato.NON_CREATA;

    static void cb(String... nomi) {
        for (String n : nomi) System.out.println(n);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextLine()) {
            String ev = in.nextLine().trim();
            if (ev.isEmpty()) continue;
            // gestisci l'evento in base allo stato
        }
        System.out.println("Stato finale: " + s.name().toLowerCase());
    }
}
```

```test
apri
chiamata
home
apri
ruota
chiamata
fine chiamata
chiudi
apri
>>>
onCreate
onStart
onResume
onPause
onStop
onRestart
onStart
onResume
onPause
onStop
onDestroy
onCreate
onStart
onResume
onPause
onResume
onPause
onStop
onDestroy
Ignorato: apri (distrutta)
Stato finale: distrutta
```

```test
chiamata
apri
apri
>>>
Ignorato: chiamata (non_creata)
onCreate
onStart
onResume
Ignorato: apri (attiva)
Stato finale: attiva
```

hint: Scrivi uno `switch (ev)` e dentro ogni caso controlla lo stato con degli `if`; quando la transizione è permessa chiama `cb(…)` e aggiorna `s`.
hint: Tieni un `boolean ok = false;` messo a true quando l'evento è stato gestito; se resta false stampa `Ignorato`.

```java solution
import java.util.Scanner;

enum Stato { NON_CREATA, ATTIVA, IN_PAUSA, FERMATA, DISTRUTTA }

public class Main {
    static Stato s = Stato.NON_CREATA;

    static void cb(String... nomi) {
        for (String n : nomi) System.out.println(n);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextLine()) {
            String ev = in.nextLine().trim();
            if (ev.isEmpty()) continue;
            boolean ok = false;
            switch (ev) {
                case "apri" -> {
                    if (s == Stato.NON_CREATA) { cb("onCreate", "onStart", "onResume"); s = Stato.ATTIVA; ok = true; }
                    else if (s == Stato.FERMATA) { cb("onRestart", "onStart", "onResume"); s = Stato.ATTIVA; ok = true; }
                }
                case "chiamata" -> {
                    if (s == Stato.ATTIVA) { cb("onPause"); s = Stato.IN_PAUSA; ok = true; }
                }
                case "fine chiamata" -> {
                    if (s == Stato.IN_PAUSA) { cb("onResume"); s = Stato.ATTIVA; ok = true; }
                }
                case "home" -> {
                    if (s == Stato.ATTIVA) { cb("onPause", "onStop"); s = Stato.FERMATA; ok = true; }
                    else if (s == Stato.IN_PAUSA) { cb("onStop"); s = Stato.FERMATA; ok = true; }
                }
                case "ruota" -> {
                    if (s == Stato.ATTIVA) { cb("onPause", "onStop", "onDestroy", "onCreate", "onStart", "onResume"); ok = true; }
                }
                case "chiudi" -> {
                    if (s == Stato.ATTIVA) { cb("onPause", "onStop", "onDestroy"); s = Stato.DISTRUTTA; ok = true; }
                    else if (s == Stato.FERMATA) { cb("onDestroy"); s = Stato.DISTRUTTA; ok = true; }
                }
            }
            if (!ok) System.out.println("Ignorato: " + ev + " (" + s.name().toLowerCase() + ")");
        }
        System.out.println("Stato finale: " + s.name().toLowerCase());
    }
}
```
:::

:::recap
- Ogni schermata è una sottoclasse di Activity (AppCompatActivity) che ridefinisce onCreate.
- setContentView carica il layout, findViewById collega i componenti, setOnClickListener gestisce i tocchi.
- Intent esplicito + putExtra per aprire un'altra activity e passarle dati; getIntent e get…Extra per leggerli.
- Intent implicito (ACTION_DIAL, ACTION_VIEW) per chiedere un'azione a un'altra app.
- Ciclo di vita: onCreate, onStart, onResume, onPause, onStop, onRestart, onDestroy.
- La rotazione dello schermo ricrea l'activity: i dati vanno salvati.
- Un enum con le transizioni permesse modella una macchina a stati.
:::
