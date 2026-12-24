---
id: c7-menu
title: Menu, file e condivisione
goal: Aggiungere un menu alla barra dell'app, salvare e rileggere file di testo nell'archivio del telefono e condividere contenuti con le altre app.
minutes: 25
---

## La barra dell'app e il menu
In cima a quasi ogni schermata c'è la **barra dell'app** (*Action Bar* o *Toolbar*): mostra il titolo e i comandi principali. I comandi stanno nel **menu delle opzioni**, descritto in XML, in `res/menu/menu_main.xml`:

```xml
<menu xmlns:android="http://schemas.android.com/apk/res/android"
      xmlns:app="http://schemas.android.com/apk/res-auto">
    <item android:id="@+id/salva" android:title="@string/salva"
          android:icon="@android:drawable/ic_menu_save"
          app:showAsAction="ifRoom"/>
    <item android:id="@+id/condividi" android:title="@string/condividi"
          android:icon="@android:drawable/ic_menu_share"
          app:showAsAction="ifRoom"/>
    <item android:id="@+id/svuota" android:title="@string/svuota"
          app:showAsAction="never"/>
</menu>
```

`showAsAction` decide dove compare la voce: `ifRoom` come icona nella barra se c'è spazio, `always` sempre come icona, `never` nel **menu di overflow**, quello a tendina dei tre puntini.

L'activity crea il menu e risponde ai tocchi con due metodi. Trasformare l'XML del menu in oggetti si dice **gonfiare un layout** (*inflate*):

```java
@Override
public boolean onCreateOptionsMenu(Menu menu) {
    getMenuInflater().inflate(R.menu.menu_main, menu);   // «gonfia» l'XML in oggetti
    return true;
}

@Override
public boolean onOptionsItemSelected(MenuItem item) {
    int id = item.getItemId();
    if (id == R.id.salva) { salva(); return true; }
    if (id == R.id.condividi) { condividi(); return true; }
    if (id == R.id.svuota) { chiediConfermaSvuota(); return true; }
    return super.onOptionsItemSelected(item);
}
```

> Si usano degli `if` e non uno `switch` perché nei progetti Android recenti gli identificativi `R.id` non sono più costanti e lo `switch` non compila.

:::quiz
? «Svuota la lista» si usa di rado, e toccarlo per sbaglio sarebbe un guaio. Quale `showAsAction` gli dai?
- `always`
  ! Occuperebbe un posto nella barra e sarebbe facilissimo da toccare per errore.
- `ifRoom`
  ! Se c'è spazio finisce comunque nella barra, accanto agli altri.
+ `never`
> Nel menu dei tre puntini servono due tocchi: abbastanza per non farlo per sbaglio.
:::

:::lessico
- **Barra dell'app** (app bar, action bar): la barra in cima alla schermata con il titolo e i comandi principali.
- **Menu delle opzioni** (options menu): l'insieme dei comandi dell'activity mostrati nella barra o nel menu a tendina.
- **Menu di overflow** (overflow menu): il menu dei tre puntini con le voci che non trovano posto nella barra.
- **Gonfiare un layout** (inflate): trasformare un file XML di menu o di layout negli oggetti grafici corrispondenti.
:::

## Salvare i dati nei file
Un'app ha due archivi in cui scrivere:

| Archivio | Come si raggiunge | Caratteristiche |
|---|---|---|
| **interno** | `getFilesDir()` | privato dell'app, nessun permesso, viene cancellato quando l'app viene disinstallata |
| **archivio esterno** privato | `getExternalFilesDir(null)` | cartella `Android/data/<pacchetto>/files`, visibile collegando il telefono al PC |
| **esterno pubblico** | `Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES)` | cartelle comuni (Immagini, Download, Musica…), condivise tra le app |

Per i dati dell'app basta quasi sempre l'archivio interno, e si usano le stesse classi di `java.io` viste nel Corso 4:

```java
private static final String FILE_LISTA = "spesa.txt";

private void salva() {
    File f = new File(getFilesDir(), FILE_LISTA);
    try (PrintWriter out = new PrintWriter(new FileWriter(f))) {
        for (String a : articoli) out.println(a);
        Toast.makeText(this, "Lista salvata", Toast.LENGTH_SHORT).show();
    } catch (IOException e) {
        Toast.makeText(this, "Errore: lista non salvata", Toast.LENGTH_LONG).show();
    }
}

private void carica() {
    File f = new File(getFilesDir(), FILE_LISTA);
    if (!f.exists()) return;                      // primo avvio: nessun file
    try (BufferedReader in = new BufferedReader(new FileReader(f))) {
        String riga;
        while ((riga = in.readLine()) != null) articoli.add(riga);
        adapter.notifyDataSetChanged();
    } catch (IOException e) {
        Toast.makeText(this, "Impossibile leggere la lista", Toast.LENGTH_LONG).show();
    }
}
```

Il posto giusto per `carica()` è `onCreate`; quello per un salvataggio automatico è `onStop` (ricorda: dopo `onStop` il sistema può chiudere l'app senza avvisare).

Per poche impostazioni (il tema scelto, l'ultimo nome inserito) c'è un sistema più comodo, le **preferenze condivise** (*SharedPreferences*), che salvano coppie chiave-valore:

```java
SharedPreferences pref = getSharedPreferences("impostazioni", MODE_PRIVATE);
pref.edit().putString("ultimoNome", "Ada").putBoolean("temaScuro", true).apply();
String nome = pref.getString("ultimoNome", "");   // "" se non c'è
```

:::quiz
? L'utente disinstalla l'app e la reinstalla. Che fine ha fatto spesa.txt salvato in getFilesDir()?
- È ancora lì
+ È stato cancellato insieme all'app
- È stato spostato nell'archivio esterno
> L'archivio interno è privato e appartiene all'app: viene eliminato con la disinstallazione.
:::

:::lessico
- **Archivio interno** (internal storage): lo spazio privato di un'app, non accessibile alle altre app.
- **Archivio esterno** (external storage): lo spazio condiviso del dispositivo, visibile anche collegandolo a un computer.
- **Preferenze condivise** (SharedPreferences): il sistema per salvare piccole impostazioni come coppie chiave-valore.
:::

## Condividere con le altre app
Quando tocchi *Condividi* e compare l'elenco con WhatsApp, Gmail e Messaggi, l'app ha lanciato un **Intent implicito** con l'azione `ACTION_SEND`: è la **condivisione**. L'app non sa (e non le interessa) chi riceverà il contenuto: ci pensa il sistema.

```java
private void condividi() {
    StringBuilder testo = new StringBuilder();
    for (String a : articoli) testo.append("• ").append(a).append('\n');
    Intent invio = new Intent(Intent.ACTION_SEND);
    invio.setType("text/plain");                                // tipo di contenuto (MIME)
    invio.putExtra(Intent.EXTRA_SUBJECT, "Lista della spesa");  // oggetto, per le email
    invio.putExtra(Intent.EXTRA_TEXT, testo.toString());        // il contenuto
    startActivity(Intent.createChooser(invio, "Condividi con"));
}
```

`setType` indica il **tipo MIME** del contenuto: `text/plain` per il testo, `image/jpeg` per una foto. `createChooser` mostra sempre il **selettore di app**, anche se l'utente ne aveva impostata una predefinita.

Vale anche al contrario: un'app può **ricevere** contenuti condivisi dichiarando nel Manifest un `intent-filter` con l'azione `SEND` e il tipo che accetta.

Il testo da condividere si costruisce dalla lista, e si può provare senza telefono:

```java run
import java.util.List;

public class Main {
    static String testo(List<String> articoli) {
        StringBuilder sb = new StringBuilder("Lista della spesa\n");
        for (String a : articoli) sb.append("• ").append(a).append('\n');
        return sb.toString();
    }

    public static void main(String[] args) {
        System.out.print(testo(List.of("latte", "pane", "uova")));
    }
}
```

```output
Lista della spesa
• latte
• pane
• uova
```

:::run
Premi **▶ Prova nell'editor** e metti nel titolo quanti articoli ci sono: `Lista della spesa (3)`. Con la lista vuota il metodo deve restituire `Niente da comprare`: controllalo con una seconda stampa.
expect: Niente da comprare

```java solution
import java.util.List;

public class Main {
    static String testo(List<String> articoli) {
        if (articoli.isEmpty()) return "Niente da comprare\n";
        StringBuilder sb = new StringBuilder("Lista della spesa (" + articoli.size() + ")\n");
        for (String a : articoli) sb.append("• ").append(a).append('\n');
        return sb.toString();
    }

    public static void main(String[] args) {
        System.out.print(testo(List.of("latte", "pane", "uova")));
        System.out.print(testo(List.of()));
    }
}
```
:::

:::lessico
- **Condivisione** (sharing): l'invio di un contenuto a un'altra app scelta dall'utente.
- **Tipo MIME** (MIME type): la stringa che descrive il tipo di contenuto, come `text/plain` o `image/png`.
- **Selettore di app** (chooser): la finestra del sistema che elenca le app capaci di ricevere un contenuto.
:::

## Sfida
:::sfida
Simula la lista della spesa con **menu e file**. Lo «stato salvato» all'inizio è vuoto (primo avvio). Comandi, uno per riga, fino a `fine`:

- `+ articolo`: aggiunge alla lista in memoria;
- `salva`: copia la lista nel file e stampa `Lista salvata (n articoli)`;
- `svuota`: svuota la lista in memoria (non il file) e stampa `Lista svuotata`;
- `riavvia`: simula la chiusura e la riapertura dell'app: la lista in memoria si perde e viene ricaricata dal file; stampa `Caricati n articoli`, oppure `Nessun file salvato` se non si è mai salvato;
- `condividi`: stampa l'oggetto `Oggetto: Lista della spesa` e poi un articolo per riga preceduto da `- `; con la lista vuota stampa invece `Niente da condividere`;
- `modificata?`: stampa `sì` se la lista in memoria è diversa da quella nel file (con nessun file, se la lista non è vuota), altrimenti `no`.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> memoria = new ArrayList<>();
        List<String> file = null;          // null: il file non esiste ancora
        while (in.hasNextLine()) {
            String r = in.nextLine().trim();
            if (r.equals("fine")) break;
            // gestisci il comando
        }
    }
}
```

```test
riavvia
+ latte
+ pane
modificata?
salva
modificata?
svuota
condividi
riavvia
condividi
+ mele
modificata?
fine
>>>
Nessun file salvato
sì
Lista salvata (2 articoli)
no
Lista svuotata
Niente da condividere
Caricati 2 articoli
Oggetto: Lista della spesa
- latte
- pane
sì
```

hint: `salva` fa `file = new ArrayList<>(memoria)`: una **copia**, altrimenti le due liste sarebbero lo stesso oggetto.
hint: Per `modificata?` confronta con `memoria.equals(file)`; se `file` è null la lista è modificata solo se non è vuota.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> memoria = new ArrayList<>();
        List<String> file = null;
        while (in.hasNextLine()) {
            String r = in.nextLine().trim();
            if (r.equals("fine")) break;
            if (r.startsWith("+ ")) {
                memoria.add(r.substring(2).trim());
            } else if (r.equals("salva")) {
                file = new ArrayList<>(memoria);
                System.out.println("Lista salvata (" + file.size() + " articoli)");
            } else if (r.equals("svuota")) {
                memoria.clear();
                System.out.println("Lista svuotata");
            } else if (r.equals("riavvia")) {
                memoria = new ArrayList<>();
                if (file == null) {
                    System.out.println("Nessun file salvato");
                } else {
                    memoria.addAll(file);
                    System.out.println("Caricati " + memoria.size() + " articoli");
                }
            } else if (r.equals("condividi")) {
                if (memoria.isEmpty()) {
                    System.out.println("Niente da condividere");
                } else {
                    System.out.println("Oggetto: Lista della spesa");
                    for (String a : memoria) System.out.println("- " + a);
                }
            } else if (r.equals("modificata?")) {
                boolean mod = file == null ? !memoria.isEmpty() : !memoria.equals(file);
                System.out.println(mod ? "sì" : "no");
            } else if (!r.isEmpty()) {
                System.out.println("Comando sconosciuto: " + r);
            }
        }
    }
}
```
:::

:::recap
- Il menu si descrive in res/menu, si crea in onCreateOptionsMenu con getMenuInflater().inflate e si gestisce in onOptionsItemSelected.
- showAsAction: ifRoom, always, never (overflow).
- File: archivio interno con getFilesDir() (privato, senza permessi), esterno privato con getExternalFilesDir, cartelle pubbliche con Environment; si scrive con PrintWriter e si legge con BufferedReader.
- SharedPreferences per le piccole impostazioni.
- Condivisione: Intent ACTION_SEND con setType, EXTRA_SUBJECT, EXTRA_TEXT e createChooser.
:::
