---
id: c5-dnd
title: Drag and drop
goal: Capire come funziona il trascinamento tra componenti e realizzarlo in Swing con TransferHandler.
minutes: 20
---

## Trascinare e rilasciare
Con il **drag and drop** l'utente prende un elemento con il mouse (o con il dito), lo trascina e lo rilascia in un altro punto: un file nel cestino, un film nella lista dei preferiti, una carta in un solitario. Ci sono sempre tre protagonisti. La **sorgente del trascinamento** è il componente da cui parte (la lista dei film disponibili); la **destinazione del rilascio** è quello che riceve (la lista dei film scelti); in mezzo viaggiano i dati, per esempio il titolo del film come testo.

I dati possono presentarsi in più forme: testo semplice, elenco di file, immagine. Ognuna è un **formato dei dati** (in Java *flavor*), e la destinazione accetta il rilascio solo se sa usarne almeno uno. È lo stesso meccanismo del copia e incolla, che passa dagli **appunti** (*clipboard*) del sistema: cambia solo il gesto.

```java run
import java.awt.datatransfer.DataFlavor;
import java.awt.datatransfer.StringSelection;
import java.awt.datatransfer.Transferable;

public class Main {
    public static void main(String[] args) throws Exception {
        Transferable dati = new StringSelection("Inside Out");             // quello che parte dalla sorgente
        System.out.println("testo? " + dati.isDataFlavorSupported(DataFlavor.stringFlavor));
        System.out.println("elenco di file? " + dati.isDataFlavorSupported(DataFlavor.javaFileListFlavor));
        String titolo = (String) dati.getTransferData(DataFlavor.stringFlavor);  // quello che riceve la destinazione
        System.out.println("ricevuto: " + titolo);
    }
}
```

```output
testo? true
elenco di file? false
ricevuto: Inside Out
```

:::quiz
? Trascini un'immagine su un campo che accetta solo testo. Che cosa succede?
- Il campo mostra l'immagine
+ Il rilascio viene rifiutato, perché il formato offerto non è tra quelli accettati
- Il programma si ferma con un'eccezione
> La destinazione controlla i formati (flavor) prima di accettare; il cursore mostra il divieto.
:::

:::lessico
- **Drag and drop** (drag and drop): il gesto di trascinare un elemento e rilasciarlo su un altro componente per spostarlo o copiarlo.
- **Sorgente del trascinamento** (drag source): il componente da cui parte il trascinamento.
- **Destinazione del rilascio** (drop target): il componente che riceve l'elemento rilasciato.
- **Formato dei dati** (data flavor): il tipo con cui i dati trasferiti si presentano, come testo o elenco di file.
- **Appunti** (clipboard): l'area dove il sistema conserva i dati copiati, usata dal copia e incolla.
:::

## Drag and drop in Swing
Per molti componenti basta una riga: `campo.setDragEnabled(true)` attiva il trascinamento del testo tra caselle e aree di testo, che sanno già ricevere testo. Per regole personalizzate si scrive un **`TransferHandler`**, la classe che decide che cosa esportare e come importare:

- all'inizio `getSourceActions` dice l'**azione di trasferimento** permessa, copia (`COPY`) o spostamento (`MOVE`), e `createTransferable` prepara i dati che partono;
- mentre il mouse passa sopra la destinazione, `canImport` accetta o rifiuta;
- al rilascio `importData` inserisce i dati, nel **punto di rilascio** scelto dall'utente;
- alla fine `exportDone`, se l'azione era uno spostamento, toglie l'elemento dalla sorgente.

```java run noverify
import javax.swing.*;
import java.awt.*;
import java.awt.datatransfer.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            DefaultListModel<String> disponibili = new DefaultListModel<>();
            for (String t : new String[] { "Inside Out", "Wall-E", "Up", "Coco" }) disponibili.addElement(t);
            DefaultListModel<String> scelti = new DefaultListModel<>();
            JList<String> da = new JList<>(disponibili);
            JList<String> a = new JList<>(scelti);

            da.setDragEnabled(true);                       // la sorgente esporta il testo della voce
            a.setDropMode(DropMode.INSERT);                // si può rilasciare tra due voci
            a.setTransferHandler(new TransferHandler() {
                @Override
                public boolean canImport(TransferSupport s) {
                    return s.isDataFlavorSupported(DataFlavor.stringFlavor) && scelti.getSize() < 3;
                }
                @Override
                public boolean importData(TransferSupport s) {
                    if (!canImport(s)) return false;
                    try {
                        String titolo = (String) s.getTransferable().getTransferData(DataFlavor.stringFlavor);
                        if (scelti.contains(titolo)) return false;          // niente doppioni
                        int pos = ((JList.DropLocation) s.getDropLocation()).getIndex();
                        scelti.add(pos, titolo);
                        return true;
                    } catch (Exception e) {
                        return false;
                    }
                }
            });

            JFrame f = new JFrame("Scegli fino a 3 film");
            f.setLayout(new GridLayout(1, 2, 8, 8));
            f.add(new JScrollPane(da));
            f.add(new JScrollPane(a));
            f.setSize(420, 220);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

> Il drag and drop deve sempre avere un'alternativa: chi usa la tastiera o un lettore di schermo non può trascinare. Di solito si aggiungono due pulsanti «→» e «←» che fanno la stessa cosa.

:::run
Premi **▶ Prova nell'editor** e aggiungi l'alternativa al trascinamento: tra le due liste metti un pulsante `→` che copia nei scelti il film selezionato (`da.getSelectedValue()`), se non c'è già e se c'è ancora posto. La finestra diventa `new GridLayout(1, 3, 8, 8)`. Esegui per controllare che si compili.
compila: da.getSelectedValue()

```java solution
import javax.swing.*;
import java.awt.*;
import java.awt.datatransfer.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            DefaultListModel<String> disponibili = new DefaultListModel<>();
            for (String t : new String[] { "Inside Out", "Wall-E", "Up", "Coco" }) disponibili.addElement(t);
            DefaultListModel<String> scelti = new DefaultListModel<>();

            JList<String> da = new JList<>(disponibili);
            JList<String> a = new JList<>(scelti);
            da.setDragEnabled(true);
            a.setDropMode(DropMode.INSERT);
            a.setTransferHandler(new TransferHandler() {
                @Override
                public boolean canImport(TransferSupport s) {
                    return s.isDataFlavorSupported(DataFlavor.stringFlavor) && scelti.getSize() < 3;
                }

                @Override
                public boolean importData(TransferSupport s) {
                    if (!canImport(s)) return false;
                    try {
                        String titolo = (String) s.getTransferable().getTransferData(DataFlavor.stringFlavor);
                        if (scelti.contains(titolo)) return false;
                        int pos = ((JList.DropLocation) s.getDropLocation()).getIndex();
                        scelti.add(pos, titolo);
                        return true;
                    } catch (Exception e) {
                        return false;
                    }
                }
            });

            JButton aggiungi = new JButton("→");
            aggiungi.addActionListener(e -> {
                String titolo = da.getSelectedValue();              // null se non è selezionato niente
                if (titolo != null && !scelti.contains(titolo) && scelti.getSize() < 3) scelti.addElement(titolo);
            });

            JFrame f = new JFrame("Scegli fino a 3 film");
            f.setLayout(new GridLayout(1, 3, 8, 8));
            f.add(new JScrollPane(da));
            f.add(aggiungi);
            f.add(new JScrollPane(a));
            f.setSize(520, 220);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```
:::

:::lessico
- **TransferHandler** (TransferHandler): la classe Swing che decide quali dati esportare dalla sorgente e come importarli nella destinazione.
- **Azione di trasferimento** (transfer action): il tipo di operazione, copia (`COPY`) o spostamento (`MOVE`).
- **Punto di rilascio** (drop location): la posizione esatta in cui l'utente rilascia l'elemento, per esempio l'indice in una lista.
:::

## Sfida
:::sfida
Simula la logica del trascinamento di film tra due liste. All'inizio i film disponibili sono `Inside Out`, `Wall-E`, `Up`, `Coco` (in quest'ordine) e la lista dei scelti è vuota. Ogni comando è `trascina titolo posizione`: sposta (azione MOVE) il film dalla lista dei disponibili alla posizione indicata nei scelti. Il rilascio è **rifiutato** se il film non è tra i disponibili, se i scelti sono già 3, oppure se la posizione non è valida (deve stare tra 0 e il numero dei scelti). Il comando `mostra` stampa le due liste. Stampa `ok` o `rifiutato: motivo` per ogni trascinamento. Leggi fino a `fine`; i titoli possono contenere spazi (la posizione è sempre l'ultima parola).

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> disponibili = new ArrayList<>(List.of("Inside Out", "Wall-E", "Up", "Coco"));
        List<String> scelti = new ArrayList<>();
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            // esegui il comando
            riga = in.nextLine();
        }
    }
}
```

```test
trascina Up 0
trascina Inside Out 0
trascina Up 1
trascina Coco 5
trascina Coco 1
mostra
trascina Wall-E 3
mostra
fine
>>>
ok
ok
rifiutato: non disponibile
rifiutato: posizione non valida
ok
disponibili: [Wall-E]
scelti: [Inside Out, Coco, Up]
rifiutato: già 3 film
disponibili: [Wall-E]
scelti: [Inside Out, Coco, Up]
```

```test
trascina Ratatouille 0
fine
>>>
rifiutato: non disponibile
```

hint: Per separare titolo e posizione: `int k = riga.lastIndexOf(' ');` poi `titolo = riga.substring(9, k)` (dopo `trascina `) e `pos = Integer.parseInt(riga.substring(k + 1))`.
hint: Controlla nell'ordine: disponibile? meno di 3? posizione tra 0 e `scelti.size()`? Poi `disponibili.remove(titolo); scelti.add(pos, titolo);`.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> disponibili = new ArrayList<>(List.of("Inside Out", "Wall-E", "Up", "Coco"));
        List<String> scelti = new ArrayList<>();
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            if (riga.equals("mostra")) {
                System.out.println("disponibili: " + disponibili);
                System.out.println("scelti: " + scelti);
            } else if (riga.startsWith("trascina ")) {
                int k = riga.lastIndexOf(' ');
                String titolo = riga.substring(9, k);
                int pos = Integer.parseInt(riga.substring(k + 1));
                if (!disponibili.contains(titolo)) {
                    System.out.println("rifiutato: non disponibile");
                } else if (scelti.size() >= 3) {
                    System.out.println("rifiutato: già 3 film");
                } else if (pos < 0 || pos > scelti.size()) {
                    System.out.println("rifiutato: posizione non valida");
                } else {
                    disponibili.remove(titolo);
                    scelti.add(pos, titolo);
                    System.out.println("ok");
                }
            }
            riga = in.nextLine();
        }
    }
}
```
:::

:::recap
- Drag and drop: sorgente, destinazione e dati trasferiti, offerti in uno o più formati (flavor).
- È lo stesso meccanismo degli appunti (copia e incolla), con un gesto diverso.
- setDragEnabled(true) basta per il testo; per regole proprie si scrive un TransferHandler (canImport, importData, exportDone).
- Azioni COPY o MOVE; la destinazione può rifiutare il rilascio.
- Serve sempre un'alternativa da tastiera.
:::
