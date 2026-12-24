---
id: c7-contatti
title: Permessi, contatti e geolocalizzazione
goal: Chiedere i permessi all'utente, leggere i contatti del telefono con una query e conoscere la posizione GPS del dispositivo.
minutes: 25
---

## I permessi
I dati personali (contatti, posizione, foto, microfono) non sono accessibili liberamente: l'app deve avere un **permesso**. Funziona in due passi:

1. nel **Manifest** si dichiara il permesso che si vuole usare;
2. per ogni **permesso pericoloso** (quelli che toccano dati personali) si chiede il consenso all'utente **mentre l'app gira**, con un popup del sistema: è la **richiesta durante l'esecuzione**. L'utente può concedere o negare, e può cambiare idea più tardi dalle impostazioni.

```xml
<uses-permission android:name="android.permission.READ_CONTACTS"/>
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>
<uses-permission android:name="android.permission.INTERNET"/>   <!-- permesso normale: nessun popup -->
```

```java
private static final int RICHIESTA_CONTATTI = 1;

private void controllaPermesso() {
    if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CONTACTS)
            == PackageManager.PERMISSION_GRANTED) {
        caricaContatti();                         // già concesso
    } else {
        ActivityCompat.requestPermissions(this,
                new String[]{ Manifest.permission.READ_CONTACTS }, RICHIESTA_CONTATTI);
    }
}

@Override
public void onRequestPermissionsResult(int codice, String[] permessi, int[] risultati) {
    super.onRequestPermissionsResult(codice, permessi, risultati);
    if (codice == RICHIESTA_CONTATTI) {
        if (risultati.length > 0 && risultati[0] == PackageManager.PERMISSION_GRANTED) {
            caricaContatti();
        } else {
            Toast.makeText(this, "Senza permesso non posso mostrare i contatti", Toast.LENGTH_LONG).show();
        }
    }
}
```

La risposta dell'utente arriva **dopo**, nella callback `onRequestPermissionsResult`, insieme al **codice di richiesta** che avevi scelto (qui `RICHIESTA_CONTATTI`) per riconoscerla: come per i dialoghi, `requestPermissions` non aspetta. Un'app ben fatta funziona anche se il permesso viene negato, magari con meno funzioni.

:::quiz
? L'utente nega il permesso ai contatti. Che cosa fa un'app scritta bene?
- Si chiude
- Richiede il permesso finché l'utente accetta
  ! Dopo due rifiuti Android non mostra più la richiesta.
+ Continua a funzionare senza quella funzione, e spiega che cosa manca
> Un permesso negato è una risposta normale, non un errore: va previsto come ogni altro caso.
:::

:::lessico
- **Permesso** (permission): l'autorizzazione che un'app deve avere per usare dati o funzioni protette del dispositivo.
- **Permesso pericoloso** (dangerous permission): un permesso che riguarda dati personali e va concesso dall'utente durante l'esecuzione.
- **Richiesta durante l'esecuzione** (runtime permission request): il popup del sistema con cui l'app chiede il consenso all'utente.
- **Codice di richiesta** (request code): il numero scelto dal programmatore per riconoscere a quale richiesta si riferisce la risposta.
:::

## Leggere i contatti
I contatti sono un piccolo database del telefono, condiviso tra le app tramite un **content provider**, in italiano **fornitore di contenuti**. Le classi stanno in `android.provider.ContactsContract`: `Contacts` per le persone, `CommonDataKinds.Phone` per i numeri, `Email`, `StructuredPostal` per gli indirizzi.

Si interroga attraverso il **risolutore di contenuti**, `getContentResolver().query(...)`, che ricorda molto JDBC: si indicano le colonne, la condizione `WHERE` con i parametri `?`, l'ordinamento, e si ottiene un **Cursor** da scorrere come un `ResultSet`.

```java
private void caricaNumeriCellulare(long idContatto) {
    String[] colonne = { Phone.NUMBER };
    String where = Phone.CONTACT_ID + " = ? AND " + Phone.TYPE + " = ?";
    String[] parametri = { String.valueOf(idContatto), String.valueOf(Phone.TYPE_MOBILE) };
    try (Cursor c = getContentResolver().query(Phone.CONTENT_URI, colonne, where, parametri, null)) {
        while (c != null && c.moveToNext()) {
            numeri.add(c.getString(0));
        }
    }
    adapter.notifyDataSetChanged();
}
```

Ogni numero ha un **tipo**: `TYPE_MOBILE` (cellulare), `TYPE_HOME` (casa), `TYPE_WORK` (lavoro). Per mostrare i contatti in una ListView direttamente dal cursore esiste `SimpleCursorAdapter`; per caricarli senza bloccare la schermata si usa un caricamento in background (`CursorLoader`).

:::quiz
? Perché nella query dei contatti si usano i parametri `?` invece di concatenare l'id?
+ Per lo stesso motivo dei PreparedStatement: niente errori di formato e niente SQL injection
- Perché Android non accetta numeri nelle stringhe
- Perché i parametri rendono la query più veloce da scrivere
> Il content provider usa SQLite: valgono le stesse regole di sicurezza viste con JDBC.
:::

:::lessico
- **Fornitore di contenuti** (content provider): il componente che espone i dati di un'app, come i contatti, alle altre app in modo controllato.
- **Cursore** (cursor): l'oggetto con i risultati di una query, da scorrere riga per riga con `moveToNext`.
- **Risolutore di contenuti** (content resolver): l'oggetto con cui un'app interroga i content provider.
:::

## La geolocalizzazione
Con la **geolocalizzazione** il telefono trova la sua posizione. Le fonti sono due, i **fornitori di posizione**: il **GPS** (satelliti, preciso, consuma batteria) e la rete (celle e Wi-Fi, meno precisa ma veloce). Una **posizione** è fatta di **latitudine e longitudine** in gradi, più altitudine, precisione in metri e ora del rilevamento.

Servono il permesso `ACCESS_FINE_LOCATION` (precisa) o `ACCESS_COARSE_LOCATION` (approssimativa), chiesti all'utente come sopra. Poi si chiede al `LocationManager` di ricevere gli aggiornamenti:

```java
LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
lm.requestLocationUpdates(LocationManager.GPS_PROVIDER,
        5000,      // al massimo ogni 5 secondi
        10,        // solo se ci si è spostati di almeno 10 metri
        posizione -> {
            double lat = posizione.getLatitude(), lon = posizione.getLongitude();
            testo.setText(String.format("%.5f, %.5f (±%.0f m)", lat, lon, posizione.getAccuracy()));
        });
```

Le app che usano Google Play Services preferiscono il `FusedLocationProviderClient`, che combina GPS, Wi-Fi e sensori scegliendo da solo il compromesso migliore tra precisione e batteria. In ogni caso gli aggiornamenti vanno fermati in `onPause` (`lm.removeUpdates(...)`) e riavviati in `onResume`, altrimenti il GPS resta acceso in secondo piano.

Sull'emulatore la posizione si simula dal pannello **Extended controls → Location**, scegliendo un punto sulla mappa o caricando un percorso.

Con due posizioni si può calcolare la distanza in linea d'aria, tenendo conto che la Terra è una sfera. È la **formula dell'emisenoverso** (*haversine*):

```java run
public class Main {
    static double distanzaKm(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371;                       // raggio medio della Terra in km
        double dLat = Math.toRadians(lat2 - lat1), dLon = Math.toRadians(lon2 - lon1);
        double a = Math.pow(Math.sin(dLat / 2), 2)
                 + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) * Math.pow(Math.sin(dLon / 2), 2);
        return 2 * R * Math.asin(Math.sqrt(a));
    }

    public static void main(String[] args) {
        double d = distanzaKm(45.4642, 9.1900, 41.9028, 12.4964);     // Milano e Roma
        System.out.println("Milano-Roma: " + Math.round(d) + " km");
    }
}
```

```output
Milano-Roma: 477 km
```

:::run
Premi **▶ Prova nell'editor** e stampa anche la distanza tra Milano e Torino, che si trova a 45.0703 di latitudine e 7.6869 di longitudine.
expect: Milano-Torino: 126 km

```java solution
public class Main {
    static double distanzaKm(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371;
        double dLat = Math.toRadians(lat2 - lat1), dLon = Math.toRadians(lon2 - lon1);
        double a = Math.pow(Math.sin(dLat / 2), 2)
                 + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) * Math.pow(Math.sin(dLon / 2), 2);
        return 2 * R * Math.asin(Math.sqrt(a));
    }

    public static void main(String[] args) {
        double d = distanzaKm(45.4642, 9.1900, 41.9028, 12.4964);
        System.out.println("Milano-Roma: " + Math.round(d) + " km");
        double t = distanzaKm(45.4642, 9.1900, 45.0703, 7.6869);
        System.out.println("Milano-Torino: " + Math.round(t) + " km");
    }
}
```
:::

:::lessico
- **Geolocalizzazione** (geolocation): la determinazione della posizione geografica del dispositivo.
- **Latitudine e longitudine** (latitude, longitude): le coordinate in gradi che indicano la posizione a nord o sud dell'equatore e a est o ovest di Greenwich.
- **Precisione** (accuracy): il raggio in metri entro cui si trova, con buona probabilità, la posizione vera.
- **Fornitore di posizione** (location provider): la fonte della posizione, come il GPS o la rete.
:::

## Sfida
:::sfida
Scrivi il filtro dell'app «Numeri di cellulare». Leggi righe `nome;tipo;numero` fino a `fine` (tipo è `mobile`, `home` o `work`; il nome può contenere spazi). Poi leggi una riga con il permesso: `concesso` o `negato`.

- Se il permesso è negato stampa solo `Permesso negato: nessun contatto`.
- Altrimenti considera solo i numeri di tipo `mobile`. Normalizza il numero togliendo spazi, trattini e il prefisso `+39` o `0039`. È un cellulare italiano valido se poi ha 10 cifre e inizia con `3`; i numeri non validi si scartano con la riga `Scartato: numero originale (nome)`.
- Alla fine stampa i contatti in ordine alfabetico di nome, ciascuno con i suoi numeri validi nell'ordine di lettura: `nome: n1, n2`. I contatti senza cellulari validi non si stampano. Se nessuno ha cellulari validi stampa `Nessun cellulare`.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String[]> righe = new ArrayList<>();
        while (in.hasNextLine()) {
            String r = in.nextLine().trim();
            if (r.equals("fine")) break;
            righe.add(r.split(";"));
        }
        String permesso = in.hasNextLine() ? in.nextLine().trim() : "negato";
        // filtra e stampa
    }
}
```

```test
Rossi Ada;mobile;+39 333 123 4567
Bianchi Luca;home;02 1234567
Rossi Ada;work;3471112222
Verdi Bea;mobile;0039-340-9876543
Bianchi Luca;mobile;331 22
Neri Ugo;mobile;3201234567
Rossi Ada;mobile;348 0000001
fine
concesso
>>>
Scartato: 331 22 (Bianchi Luca)
Neri Ugo: 3201234567
Rossi Ada: 3331234567, 3480000001
Verdi Bea: 3409876543
```

```test
Rossi Ada;mobile;3331234567
fine
negato
>>>
Permesso negato: nessun contatto
```

```test
Bianchi Luca;home;021234567
fine
concesso
>>>
Nessun cellulare
```

hint: Normalizza con `numero.replaceAll("[ -]", "")`, poi togli il prefisso con `startsWith("+39")` / `startsWith("0039")` e `substring`.
hint: Una `TreeMap<String, List<String>>` tiene i nomi in ordine alfabetico; `matches("3\\d{9}")` controlla il formato.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String[]> righe = new ArrayList<>();
        while (in.hasNextLine()) {
            String r = in.nextLine().trim();
            if (r.equals("fine")) break;
            righe.add(r.split(";"));
        }
        String permesso = in.hasNextLine() ? in.nextLine().trim() : "negato";
        if (!permesso.equals("concesso")) {
            System.out.println("Permesso negato: nessun contatto");
            return;
        }
        Map<String, List<String>> cellulari = new TreeMap<>();
        for (String[] p : righe) {
            if (p.length < 3 || !p[1].equals("mobile")) continue;
            String n = p[2].replaceAll("[ -]", "");
            if (n.startsWith("+39")) n = n.substring(3);
            else if (n.startsWith("0039")) n = n.substring(4);
            if (n.matches("3\\d{9}")) {
                cellulari.computeIfAbsent(p[0], k -> new ArrayList<>()).add(n);
            } else {
                System.out.println("Scartato: " + p[2] + " (" + p[0] + ")");
            }
        }
        if (cellulari.isEmpty()) System.out.println("Nessun cellulare");
        for (Map.Entry<String, List<String>> e : cellulari.entrySet()) {
            System.out.println(e.getKey() + ": " + String.join(", ", e.getValue()));
        }
    }
}
```
:::

:::recap
- I permessi si dichiarano nel Manifest; quelli pericolosi si chiedono all'utente con requestPermissions e la risposta arriva in onRequestPermissionsResult.
- I contatti si leggono con getContentResolver().query su ContactsContract: colonne, where con ?, ordinamento, Cursor.
- Ogni numero ha un tipo: TYPE_MOBILE, TYPE_HOME, TYPE_WORK.
- La posizione arriva da GPS o rete con LocationManager (o FusedLocationProviderClient), con permesso ACCESS_FINE_LOCATION; gli aggiornamenti si fermano in onPause.
- La distanza tra due coordinate si calcola con la formula haversine.
:::
