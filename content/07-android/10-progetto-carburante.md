---
id: c7-progetto-finale
title: Progetto: consumi ed emissioni dei veicoli
goal: Mettere insieme due activity, Intent con extra, controllo dei dati, messaggi, file e menu in un'app completa, e progettarne la logica in Java puro.
minutes: 30
---

## L'app «Consumo»
L'ultima lezione del corso unisce i pezzi in un'app vera. Prima parte: calcolare il **consumo medio** di un veicolo. La **navigazione tra schermate** coinvolge due activity:

1. **MainActivity**: due caselle (*Km percorsi*, *Litri consumati*) e il pulsante *Calcola*;
2. **ConsumoActivity**: mostra il risultato in km/l e in l/100 km, con un pulsante per tornare indietro.

```text
MainActivity ──Intent + extra(km, litri)──▶ ConsumoActivity
     ▲                                             │
     └──────────────── finish() / Indietro ────────┘
```

Il layout della prima schermata usa caselle numeriche:

```xml
<EditText android:id="@+id/km" android:hint="@string/km"
    android:inputType="numberDecimal"
    android:layout_width="match_parent" android:layout_height="wrap_content"/>
<EditText android:id="@+id/litri" android:hint="@string/litri"
    android:inputType="numberDecimal"
    android:layout_width="match_parent" android:layout_height="wrap_content"/>
<Button android:id="@+id/calcola" android:text="@string/calcola"
    android:layout_width="wrap_content" android:layout_height="wrap_content"/>
```

La prima activity controlla i dati e apre la seconda. Ogni costante, come `EXTRA_KM`, è la **chiave dell'extra**: scritta una volta e usata da entrambe le activity:

```java
public class MainActivity extends AppCompatActivity {
    public static final String EXTRA_KM = "it.scuola.consumo.KM";
    public static final String EXTRA_LITRI = "it.scuola.consumo.LITRI";
    private EditText km, litri;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        km = findViewById(R.id.km);
        litri = findViewById(R.id.litri);
        findViewById(R.id.calcola).setOnClickListener(v -> calcola());
    }

    private Double leggi(EditText campo) {
        String s = campo.getText().toString().trim().replace(',', '.');
        try {
            double d = Double.parseDouble(s);
            if (d > 0) return d;
        } catch (NumberFormatException e) { /* gestito sotto */ }
        campo.setError(getString(R.string.numero_positivo));
        return null;
    }

    private void calcola() {
        Double k = leggi(km), l = leggi(litri);
        if (k == null || l == null) return;
        Intent i = new Intent(this, ConsumoActivity.class);
        i.putExtra(EXTRA_KM, k);
        i.putExtra(EXTRA_LITRI, l);
        startActivity(i);
    }
}
```

La seconda legge gli extra, calcola e mostra. Controlla comunque che i dati ci siano, anche se la prima li ha già verificati: è la **programmazione difensiva**.

```java
public class ConsumoActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_consumo);
        double km = getIntent().getDoubleExtra(MainActivity.EXTRA_KM, 0);
        double litri = getIntent().getDoubleExtra(MainActivity.EXTRA_LITRI, 0);
        TextView risultato = findViewById(R.id.risultato);
        if (km <= 0 || litri <= 0) {                     // difesa: activity aperta senza dati
            risultato.setText(R.string.dati_mancanti);
        } else {
            risultato.setText(getString(R.string.consumo, km / litri, litri * 100 / km));
        }
        findViewById(R.id.indietro).setOnClickListener(v -> finish());
    }
}
```

con `<string name="consumo">%1$.1f km/l\n%2$.1f l/100 km</string>` in `strings.xml` (e la traduzione in `values-en`). Non dimenticare di dichiarare `ConsumoActivity` nel Manifest.

:::quiz
?* `ConsumoActivity` controlla di nuovo che km e litri siano maggiori di zero, anche se `MainActivity` l'ha già fatto. Perché?
- Perché gli extra possono cambiare durante il passaggio
+ Perché qualcuno potrebbe aprirla senza quei dati, e dividerebbe per zero
- Non serve: è una ripetizione inutile
  ! Costa una riga, ed evita una schermata con scritto «NaN km/l».
> È la programmazione difensiva: ogni parte controlla quello che riceve, senza fidarsi di chi l'ha chiamata.
:::

:::lessico
- **Navigazione tra schermate** (navigation): il passaggio da un'activity all'altra e il ritorno con Indietro o `finish()`.
- **Programmazione difensiva** (defensive programming): controllare i dati anche dove «non dovrebbero» essere sbagliati, per evitare crash.
- **Chiave dell'extra** (extra key): la costante condivisa che identifica un dato passato tra due activity.
:::

## La seconda parte: il registro delle emissioni
L'Unione Europea controlla le emissioni dei veicoli nuovi anche su strada: le **emissioni su strada** si misurano con il test **RDE** (*Real Driving Emissions*): la **CO₂** si misura in g/km, gli **ossidi di azoto** (NOx) in mg/km. Estendiamo l'app per un'officina che registra le rilevazioni.

Come in un progetto vero, il **lavoro in team** si divide tra quattro gruppi:

| Gruppo | Compito | Che cosa usa |
|---|---|---|
| 1 | interfaccia e gestione degli eventi | layout, EditText, Button, ListView e Adapter |
| 2 | menu e archiviazione | menu nella barra (*Nuova*, *Tutte*, *Anno in corso*, *Condividi*), file di testo nell'archivio interno |
| 3 | date e messaggi | `LocalDate` per la data della rilevazione, Toast di conferma, AlertDialog prima di cancellare |
| 4 | localizzazione | `values-en/strings.xml` con tutte le traduzioni |

Ogni rilevazione si salva come una riga di testo `data;modello;CO2`, per esempio `2026-03-14;Panda;118`. Conviene tenere la logica (lettura della riga, filtri, medie), cioè il **modello di dominio**, in una classe Java **senza dipendenze da Android**: si può provare subito con il JDK e la si riusa nell'activity. È esattamente quello che farai nella sfida.

```java run
import java.time.LocalDate;

record Rilevazione(LocalDate data, String modello, int co2) {
    static Rilevazione daRiga(String riga) {          // lancia un'eccezione se la riga è sbagliata
        String[] p = riga.split(";");
        if (p.length != 3) throw new IllegalArgumentException("campi mancanti");
        return new Rilevazione(LocalDate.parse(p[0]), p[1].trim(), Integer.parseInt(p[2].trim()));
    }

    String comeRiga() { return data + ";" + modello + ";" + co2; }
}

public class Main {
    public static void main(String[] args) {
        Rilevazione r = Rilevazione.daRiga("2026-03-14;Panda;118");       // come al caricamento
        System.out.println(r.data().getYear() + ": " + r.modello() + " " + r.co2() + " g/km");
        System.out.println(r.comeRiga());                                 // come al salvataggio
    }
}
```

```output
2026: Panda 118 g/km
2026-03-14;Panda;118
```

:::quiz
? Perché conviene scrivere la logica delle rilevazioni in una classe che non usa Android?
+ Perché si può provare e correggere con il JDK, senza emulatore, e riusare nell'activity
- Perché le classi Android sono più lente
- Perché Android non permette i record
> Separare la logica dall'interfaccia è il principio di MVC: il modello non sa niente della grafica.
:::

:::run
Premi **▶ Prova nell'editor** e aggiungi al record il metodo `boolean oltreLimite()`, vero quando la CO₂ supera 95 g/km. In fondo a `main` stampa `"Oltre il limite: "` seguito dal risultato per `r`.
expect: Oltre il limite: true

```java solution
import java.time.LocalDate;

record Rilevazione(LocalDate data, String modello, int co2) {
    static Rilevazione daRiga(String riga) {
        String[] p = riga.split(";");
        if (p.length != 3) throw new IllegalArgumentException("campi mancanti");
        return new Rilevazione(LocalDate.parse(p[0]), p[1].trim(), Integer.parseInt(p[2].trim()));
    }

    String comeRiga() { return data + ";" + modello + ";" + co2; }

    boolean oltreLimite() { return co2 > 95; }
}

public class Main {
    public static void main(String[] args) {
        Rilevazione r = Rilevazione.daRiga("2026-03-14;Panda;118");
        System.out.println(r.data().getYear() + ": " + r.modello() + " " + r.co2() + " g/km");
        System.out.println(r.comeRiga());
        System.out.println("Oltre il limite: " + r.oltreLimite());
    }
}
```
:::

:::lessico
- **Emissioni su strada** (RDE, Real Driving Emissions): il test che misura gli inquinanti di un veicolo durante la guida reale.
- **Modello di dominio** (domain model): le classi che rappresentano i dati del problema, indipendenti dall'interfaccia.
- **Lavoro in team** (teamwork): la divisione di un progetto in parti affidate a gruppi diversi, che poi vengono integrate.
:::

## Sfida
:::sfida
Scrivi il «cervello» del registro delle emissioni. La prima riga è l'**anno in corso**. Poi comandi fino a `fine`:

- `nuova data;modello;co2`: aggiunge la rilevazione e stampa `Registrata: modello (data)`; se la data non è valida (formato `AAAA-MM-GG`), il modello è vuoto o la CO2 non è un intero tra 1 e 999 stampa `Errore: rilevazione non valida`;
- `tutte`: stampa tutte le rilevazioni in ordine di data (a parità, nell'ordine d'inserimento) come `data modello co2 g/km`, oppure `Nessuna rilevazione`;
- `anno`: come `tutte`, ma solo quelle dell'anno in corso;
- `media modello`: stampa `Media modello: X g/km` (un decimale, punto) su tutte le rilevazioni di quel modello (il confronto non distingue maiuscole e minuscole), oppure `Nessun dato per modello`;
- `oltre limite`: stampa i modelli distinti (in ordine alfabetico, scritti come alla prima rilevazione) che hanno almeno una rilevazione sopra 95 g/km, separati da virgola e spazio, oppure `Tutti nei limiti`.

```java starter
import java.time.LocalDate;
import java.util.*;

public class Main {
    record Rilevazione(LocalDate data, String modello, int co2) { }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int annoCorrente = Integer.parseInt(in.nextLine().trim());
        List<Rilevazione> registro = new ArrayList<>();
        while (in.hasNextLine()) {
            String r = in.nextLine().trim();
            if (r.equals("fine")) break;
            // gestisci il comando
        }
    }
}
```

```test
2026
tutte
nuova 2026-03-14;Panda;118
nuova 2025-11-02;Yaris;92
nuova 2026-01-20;panda;104
nuova 2026-02-30;Clio;100
nuova 2026-05-01;;90
nuova 2026-05-01;Clio;mille
nuova 2026-01-20;Zoe;0
tutte
anno
media PANDA
media Clio
oltre limite
fine
>>>
Nessuna rilevazione
Registrata: Panda (2026-03-14)
Registrata: Yaris (2025-11-02)
Registrata: panda (2026-01-20)
Errore: rilevazione non valida
Errore: rilevazione non valida
Errore: rilevazione non valida
Errore: rilevazione non valida
2025-11-02 Yaris 92 g/km
2026-01-20 panda 104 g/km
2026-03-14 Panda 118 g/km
2026-01-20 panda 104 g/km
2026-03-14 Panda 118 g/km
Media PANDA: 111.0 g/km
Nessun dato per Clio
Panda
```

```test
2024
nuova 2023-06-01;Golf;90
anno
oltre limite
fine
>>>
Registrata: Golf (2023-06-01)
Nessuna rilevazione
Tutti nei limiti
```

hint: `LocalDate.parse` lancia `DateTimeParseException` (anche per il 30 febbraio): mettilo in un `try` insieme a `Integer.parseInt`. Il comando si separa dal resto con `indexOf(' ')`.
hint: Ordina una copia con `copia.sort(Comparator.comparing(Rilevazione::data))`: l'ordinamento di Java è stabile, quindi a parità di data resta l'ordine d'inserimento. Per i modelli oltre il limite usa una `TreeMap` con chiave in minuscolo e valore il nome come scritto la prima volta.

```java solution
import java.time.LocalDate;
import java.util.*;

public class Main {
    record Rilevazione(LocalDate data, String modello, int co2) { }

    static void stampa(List<Rilevazione> l) {
        if (l.isEmpty()) { System.out.println("Nessuna rilevazione"); return; }
        List<Rilevazione> copia = new ArrayList<>(l);
        copia.sort(Comparator.comparing(Rilevazione::data));
        for (Rilevazione r : copia) System.out.println(r.data() + " " + r.modello() + " " + r.co2() + " g/km");
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int annoCorrente = Integer.parseInt(in.nextLine().trim());
        List<Rilevazione> registro = new ArrayList<>();
        while (in.hasNextLine()) {
            String r = in.nextLine().trim();
            if (r.equals("fine")) break;
            if (r.isEmpty()) continue;
            int sp = r.indexOf(' ');
            String cmd = sp < 0 ? r : r.substring(0, sp);
            String resto = sp < 0 ? "" : r.substring(sp + 1).trim();
            switch (cmd) {
                case "nuova" -> {
                    try {
                        String[] p = resto.split(";", -1);
                        if (p.length != 3 || p[1].isBlank()) throw new IllegalArgumentException();
                        LocalDate d = LocalDate.parse(p[0].trim());
                        int co2 = Integer.parseInt(p[2].trim());
                        if (co2 < 1 || co2 > 999) throw new IllegalArgumentException();
                        registro.add(new Rilevazione(d, p[1].trim(), co2));
                        System.out.println("Registrata: " + p[1].trim() + " (" + d + ")");
                    } catch (RuntimeException e) {
                        System.out.println("Errore: rilevazione non valida");
                    }
                }
                case "tutte" -> stampa(registro);
                case "anno" -> stampa(registro.stream().filter(x -> x.data().getYear() == annoCorrente).toList());
                case "media" -> {
                    OptionalDouble m = registro.stream().filter(x -> x.modello().equalsIgnoreCase(resto))
                            .mapToInt(Rilevazione::co2).average();
                    if (m.isPresent()) System.out.println("Media " + resto + ": " + String.format(Locale.ROOT, "%.1f", m.getAsDouble()) + " g/km");
                    else System.out.println("Nessun dato per " + resto);
                }
                case "oltre" -> {
                    Map<String, String> oltre = new TreeMap<>();
                    for (Rilevazione x : registro) {
                        if (x.co2() > 95) oltre.putIfAbsent(x.modello().toLowerCase(), x.modello());
                    }
                    System.out.println(oltre.isEmpty() ? "Tutti nei limiti" : String.join(", ", oltre.values()));
                }
                default -> System.out.println("Comando sconosciuto: " + cmd);
            }
        }
    }
}
```
:::

:::recap
- Un'app con due activity: la prima controlla i dati e li passa con Intent ed extra, la seconda li legge con getDoubleExtra e torna indietro con finish().
- I dati sbagliati si segnalano con setError; anche la seconda activity controlla gli extra.
- Testi e formati in strings.xml, traduzioni in values-en.
- La logica (record, filtri, medie) sta in classi Java indipendenti da Android, provate con il JDK e riusate nell'app.
- Un progetto grande si divide in parti (interfaccia, menu e file, date e messaggi, localizzazione) da integrare.
:::
