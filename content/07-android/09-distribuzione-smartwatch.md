---
id: c7-wear
title: Pubblicare l'app e programmare lo smartwatch
goal: Firmare e pubblicare un'app su Google Play, conoscere i dispositivi indossabili e Wear OS e far comunicare orologio e telefono.
minutes: 25
---

## Pubblicare l'app
Le app si distribuiscono negli **store di applicazioni**, negozi online gestiti da chi produce il sistema o i dispositivi. Per Android il principale è **Google Play**, raggiungibile dall'app *Play Store* preinstallata sui telefoni e dal sito `play.google.com`; ne esistono altri (Samsung Galaxy Store, Amazon Appstore, F-Droid per il software libero).

Per pubblicare su Google Play:

1. **registrazione** come sviluppatore nella **Google Play Console**, con una quota d'iscrizione una tantum; le app gratuite non pagano altro, su quelle a pagamento Google trattiene una percentuale;
2. **collaudo** su più emulatori e telefoni veri;
3. **firma** del pacchetto (vedi sotto);
4. compilazione della **scheda dello store**: nome, descrizione, icona, schermate, categoria, classificazione dei contenuti, informativa sulla privacy;
5. caricamento e **revisione** da parte di Google; poi l'app è pubblica.

Si può pubblicare prima su un **canale di test** (interno, chiuso, aperto) per farla provare a pochi utenti.

### Firma, APK e App Bundle
Ogni app deve avere una **firma digitale**: va firmata con una chiave privata che conosce solo chi l'ha scritta. La firma garantisce che gli aggiornamenti arrivino dallo stesso autore: Android installa un aggiornamento solo se è firmato con la stessa chiave della versione installata.

La chiave sta in un **archivio delle chiavi**, il file **keystore** (`.jks`), protetto da password. Si crea in Android Studio dal menu **Build → Generate Signed Bundle / APK**, indicando percorso del keystore, password, **alias** della chiave, anni di validità e dati dell'autore.

| Pacchetto | Estensione | A che cosa serve |
|---|---|---|
| APK di debug | `app-debug.apk` | quello che Android Studio installa sull'emulatore, firmato con una chiave di prova |
| APK firmato | `.apk` | si installa direttamente su un telefono (con l'opzione *installa app sconosciute*) |
| Android App Bundle | `.aab` | si carica su Google Play, che ne ricava APK ottimizzati per ogni telefono |

>! Se perdi il keystore o la sua password non puoi più aggiornare l'app con la tua chiave. Va conservato con una copia di sicurezza, e mai caricato in un repository pubblico.

:::quiz
? Per pubblicare una nuova app su Google Play quale file carichi?
- app-debug.apk
+ Il file .aab firmato
- Il progetto zippato
> Google Play chiede l'Android App Bundle firmato; l'APK firmato serve per installare l'app direttamente su un dispositivo.
:::

:::lessico
- **Store di applicazioni** (app store): il negozio online da cui gli utenti scaricano e aggiornano le app.
- **Firma digitale** (digital signature): il sigillo, creato con una chiave privata, che dimostra chi ha prodotto un pacchetto e che non è stato modificato.
- **Archivio delle chiavi** (keystore): il file protetto da password che contiene la chiave privata usata per firmare.
- **App Bundle** (Android App Bundle, AAB): il formato da caricare su Google Play, da cui lo store genera gli APK per i singoli dispositivi.
- **Canale di test** (testing track): una pubblicazione limitata a un gruppo di persone prima del rilascio a tutti.
:::

## Smartwatch e Wear OS
Uno **smartwatch** è un orologio con un sistema operativo che esegue vere app. È un **dispositivo indossabile** (*wearable*): schermo touch piccolo, tondo o quadrato, connessione Bluetooth o Wi-Fi verso il telefono, e molti sensori:

- di **movimento**: accelerometro, giroscopio (contapassi, riconoscimento delle attività);
- **ambientali**: barometro, altimetro, bussola;
- ogni **sensore biometrico** misura dati del corpo: battito cardiaco, a volte ossigenazione del sangue;
- spesso un **GPS** proprio, per correre senza telefono.

**Wear OS** è la versione di Android per orologi. Le app si scrivono con Android Studio scegliendo il modello *Wear OS* nel nuovo progetto e si provano su un emulatore della categoria *Wear OS*. I quadranti personalizzati sono app speciali chiamate **Watch Faces**.

Le regole dell'interfaccia cambiano: una sola informazione importante per schermata, testi grandi, pochi tocchi (meglio un pulsante grande che tre piccoli), interazioni brevi di pochi secondi. I layout come `BoxInsetLayout` tengono il contenuto dentro l'area visibile anche sugli schermi rotondi.

:::quiz
? Disegni la schermata dell'orologio da usare mentre si corre. Che cosa ci metti?
- Tempo, distanza, battito, mappa e classifica, così c'è tutto
  ! Su uno schermo così piccolo, e correndo, non si leggerebbe niente.
+ Il tempo, scritto grande, e un pulsante Stop
- Un modulo per scrivere nome, età e obiettivo
  ! I dati si inseriscono dal telefono, prima di partire.
> Una sola informazione importante per schermata e pochi tocchi: chi corre guarda l'orologio per un secondo.
:::

:::lessico
- **Dispositivo indossabile** (wearable device): un apparecchio elettronico che si porta addosso, come uno smartwatch o un braccialetto.
- **Sensore biometrico** (biometric sensor): un sensore che misura dati del corpo, come il battito cardiaco.
- **Wear OS** (Wear OS): la versione di Android per gli orologi intelligenti.
:::

## Orologio e telefono che si parlano
Se l'app deve scambiare dati tra orologio e telefono si creano **due app**, una per dispositivo, nello stesso progetto (due moduli) e con lo stesso nome di pacchetto. Comunicano con le API **Wearable** di Google Play Services:

```java
// sull'orologio: invia "distanza;minuti" a tutti i telefoni collegati
Wearable.getNodeClient(this).getConnectedNodes().addOnSuccessListener(nodi -> {
    for (Node nodo : nodi) {
        Wearable.getMessageClient(this)
                .sendMessage(nodo.getId(), "/gara", (metri + ";" + minuti).getBytes(StandardCharsets.UTF_8));
    }
});
```

```java
// sul telefono: l'activity implementa MessageClient.OnMessageReceivedListener
@Override
public void onMessageReceived(MessageEvent evento) {
    if (evento.getPath().equals("/gara")) {
        String[] dati = new String(evento.getData(), StandardCharsets.UTF_8).split(";");
        // mostra distanza e velocità
    }
}
```

Un **nodo** è un dispositivo collegato; il **percorso** (`/gara`) fa da etichetta per distinguere i tipi di messaggio. Il listener si registra in `onResume` con `Wearable.getMessageClient(this).addListener(this)` e si rimuove in `onPause`.

Quando il telefono riceve distanza e minuti, calcola la velocità media e il passo, cioè i minuti che servono per un chilometro:

```java run
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        double metri = 10000, minuti = 50;
        double km = metri / 1000;
        double kmh = km / (minuti / 60);
        double passo = minuti / km;                             // minuti per km
        int min = (int) passo, sec = (int) Math.round((passo - min) * 60);
        System.out.println(String.format(Locale.ROOT, "Velocità media: %.1f km/h", kmh));
        System.out.println(String.format("Passo: %d:%02d min/km", min, sec));
    }
}
```

```output
Velocità media: 12.0 km/h
Passo: 5:00 min/km
```

:::run
Premi **▶ Prova nell'editor** e inserisci una corsa di 8000 metri in 46 minuti. Poi stampa quanto ci metterebbe la stessa persona, a quel passo, per una mezza maratona (21.097 km): `Mezza maratona: 121 minuti`.
expect: Mezza maratona: 121 minuti

```java solution
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        double metri = 8000, minuti = 46;
        double km = metri / 1000;
        double kmh = km / (minuti / 60);
        double passo = minuti / km;
        int min = (int) passo, sec = (int) Math.round((passo - min) * 60);
        System.out.println(String.format(Locale.ROOT, "Velocità media: %.1f km/h", kmh));
        System.out.println(String.format("Passo: %d:%02d min/km", min, sec));
        System.out.println("Mezza maratona: " + Math.round(passo * 21.097) + " minuti");
    }
}
```
:::

:::lessico
- **Nodo** (node): un dispositivo collegato con cui un'app Wear OS può scambiare messaggi.
:::

## Sfida
:::sfida
Scrivi la parte di calcolo dell'app **Gara di corsa**. Ogni riga che arriva dall'orologio ha la forma `nome;metri;minuti` (minuti può avere decimali con il punto). Leggi fino a `fine`.

Per ogni riga valida stampa `nome: X km/h, passo M:SS` con la velocità a un decimale e il passo in minuti e secondi al km (secondi arrotondati, su due cifre; se l'arrotondamento dà 60 secondi, aumenta i minuti). Una riga è **non valida** se mancano campi, se i numeri non si leggono o se metri o minuti non sono maggiori di 0: stampa `Dati non validi: riga`.

Alla fine stampa `Vincitore: nome` (velocità maggiore; a parità vale il primo letto) oppure `Nessun risultato valido`.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextLine()) {
            String r = in.nextLine().trim();
            if (r.equals("fine")) break;
            // analizza la riga
        }
    }
}
```

```test
Ada;10000;50
Bob;5000;27.5
Cleo;abc;20
Dario;3000;0
Ema;21097;105.5
fine
>>>
Ada: 12.0 km/h, passo 5:00
Bob: 10.9 km/h, passo 5:30
Dati non validi: Cleo;abc;20
Dati non validi: Dario;3000;0
Ema: 12.0 km/h, passo 5:00
Vincitore: Ada
```

```test
Uno;1000;3.999
Due;100
fine
>>>
Uno: 15.0 km/h, passo 4:00
Dati non validi: Due;100
Vincitore: Uno
```

```test
fine
>>>
Nessun risultato valido
```

hint: Calcola il passo in **secondi totali** al km arrotondati, `long s = Math.round(minuti * 60 / (metri / 1000))`, poi `s / 60` e `s % 60`: così il caso dei 60 secondi si sistema da solo.
hint: Formatta con `String.format(Locale.ROOT, "%.1f", kmh)` e `String.format("%d:%02d", m, s)`.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String vincitore = null;
        double migliore = -1;
        while (in.hasNextLine()) {
            String r = in.nextLine().trim();
            if (r.equals("fine")) break;
            if (r.isEmpty()) continue;
            String[] p = r.split(";");
            double metri, minuti;
            try {
                if (p.length != 3) throw new NumberFormatException();
                metri = Double.parseDouble(p[1]);
                minuti = Double.parseDouble(p[2]);
                if (metri <= 0 || minuti <= 0) throw new NumberFormatException();
            } catch (NumberFormatException e) {
                System.out.println("Dati non validi: " + r);
                continue;
            }
            double kmh = (metri / 1000) / (minuti / 60);
            long sec = Math.round(minuti * 60 / (metri / 1000));
            System.out.println(p[0] + ": " + String.format(Locale.ROOT, "%.1f", kmh) + " km/h, passo "
                    + String.format("%d:%02d", sec / 60, sec % 60));
            if (kmh > migliore) {
                migliore = kmh;
                vincitore = p[0];
            }
        }
        System.out.println(vincitore == null ? "Nessun risultato valido" : "Vincitore: " + vincitore);
    }
}
```
:::

:::recap
- Le app si distribuiscono negli store; per Google Play servono registrazione nella Play Console, collaudo, firma, scheda dello store e revisione.
- La firma con la chiave del keystore garantisce che gli aggiornamenti vengano dallo stesso autore: il keystore non va perso.
- APK firmato per installare direttamente, Android App Bundle (.aab) per Google Play.
- Wear OS è Android per smartwatch: schermi piccoli e tondi, sensori di movimento, ambientali e biometrici, interazioni brevi.
- Orologio e telefono hanno due app che si scambiano messaggi con NodeClient e MessageClient.
:::
