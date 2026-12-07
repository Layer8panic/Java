---
id: c5-ui
title: L'interfaccia per l'utente
goal: Capire schermi e dispositivi di puntamento, i principi per progettare un'interfaccia e perché gli elementi grafici sono oggetti.
minutes: 20
---

## Schermi e dispositivi di puntamento
L'**interfaccia utente** è tutto ciò che sta tra la persona e il programma: quello che vede e gli strumenti con cui agisce. Le prime interfacce erano **a riga di comando** (testo e tastiera, come la console dei corsi precedenti); oggi la maggior parte dei programmi ha un'**interfaccia grafica** (GUI) fatta di finestre, icone, menu e un puntatore.

Lo **schermo** è una griglia di punti luminosi, i **pixel**. Le sue caratteristiche principali:

| Caratteristica | Che cos'è | Esempio |
|---|---|---|
| risoluzione | pixel in larghezza × altezza | 1920 × 1080 (Full HD) |
| diagonale | misura in pollici (1" = 2,54 cm) | 15,6" |
| densità | pixel per pollice (PPI): più è alta, più l'immagine è nitida | 141 PPI |
| rapporto d'aspetto | larghezza : altezza | 16:9 |

La densità si calcola con il teorema di Pitagora: si trova quanti pixel stanno lungo la diagonale e si divide per i pollici.

I **dispositivi di puntamento** muovono il cursore e permettono di selezionare: **mouse**, **touchpad**, **touchscreen** (il dito al posto del cursore), **penna** (stilo), **trackball**, **joystick**. Ognuno genera degli **eventi** (clic, trascinamento, tocco) che il programma riceve: li vedrai nel prossimo modulo.

```java run
public class Main {
    static double ppi(int larghezza, int altezza, double pollici) {
        double diagonalePixel = Math.sqrt((double) larghezza * larghezza + (double) altezza * altezza);
        return diagonalePixel / pollici;
    }

    public static void main(String[] args) {
        System.out.printf("Portatile 15,6\" Full HD: %.0f PPI%n", ppi(1920, 1080, 15.6));
        System.out.printf("Monitor 27\" 4K:          %.0f PPI%n", ppi(3840, 2160, 27));
        System.out.printf("Smartphone 6,1\":         %.0f PPI%n", ppi(1179, 2556, 6.1));
    }
}
```

```output
Portatile 15,6" Full HD: 141 PPI
Monitor 27" 4K:          163 PPI
Smartphone 6,1":         461 PPI
```

:::quiz
? Due schermi hanno la stessa risoluzione, ma uno è più piccolo. Quale ha la densità maggiore?
+ Quello più piccolo
- Quello più grande
- Hanno la stessa densità
> Gli stessi pixel distribuiti su meno pollici: più pixel per pollice.
:::

:::lessico
- **Interfaccia utente** (user interface, UI): la parte del programma con cui la persona vede i dati e dà i comandi.
- **Interfaccia a riga di comando** (command-line interface, CLI): un'interfaccia fatta solo di testo, comandi scritti e risposte.
- **Pixel** (picture element): il singolo punto luminoso che forma l'immagine sullo schermo.
- **Risoluzione** (resolution): il numero di pixel in larghezza e altezza di uno schermo.
- **Dispositivo di puntamento** (pointing device): uno strumento per muovere il cursore e selezionare, come mouse, touchpad o touchscreen.
:::

## Progettare l'interfaccia
Un programma può funzionare benissimo ed essere comunque difficile da usare. La **progettazione dell'interfaccia** segue alcuni principi semplici:

1. **Coerenza**: stessi comandi, stessi nomi e stesse posizioni in tutto il programma (il pulsante OK sempre nello stesso punto).
2. **Riscontro** (*feedback*): ogni azione ha una risposta visibile: un messaggio, un colore, una barra di avanzamento.
3. **Prevenzione degli errori**: meglio un elenco di scelte che un campo libero; meglio disattivare un pulsante che segnalare l'errore dopo il clic.
4. **Messaggi chiari**: dire che cosa è successo e come rimediare, senza codici incomprensibili.
5. **Semplicità**: in primo piano le funzioni usate più spesso, il resto nei menu.
6. **Accessibilità**: testi abbastanza grandi, contrasto alto, uso con la sola tastiera, etichette lette dai lettori di schermo.

Una disciplina intera, l'**usabilità**, studia quanto un'interfaccia è facile da imparare e da usare; la **UX** (*user experience*) guarda all'esperienza complessiva della persona.

:::quiz
? Un modulo chiede la data di nascita. Quale scelta applica la prevenzione degli errori?
- Un campo di testo libero con un messaggio d'errore se il formato è sbagliato
+ Un selettore di data, oppure tre elenchi per giorno, mese e anno
- Un campo libero senza controlli
> Se l'utente può solo scegliere tra valori validi, l'errore non può nascere.
:::

:::lessico
- **Usabilità** (usability): la facilità con cui le persone imparano a usare un'interfaccia e raggiungono i loro scopi.
- **Esperienza utente** (user experience, UX): l'insieme delle impressioni e della soddisfazione di chi usa un prodotto.
- **Riscontro** (feedback): la risposta visibile o sonora che il programma dà a ogni azione dell'utente.
- **Accessibilità** (accessibility): la possibilità di usare l'interfaccia anche per chi ha disabilità visive, motorie o cognitive.
:::

## Gli elementi grafici sono oggetti
Ogni elemento di un'interfaccia (finestra, pulsante, casella di testo, elenco) è un **oggetto** di una classe, esattamente come quelli del Corso 3:

| Concetto a oggetti | Nell'interfaccia grafica | Esempio con un pulsante |
|---|---|---|
| attributi | proprietà visibili | testo, colore, dimensione, attivo o no |
| metodi | operazioni sull'elemento | `setText("OK")`, `setEnabled(false)` |
| eventi | azioni dell'utente a cui reagire | il clic |
| ereditarietà | famiglie di componenti | tutti i componenti Swing derivano da `JComponent` |
| composizione | contenitori che contengono componenti | una finestra contiene pannelli, che contengono pulsanti |

Per questo programmare un'interfaccia grafica significa **creare oggetti**, **impostarne le proprietà** con i metodi, **metterli nei contenitori** e **reagire ai loro eventi**.

:::run
Premi **▶ Prova nell'editor** sull'esempio degli schermi e aggiungi un tablet da 11" con risoluzione 2388 × 1668.
expect: 265 PPI

```java solution
public class Main {
    static double ppi(int larghezza, int altezza, double pollici) {
        double diagonalePixel = Math.sqrt((double) larghezza * larghezza + (double) altezza * altezza);
        return diagonalePixel / pollici;
    }

    public static void main(String[] args) {
        System.out.printf("Portatile 15,6\" Full HD: %.0f PPI%n", ppi(1920, 1080, 15.6));
        System.out.printf("Monitor 27\" 4K:          %.0f PPI%n", ppi(3840, 2160, 27));
        System.out.printf("Smartphone 6,1\":         %.0f PPI%n", ppi(1179, 2556, 6.1));
        System.out.printf("Tablet 11\":              %.0f PPI%n", ppi(2388, 1668, 11));
    }
}
```
:::

:::lessico
- **Componente grafico** (widget, component): un elemento dell'interfaccia, come un pulsante o una casella di testo, rappresentato da un oggetto.
- **Proprietà** (property): una caratteristica modificabile di un componente, come il testo o il colore, letta e scritta con getter e setter.
- **Contenitore** (container): un componente che ne contiene altri, come una finestra o un pannello.
:::

## Sfida
:::sfida
Un **controllo di usabilità** automatico. Leggi la descrizione di alcuni pulsanti, una riga ciascuno: `testo larghezza altezza` (in pixel), fino a `fine`. Le linee guida dicono che un pulsante toccabile deve essere almeno **44 × 44** pixel e che il testo deve stare tra 2 e 20 caratteri. Per ogni pulsante stampa `OK: testo` oppure `Da rivedere: testo` seguito dai problemi trovati, tra parentesi e separati da virgola: `troppo stretto`, `troppo basso`, `testo troppo corto`, `testo troppo lungo`. Alla fine stampa la percentuale di pulsanti a posto (intera).

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int totale = 0, ok = 0;
        String testo = in.next();
        while (!testo.equals("fine")) {
            int w = in.nextInt(), h = in.nextInt();
            List<String> problemi = new ArrayList<>();
            // controlla le regole
            testo = in.next();
        }
        System.out.println("A posto: " + (totale == 0 ? 0 : ok * 100 / totale) + "%");
    }
}
```

```test
Salva 80 44
X 30 30
Conferma_e_prosegui_ora 200 40
Annulla 120 48
fine
>>>
OK: Salva
Da rivedere: X (troppo stretto, troppo basso, testo troppo corto)
Da rivedere: Conferma_e_prosegui_ora (troppo basso, testo troppo lungo)
OK: Annulla
A posto: 50%
```

```test
fine
>>>
A posto: 0%
```

hint: `if (w < 44) problemi.add("troppo stretto");` e così via; la lunghezza con `testo.length()`.
hint: Stampa con `"Da rivedere: " + testo + " (" + String.join(", ", problemi) + ")"`.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int totale = 0, ok = 0;
        String testo = in.next();
        while (!testo.equals("fine")) {
            int w = in.nextInt(), h = in.nextInt();
            List<String> problemi = new ArrayList<>();
            if (w < 44) problemi.add("troppo stretto");
            if (h < 44) problemi.add("troppo basso");
            if (testo.length() < 2) problemi.add("testo troppo corto");
            if (testo.length() > 20) problemi.add("testo troppo lungo");
            totale++;
            if (problemi.isEmpty()) {
                ok++;
                System.out.println("OK: " + testo);
            } else {
                System.out.println("Da rivedere: " + testo + " (" + String.join(", ", problemi) + ")");
            }
            testo = in.next();
        }
        System.out.println("A posto: " + (totale == 0 ? 0 : ok * 100 / totale) + "%");
    }
}
```
:::

:::recap
- L'interfaccia utente è ciò che sta tra persona e programma: a riga di comando o grafica (GUI).
- Schermo: risoluzione, diagonale, densità (PPI), rapporto d'aspetto; dispositivi di puntamento: mouse, touchpad, touchscreen, penna.
- Principi di progettazione: coerenza, feedback, prevenzione degli errori, messaggi chiari, semplicità, accessibilità.
- Ogni elemento grafico è un oggetto: proprietà (attributi), metodi, eventi, ereditarietà e composizione.
:::
