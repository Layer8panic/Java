---
id: c7-messaggi
title: Messaggi per l'utente e app in più lingue
goal: Avvisare l'utente con Toast, Snackbar e AlertDialog e tradurre l'app con le risorse alternative per lingua (localizzazione).
minutes: 20
---

## Toast: il messaggio che sparisce da solo
Un **Toast** è un piccolo riquadro che compare in basso per qualche secondo e poi scompare. Non blocca l'app e non si può toccare: è adatto a conferme e avvisi leggeri («Lista salvata», «Altezza sbagliata»).

```java
Toast.makeText(getApplicationContext(), "Altezza sbagliata", Toast.LENGTH_LONG).show();
Toast.makeText(this, R.string.salvato, Toast.LENGTH_SHORT).show();     // testo da strings.xml
```

`makeText` riceve il **contesto** (l'activity o l'applicazione), il testo e la durata: `LENGTH_SHORT` (circa 2 secondi) o `LENGTH_LONG` (circa 3,5). Il classico errore è dimenticare `.show()`: il Toast viene creato ma non compare.

Una **Snackbar** è simile ma compare dal basso della schermata e può avere un pulsante, per esempio *Annulla* dopo un'eliminazione:

```java
Snackbar.make(view, "Elemento eliminato", Snackbar.LENGTH_LONG)
        .setAction("Annulla", v -> ripristina())
        .show();
```

:::quiz
? L'utente ha appena eliminato un elemento e vuoi lasciargli la possibilità di ripensarci. Che cosa mostri?
- Un Toast
  ! Un Toast non si può toccare: niente pulsante Annulla.
+ Una Snackbar con il pulsante Annulla
- Un messaggio con `Log.i`
  ! Quello lo vedi solo tu, in Logcat.
> La Snackbar informa e offre un'azione, senza bloccare l'app con una domanda.
:::

:::lessico
- **Toast** (toast): un breve messaggio a comparsa che si chiude da solo senza interrompere l'utente.
- **Contesto** (context): l'oggetto, di solito l'activity, che dà accesso alle risorse e ai servizi del sistema.
- **Snackbar** (snackbar): un messaggio a comparsa in basso che può offrire un'azione, come Annulla.
:::

## AlertDialog: la domanda che aspetta una risposta
Quando l'utente **deve** scegliere (confermare un'eliminazione, salvare prima di uscire) si usa una finestra di dialogo. La si costruisce con `AlertDialog.Builder`, un **costruttore a catena**: imposti i pezzi uno alla volta, una chiamata dopo l'altra:

```java
new AlertDialog.Builder(this)
        .setTitle(R.string.conferma)
        .setMessage("Vuoi eliminare tutta la lista?")
        .setPositiveButton("Elimina", (dialog, quale) -> svuotaLista())
        .setNegativeButton("Annulla", null)          // null: chiude soltanto la finestra
        .setCancelable(false)                        // non si chiude toccando fuori
        .show();
```

È lo stesso ruolo di `JOptionPane.showConfirmDialog` in Swing, con una differenza: su Android il dialogo è **non bloccante**, cioè non ferma il codice. `show()` ritorna subito, e quello che deve succedere dopo la scelta va scritto dentro i listener dei pulsanti.

:::quiz
? Dopo `.show()` di un AlertDialog scrivi `svuotaLista();`. Quando viene eseguita?
+ Subito, senza aspettare la risposta dell'utente
- Solo se l'utente preme Elimina
- Quando il dialogo si chiude
> Su Android i dialoghi non bloccano: l'azione va messa nel listener di setPositiveButton.
:::

:::lessico
- **Finestra di dialogo** (dialog): una piccola finestra sopra la schermata che chiede una conferma o una scelta.
- **Costruttore a catena** (builder): un oggetto che si configura con più chiamate di seguito e alla fine produce l'oggetto completo.
- **Non bloccante** (non-blocking): un'operazione che restituisce subito il controllo al programma, senza aspettare il risultato.
:::

## La localizzazione
**Localizzare** un'app vuol dire adattarla a un altro paese: soprattutto tradurre i testi, a volte anche formati di date, numeri e valute. Con le risorse di Android non si tocca una riga di codice.

Il file `res/values/strings.xml` è la risorsa **predefinita** (*default*), scritta nella lingua che si pensa più usata. Le traduzioni sono **risorse alternative**: per ogni lingua si crea una cartella con il suo **qualificatore** e, se serve, quello della regione:

```text
res/
├── values/strings.xml          ← predefinita (italiano)
├── values-en/strings.xml       ← inglese
├── values-fr/strings.xml       ← francese
└── values-pt-rBR/strings.xml   ← portoghese del Brasile
```

```xml
<!-- values/strings.xml -->
<string name="cognome">Cognome</string>
<!-- values-en/strings.xml -->
<string name="cognome">Last name</string>
```

All'avvio Android sceglie la risorsa che corrisponde meglio alla lingua del telefono: prima lingua **e** regione (`pt-rBR`), poi solo la lingua (`pt`), infine la predefinita, che fa da **ripiego**. Se una stringa manca nella traduzione, viene presa dalla predefinita: per questo `values/strings.xml` deve contenere **tutte** le stringhe, altrimenti l'app si chiude su un telefono in una lingua non prevista.

Android Studio ha il **Translations Editor** (clic destro su `strings.xml` → *Open Translations Editor*): una tabella con una colonna per lingua, dove le traduzioni mancanti sono in rosso.

Lo stesso meccanismo dei qualificatori vale per altre risorse: `layout-land` per lo schermo orizzontale, `values-night` per il tema scuro, `drawable-hdpi` per gli schermi ad alta densità.

Oltre ai testi cambiano anche i numeri: il punto e la virgola si scambiano di posto. In Java ci pensa `NumberFormat`, a cui si passa un `Locale`, cioè lingua e paese:

```java run
import java.text.NumberFormat;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        double prezzo = 1234.5;
        System.out.println("Italia: " + NumberFormat.getInstance(Locale.ITALY).format(prezzo));
        System.out.println("USA: " + NumberFormat.getInstance(Locale.US).format(prezzo));
        System.out.println("Germania: " + NumberFormat.getInstance(Locale.GERMANY).format(prezzo));
    }
}
```

```output
Italia: 1.234,5
USA: 1,234.5
Germania: 1.234,5
```

:::run
Premi **▶ Prova nell'editor** e stampa il prezzo anche in dollari, con il simbolo e due decimali: basta usare `NumberFormat.getCurrencyInstance(Locale.US)`.
expect: $1,234.50

```java solution
import java.text.NumberFormat;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        double prezzo = 1234.5;
        System.out.println("Italia: " + NumberFormat.getInstance(Locale.ITALY).format(prezzo));
        System.out.println("USA: " + NumberFormat.getInstance(Locale.US).format(prezzo));
        System.out.println("Germania: " + NumberFormat.getInstance(Locale.GERMANY).format(prezzo));
        System.out.println("In dollari: " + NumberFormat.getCurrencyInstance(Locale.US).format(prezzo));
    }
}
```
:::

:::lessico
- **Localizzazione** (localization, l10n): l'adattamento di un'app alla lingua e alle abitudini di un paese.
- **Risorsa alternativa** (alternative resource): una versione di una risorsa scelta in base a lingua, orientamento o altre caratteristiche del dispositivo.
- **Qualificatore** (qualifier): il suffisso del nome di una cartella di risorse, come `-en` o `-land`, che dice quando usarla.
- **Ripiego** (fallback): la risorsa predefinita usata quando non ne esiste una più adatta.
:::

## Sfida
:::sfida
Simula la scelta delle risorse di Android. Leggi righe `cartella nome=testo` (cartella è `values`, `values-en`, `values-pt-rBR` e simili) fino a `---`. Poi leggi richieste `lingua nome`, dove lingua è come `it`, `en`, `pt-BR`, `fr`.

Per ogni richiesta cerca la stringa in quest'ordine: `values-LINGUA-rREGIONE` (solo se la lingua ha una regione), `values-LINGUA`, `values`. Stampa `lingua nome: testo [cartella]`. Se il nome non esiste nemmeno in `values` stampa `lingua nome: CRASH, manca in values`.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, String> risorse = new HashMap<>();   // "cartella/nome" → testo
        while (in.hasNextLine()) {
            String r = in.nextLine();
            if (r.equals("---")) break;
            int sp = r.indexOf(' '), u = r.indexOf('=');
            risorse.put(r.substring(0, sp) + "/" + r.substring(sp + 1, u), r.substring(u + 1));
        }
        // rispondi alle richieste
    }
}
```

```test
values cognome=Cognome
values salva=Salva
values-en cognome=Last name
values-en salva=Save
values-pt salva=Salvar
values-pt-rBR salva=Gravar
values-en titolo=Title
---
en cognome
fr salva
pt-BR salva
pt-PT salva
pt-BR cognome
it titolo
>>>
en cognome: Last name [values-en]
fr salva: Salva [values]
pt-BR salva: Gravar [values-pt-rBR]
pt-PT salva: Salvar [values-pt]
pt-BR cognome: Cognome [values]
it titolo: CRASH, manca in values
```

hint: Dividi la lingua con `split("-")`: se ci sono due pezzi la prima cartella da provare è `"values-" + p[0] + "-r" + p[1]`.
hint: Metti le cartelle da provare in una lista nell'ordine giusto e fermati alla prima che contiene `cartella + "/" + nome`.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, String> risorse = new HashMap<>();
        while (in.hasNextLine()) {
            String r = in.nextLine();
            if (r.equals("---")) break;
            int sp = r.indexOf(' '), u = r.indexOf('=');
            risorse.put(r.substring(0, sp) + "/" + r.substring(sp + 1, u), r.substring(u + 1));
        }
        while (in.hasNext()) {
            String lingua = in.next();
            if (!in.hasNext()) break;
            String nome = in.next();
            String[] p = lingua.split("-");
            List<String> cartelle = new ArrayList<>();
            if (p.length == 2) cartelle.add("values-" + p[0] + "-r" + p[1]);
            cartelle.add("values-" + p[0]);
            cartelle.add("values");
            String trovata = null;
            for (String c : cartelle) {
                if (risorse.containsKey(c + "/" + nome)) { trovata = c; break; }
            }
            if (trovata == null) {
                System.out.println(lingua + " " + nome + ": CRASH, manca in values");
            } else {
                System.out.println(lingua + " " + nome + ": " + risorse.get(trovata + "/" + nome) + " [" + trovata + "]");
            }
        }
    }
}
```
:::

:::recap
- Toast.makeText(contesto, testo, durata).show(): messaggio breve che sparisce; Snackbar può avere un'azione.
- AlertDialog.Builder con titolo, messaggio e pulsanti; non blocca: l'azione va nel listener.
- Localizzazione: values/strings.xml predefinita e completa, values-en, values-pt-rBR per le traduzioni.
- Android sceglie lingua e regione, poi la sola lingua, poi la predefinita; gli stessi qualificatori valgono per layout-land, values-night.
:::
