---
id: c7-android
title: Informatica mobile, Android e Android Studio
goal: Capire che cosa distingue un dispositivo mobile, come è fatto il sistema Android, come si installa Android Studio e come si creano gli emulatori.
minutes: 20
---

## Benvenuto nel Corso 7
Fin qui i tuoi programmi giravano su un computer: console, finestre, server web. In questo corso li porti sul **telefono**. Il linguaggio resta Java (alla fine vedrai anche Kotlin), ma cambia l'ambiente: schermo piccolo e touch, batteria da risparmiare, l'utente che passa da un'app all'altra di continuo.

Il codice Android usa librerie che non fanno parte del JDK, quindi gli esempi Android li proverai in **Android Studio**. Nell'editor del corso, invece, eserciterai in Java puro la **logica** delle app: i calcoli, le liste, le macchine a stati, la validazione dei dati.

## Informatica mobile
Con **informatica mobile** si intende l'uso di dispositivi che l'utente porta con sé: smartphone, tablet, smartwatch, ma anche il sistema dell'auto. Rispetto a un PC hanno caratteristiche proprie:

| Caratteristica | Che cosa comporta per chi programma |
|---|---|
| schermo piccolo e touch | pochi elementi per schermata, pulsanti grandi, niente mouse né tasto destro |
| batteria | evitare calcoli e connessioni inutili, fermare il lavoro quando l'app non è in primo piano |
| connessione variabile | gestire l'assenza di rete senza bloccare l'app |
| sensori | GPS, accelerometro, fotocamera, microfono, battito cardiaco |
| dati personali | contatti, posizione, foto: servono **permessi** espliciti dell'utente |

## Il sistema operativo Android
**Android** è il sistema operativo di Google per dispositivi mobili, basato sul **kernel Linux**. Il suo codice è **open source**: ogni produttore (Samsung, Xiaomi, Motorola…) può adattarlo ai propri telefoni. Il principale concorrente è **iOS** di Apple, che invece gira solo sui dispositivi Apple e ha il codice chiuso.

Le **app** sono programmi scaricati da un negozio online (*marketplace*): per Android il principale è **Google Play**. Si scrivono in **Java** o **Kotlin**, vengono compilate e impacchettate in un file **APK** (*Android Package*) ed eseguite dalla macchina virtuale di Android, **ART** (*Android Run Time*).

Ogni versione di Android ha un nome commerciale e un **livello di API** (*API level*), cioè il numero della versione delle librerie che offre ai programmatori:

| Versione | API level |
|---|---|
| Android 9 | 28 |
| Android 10 | 29 |
| Android 11 | 30 |
| Android 12 | 31 |
| Android 13 | 33 |
| Android 14 | 34 |

Un'app dichiara la versione **minima** su cui funziona (`minSdk`): più è bassa, più telefoni (anche vecchi) la possono installare, ma meno funzioni recenti può usare.

:::lessico
- **Informatica mobile** (mobile computing): l'uso di dispositivi portatili, come smartphone e tablet, sempre connessi e pieni di sensori.
- **Sistema operativo open source** (open source operating system): un sistema il cui codice sorgente è pubblico e modificabile.
- **App** (app, application): un programma per dispositivi mobili, distribuito di solito tramite un negozio online.
- **Livello di API** (API level): il numero che identifica la versione delle librerie offerte da una versione di Android.
- **APK** (Android Package): il file che contiene un'app Android compilata, pronta da installare.
:::

## L'interfaccia di un dispositivo Android
Gli elementi che l'utente vede sempre:

- la **schermata Home**, con le icone delle app e i **widget** (piccoli riquadri informativi, come meteo e orologio);
- la **barra di stato** in alto, con ora, batteria, rete e notifiche;
- la **barra di navigazione** in basso, con i pulsanti o i gesti *Indietro*, *Home* e *App recenti*;
- il **cassetto delle app** (*app drawer*), con l'elenco di tutte le app installate;
- il pannello delle **notifiche**, che si apre trascinando dall'alto.

Il pulsante *Indietro* è importante per chi programma: chiude la schermata corrente e torna alla precedente. Un'app ben fatta lo rispetta sempre.

## Android Studio
**Android Studio** è l'ambiente di sviluppo (**IDE**) ufficiale di Google, gratuito, per Windows, macOS e Linux. Si scarica da `developer.android.com/studio`; l'installazione guidata scarica anche:

- l'**Android SDK** (*Software Development Kit*): librerie, strumenti di compilazione e le immagini delle varie versioni di Android;
- l'**emulatore**, per provare le app senza telefono;
- **Gradle**, lo strumento che compila il progetto e scarica le librerie necessarie.

Dallo **SDK Manager** (menu *Tools*) si aggiungono o aggiornano le versioni di Android e gli strumenti.

## Gli emulatori
Un **emulatore**, o **AVD** (*Android Virtual Device*), è un telefono simulato sul computer. Si crea dal **Device Manager** scegliendo:

- la **categoria** (*Phone*, *Tablet*, *Wear OS*, *TV*, *Automotive*);
- il **modello**, con dimensione e **risoluzione** dello schermo;
- la versione di Android (l'immagine di sistema da scaricare).

Conviene crearne più di uno: per esempio uno smartphone economico con Android 9 e schermo 768×1280, uno di fascia alta con Android 13 e un tablet. Così controlli che l'app funzioni con versioni vecchie e schermi diversi. Per provare su un telefono vero basta attivare le **Opzioni sviluppatore** e il **Debug USB** e collegarlo al computer.

:::quiz
? Un'app ha minSdk 29. Si può installare su un telefono con Android 9?
- Sì, minSdk è solo un consiglio
+ No, Android 9 ha API level 28, meno del minimo richiesto
- Sì, ma solo dall'emulatore
> Il telefono deve avere un API level maggiore o uguale a minSdk: 28 < 29, quindi Google Play non la propone nemmeno.
:::

:::run
Il controllo che fa Google Play prima di mostrare un'app è un semplice confronto. Premi **▶ Prova nell'editor** e prova con altri telefoni.
expect: Galaxy A10 (API 28): non compatibile

```java solution
public class Main {
    public static void main(String[] args) {
        int minSdk = 29;
        String[] telefoni = { "Pixel 7", "Galaxy A10" };
        int[] api = { 34, 28 };
        for (int i = 0; i < telefoni.length; i++) {
            String esito = api[i] >= minSdk ? "compatibile" : "non compatibile";
            System.out.println(telefoni[i] + " (API " + api[i] + "): " + esito);
        }
    }
}
```
:::

:::lessico
- **Ambiente di sviluppo integrato** (IDE, Integrated Development Environment): un programma che riunisce editor, compilatore, debugger e strumenti di progetto.
- **SDK** (Software Development Kit): l'insieme di librerie e strumenti per sviluppare su una piattaforma.
- **Emulatore** (emulator, AVD): un dispositivo virtuale che riproduce un telefono o un tablet sul computer.
- **Risoluzione** (resolution): il numero di pixel dello schermo in larghezza e altezza.
- **Debug USB** (USB debugging): l'opzione del telefono che permette al computer di installare ed eseguire le app in prova.
:::

## Sfida
:::sfida
Prepari i **dispositivi di prova** per un'app. Leggi `minSdk` e `targetSdk`, poi righe `nome apiLevel` fino a `fine`. Per ogni dispositivo stampa:

- `nome: non installabile` se l'API level è minore di minSdk;
- `nome: ok` se è compreso tra minSdk e targetSdk (estremi inclusi);
- `nome: ok, da verificare` se è maggiore di targetSdk (versione più nuova di quella su cui hai provato).

Infine stampa `Copertura: x su n`, contando i dispositivi installabili. Se minSdk è maggiore di targetSdk stampa solo `Errore: minSdk maggiore di targetSdk`. Un API level non numerico produce `nome: dato non valido` e non conta.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int minSdk = in.nextInt();
        int targetSdk = in.nextInt();
        // controlla e leggi i dispositivi
    }
}
```

```test
28 33
smartLow 28
smartHigh 33
vecchio 26
nuovo 34
tablet x
fine
>>>
smartLow: ok
smartHigh: ok
vecchio: non installabile
nuovo: ok, da verificare
tablet: dato non valido
Copertura: 3 su 4
```

```test
33 28
fine
>>>
Errore: minSdk maggiore di targetSdk
```

hint: Leggi `String nome = in.next()`; se è `fine` esci, altrimenti leggi il livello come stringa e convertilo con `Integer.parseInt` dentro un `try`.
hint: Tieni due contatori: dispositivi validi (n) e installabili (x).

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int minSdk = in.nextInt();
        int targetSdk = in.nextInt();
        if (minSdk > targetSdk) {
            System.out.println("Errore: minSdk maggiore di targetSdk");
            return;
        }
        int n = 0, x = 0;
        while (in.hasNext()) {
            String nome = in.next();
            if (nome.equals("fine") || !in.hasNext()) break;
            String livello = in.next();
            int api;
            try {
                api = Integer.parseInt(livello);
            } catch (NumberFormatException e) {
                System.out.println(nome + ": dato non valido");
                continue;
            }
            n++;
            if (api < minSdk) {
                System.out.println(nome + ": non installabile");
            } else {
                x++;
                System.out.println(nome + (api <= targetSdk ? ": ok" : ": ok, da verificare"));
            }
        }
        System.out.println("Copertura: " + x + " su " + n);
    }
}
```
:::

:::recap
- I dispositivi mobili hanno schermo touch, batteria, rete variabile, sensori e dati personali protetti da permessi.
- Android: sistema open source basato su Linux; app in Java o Kotlin, impacchettate in APK, eseguite da ART.
- Ogni versione di Android ha un API level; minSdk è la versione minima per installare l'app.
- Android Studio include SDK, emulatore e Gradle; gli emulatori (AVD) si creano dal Device Manager.
:::
