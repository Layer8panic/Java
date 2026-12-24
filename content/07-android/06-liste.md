---
id: c7-liste
title: Liste dinamiche: ListView e Adapter
goal: Mostrare un elenco che cambia mentre l'app gira con ListView e ArrayAdapter, aggiungere e togliere elementi e rispondere al tocco su una riga.
minutes: 25
---

## Liste che cambiano
Molte app sono, in fondo, una lista: messaggi, contatti, canzoni, la lista della spesa. Una **lista dinamica** è un elenco i cui elementi si aggiungono e si tolgono mentre l'app è in uso. In Android servono due pezzi:

- la **ListView**, il componente grafico che mostra le righe e le fa scorrere;
- l'**Adapter**, l'oggetto che fa da ponte tra i dati (per esempio un `ArrayList<String>`) e la ListView: per ogni posizione crea la riga da mostrare.

```text
ArrayList<String>  ──▶  ArrayAdapter  ──▶  ListView
   i dati               il ponte            le righe sullo schermo
```

È lo stesso schema del `DefaultListModel` di Swing visto nel Corso 5: i dati da una parte, la vista dall'altra.

La parte dei dati è un normale `ArrayList`, e si prova anche senza telefono:

```java run
import java.util.ArrayList;

public class Main {
    static void mostra(ArrayList<String> articoli) {      // come farebbe la ListView
        for (int i = 0; i < articoli.size(); i++) {
            System.out.println((i + 1) + ". " + articoli.get(i));
        }
    }

    public static void main(String[] args) {
        ArrayList<String> articoli = new ArrayList<>();
        articoli.add("latte");
        articoli.add("pane");
        articoli.add("mele");
        articoli.remove(0);                               // tocco lungo sulla prima riga
        mostra(articoli);
    }
}
```

```output
1. pane
2. mele
```

:::run
Premi **▶ Prova nell'editor** e scrivi il metodo `aggiungi(articoli, nome)`, che non inserisce un articolo se c'è già. Chiamalo due volte con `"uova"`: in lista deve comparire una volta sola.
expect: 2. mele\n3. uova

```java solution
import java.util.ArrayList;

public class Main {
    static void mostra(ArrayList<String> articoli) {
        for (int i = 0; i < articoli.size(); i++) {
            System.out.println((i + 1) + ". " + articoli.get(i));
        }
    }

    static void aggiungi(ArrayList<String> articoli, String nome) {
        if (!articoli.contains(nome)) {
            articoli.add(nome);
        }
    }

    public static void main(String[] args) {
        ArrayList<String> articoli = new ArrayList<>();
        articoli.add("latte");
        articoli.add("pane");
        articoli.add("mele");
        articoli.remove(0);
        aggiungi(articoli, "uova");
        aggiungi(articoli, "uova");
        mostra(articoli);
    }
}
```
:::

:::lessico
- **Lista dinamica** (dynamic list): un elenco i cui elementi cambiano mentre il programma è in esecuzione.
- **ListView** (list view): il componente Android che mostra un elenco di righe scorrevole.
- **Adattatore** (adapter): l'oggetto che prende i dati e crea per ciascuno la riga da mostrare nella lista.
:::

## La lista della spesa
Il layout: una casella per il nuovo articolo, un pulsante con il simbolo + e la lista sotto.

```xml
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:orientation="vertical"
    android:layout_width="match_parent" android:layout_height="match_parent">
    <LinearLayout android:orientation="horizontal"
        android:layout_width="match_parent" android:layout_height="wrap_content">
        <EditText android:id="@+id/articolo" android:hint="@string/nuovo_articolo"
            android:layout_width="0dp" android:layout_weight="1"
            android:layout_height="wrap_content"/>
        <ImageButton android:id="@+id/aggiungi"
            android:src="@android:drawable/ic_input_add"
            android:contentDescription="@string/aggiungi"
            android:layout_width="wrap_content" android:layout_height="wrap_content"/>
    </LinearLayout>
    <ListView android:id="@+id/lista"
        android:layout_width="match_parent" android:layout_height="match_parent"/>
</LinearLayout>
```

`layout_weight="1"` con larghezza `0dp` fa occupare alla casella tutto lo spazio lasciato libero dal pulsante. `contentDescription` è la **descrizione del contenuto**, il testo che legge lo screen reader a chi non vede l'icona.

```java
public class MainActivity extends AppCompatActivity {
    private final ArrayList<String> articoli = new ArrayList<>();
    private ArrayAdapter<String> adapter;
    private EditText articolo;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        articolo = findViewById(R.id.articolo);
        ListView lista = findViewById(R.id.lista);

        adapter = new ArrayAdapter<>(this, android.R.layout.simple_list_item_1, articoli);
        lista.setAdapter(adapter);

        findViewById(R.id.aggiungi).setOnClickListener(v -> aggiungi());

        // tocco su una riga: la segna come presa
        lista.setOnItemClickListener((parent, view, posizione, id) ->
                Toast.makeText(this, articoli.get(posizione) + " preso", Toast.LENGTH_SHORT).show());

        // tocco lungo: chiede se eliminarla
        lista.setOnItemLongClickListener((parent, view, posizione, id) -> {
            new AlertDialog.Builder(this)
                    .setMessage("Eliminare " + articoli.get(posizione) + "?")
                    .setPositiveButton("Elimina", (d, w) -> {
                        articoli.remove(posizione);
                        adapter.notifyDataSetChanged();
                    })
                    .setNegativeButton("Annulla", null)
                    .show();
            return true;                      // evento gestito: non generare anche il clic normale
        });
    }

    private void aggiungi() {
        String a = articolo.getText().toString().trim();
        if (a.isEmpty()) { articolo.setError("Scrivi un articolo"); return; }
        articoli.add(a);
        adapter.notifyDataSetChanged();       // avvisa la lista che i dati sono cambiati
        articolo.setText("");
    }
}
```

L'**adattatore** più semplice è `ArrayAdapter`. I suoi tre parametri sono il contesto, il layout di una riga (`simple_list_item_1` è una riga con un solo testo, già pronta in Android) e la lista dei dati. Il **tocco lungo** su una riga (premere e tenere premuto) apre di solito le azioni secondarie, come eliminare.

>! Se modifichi l'`ArrayList` e dimentichi la **notifica di cambiamento**, `adapter.notifyDataSetChanged()`, lo schermo non si aggiorna. In alternativa puoi modificare direttamente l'adapter con `adapter.add(…)` e `adapter.remove(…)`, che avvisano da soli.

:::quiz
? Che cosa riceve il listener di setOnItemClickListener nel parametro posizione?
+ L'indice della riga toccata, a partire da 0
- Il testo della riga toccata
- Il numero di righe della lista
> Con l'indice si recupera il dato: articoli.get(posizione).
:::

:::lessico
- **Notifica di cambiamento** (notifyDataSetChanged): il metodo che avvisa l'adapter che i dati sono cambiati e la lista va ridisegnata.
- **Tocco lungo** (long click): la pressione prolungata su un elemento, usata di solito per azioni secondarie come eliminare.
- **Descrizione del contenuto** (content description): il testo alternativo di un'immagine o di un'icona, letto dagli screen reader.
:::

## Righe personalizzate e RecyclerView
Con `simple_list_item_1` ogni riga è solo un testo. Per righe più ricche (immagine, nome, prezzo) si crea un layout per la riga e una propria sottoclasse di `ArrayAdapter`. Il suo metodo `getView(posizione, …)` costruisce la **vista della riga**, cioè riempie i componenti con i dati di quella posizione.

Nelle app moderne al posto di ListView si usa spesso **RecyclerView**, che fa il **riciclo delle viste**: riusa le righe uscite dallo schermo per mostrare quelle nuove. Con migliaia di elementi consuma molta meno memoria. Il principio è lo stesso: dati, adapter, vista.

:::quiz
? Una chat ha 10.000 messaggi e sullo schermo ne stanno 12. Quante righe crea circa una RecyclerView?
- 10.000, una per messaggio
  ! Sarebbe lentissimo, e quasi tutte non si vedrebbero mai.
+ Una quindicina, che riusa mentre scorri
- 12, e gli altri messaggi non si possono leggere
> Quando una riga esce da sopra, viene riempita con i dati nuovi e rientra da sotto.
:::

:::lessico
- **Vista della riga** (getView): il metodo dell'adapter che costruisce la parte grafica di una riga.
- **RecyclerView** (recycler view): la lista moderna di Android che riusa le righe uscite dallo schermo.
- **Riciclo delle viste** (view recycling): il riuso degli oggetti grafici già creati per risparmiare memoria e tempo.
:::

## Sfida
:::sfida
Simula la logica della **lista della spesa**. Ogni riga è un comando:

- `aggiungi articolo` (l'articolo può contenere spazi): aggiunge in fondo; se è vuoto stampa `Errore: articolo vuoto`; se c'è già (senza distinguere maiuscole e minuscole) stampa `Già in lista: articolo` e non lo aggiunge;
- `tocca n`: stampa `articolo preso` per la riga n (contando da 1);
- `tieni n`: tocco lungo, elimina la riga n e stampa `Eliminato: articolo`;
- `mostra`: stampa le righe numerate `1. articolo`, oppure `Lista vuota`;
- una posizione fuori dalla lista o non numerica stampa `Errore: riga inesistente`.

Leggi fino a `fine`.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<String> articoli = new ArrayList<>();
        while (in.hasNextLine()) {
            String riga = in.nextLine().trim();
            if (riga.equals("fine")) break;
            // esegui il comando
        }
    }
}
```

```test
aggiungi latte
aggiungi pane integrale
aggiungi Latte
aggiungi
mostra
tocca 2
tieni 1
tieni 5
tocca x
mostra
tieni 1
mostra
fine
>>>
Già in lista: Latte
Errore: articolo vuoto
1. latte
2. pane integrale
pane integrale preso
Eliminato: latte
Errore: riga inesistente
Errore: riga inesistente
1. pane integrale
Eliminato: pane integrale
Lista vuota
```

hint: Separa comando e resto con `int sp = riga.indexOf(' ')`: se è -1 il resto è vuoto.
hint: Scrivi un metodo `static int indice(String s, int dimensione)` che restituisce -1 se s non è un numero tra 1 e dimensione, altrimenti s - 1.

```java solution
import java.util.*;

public class Main {
    static int indice(String s, int dimensione) {
        try {
            int n = Integer.parseInt(s);
            return n >= 1 && n <= dimensione ? n - 1 : -1;
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<String> articoli = new ArrayList<>();
        while (in.hasNextLine()) {
            String riga = in.nextLine().trim();
            if (riga.equals("fine")) break;
            if (riga.isEmpty()) continue;
            int sp = riga.indexOf(' ');
            String comando = sp < 0 ? riga : riga.substring(0, sp);
            String resto = sp < 0 ? "" : riga.substring(sp + 1).trim();
            switch (comando) {
                case "aggiungi" -> {
                    if (resto.isEmpty()) {
                        System.out.println("Errore: articolo vuoto");
                    } else if (articoli.stream().anyMatch(a -> a.equalsIgnoreCase(resto))) {
                        System.out.println("Già in lista: " + resto);
                    } else {
                        articoli.add(resto);
                    }
                }
                case "tocca", "tieni" -> {
                    int i = indice(resto, articoli.size());
                    if (i < 0) System.out.println("Errore: riga inesistente");
                    else if (comando.equals("tocca")) System.out.println(articoli.get(i) + " preso");
                    else System.out.println("Eliminato: " + articoli.remove(i));
                }
                case "mostra" -> {
                    if (articoli.isEmpty()) System.out.println("Lista vuota");
                    for (int i = 0; i < articoli.size(); i++) System.out.println((i + 1) + ". " + articoli.get(i));
                }
                default -> System.out.println("Comando sconosciuto: " + comando);
            }
        }
    }
}
```
:::

:::recap
- ListView mostra le righe, l'Adapter collega i dati alla vista: new ArrayAdapter<>(this, android.R.layout.simple_list_item_1, lista).
- Dopo aver cambiato l'ArrayList si chiama adapter.notifyDataSetChanged() (o si usano adapter.add/remove).
- setOnItemClickListener e setOnItemLongClickListener ricevono la posizione della riga; il tocco lungo restituisce true.
- Righe ricche: layout della riga e adapter con getView; liste lunghe: RecyclerView ricicla le righe.
:::
