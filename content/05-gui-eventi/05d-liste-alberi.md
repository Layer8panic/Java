---
id: c5-liste
title: Liste, alberi e tabelle: JList, JTree e JTable
goal: Mostrare elenchi, gerarchie e tabelle di dati usando i modelli di Swing e reagire alle selezioni.
minutes: 25
---

## JList e il suo modello
Una `JList` mostra un elenco di voci tra cui l'utente sceglie. Come la casella di testo con il suo documento, anche la lista separa la **vista** (il componente) dal **modello** (i dati): è la **separazione modello-vista**. Si lavora sul **modello di lista**, `DefaultListModel`, e la lista si aggiorna da sola.

| Operazione | Codice |
|---|---|
| creare modello e lista | `DefaultListModel<String> m = new DefaultListModel<>(); JList<String> l = new JList<>(m);` |
| aggiungere, togliere | `m.addElement(x)`, `m.remove(i)`, `m.clear()` |
| modo di selezione | `l.setSelectionMode(ListSelectionModel.MULTIPLE_INTERVAL_SELECTION)` (o `SINGLE_SELECTION`) |
| voci scelte | `l.getSelectedValue()`, `l.getSelectedValuesList()`, `l.getSelectedIndices()` |
| reagire alla scelta | `l.addListSelectionListener(e -> { if (!e.getValueIsAdjusting()) … })` |

Il modello si può provare anche senza finestra:

```java run
import javax.swing.DefaultListModel;

public class Main {
    public static void main(String[] args) {
        DefaultListModel<String> servizi = new DefaultListModel<>();
        servizi.addElement("Lavaggio esterno");
        servizi.addElement("Aspirazione interni");
        servizi.addElement("Cera");
        servizi.add(1, "Lavaggio cerchi");                 // inserisce in posizione 1
        double[] prezzi = { 8, 4, 6, 5 };                    // nello stesso ordine del modello

        int[] scelti = { 0, 2, 3 };                          // come restituirebbe getSelectedIndices()
        double totale = 0;
        for (int i : scelti) {
            System.out.println("- " + servizi.get(i));
            totale += prezzi[i];
        }
        System.out.println("Totale: " + totale + " euro (" + scelti.length + " servizi su " + servizi.getSize() + ")");
    }
}
```

```output
- Lavaggio esterno
- Aspirazione interni
- Cera
Totale: 19.0 euro (3 servizi su 4)
```

:::run
Premi **▶ Prova nell'editor** e aggiungi in fondo al modello il servizio `Profumo`, che costa 3 euro. Poi mettilo tra gli scelti: servono una voce, un prezzo e un indice.
expect: Totale: 22.0 euro (4 servizi su 5)

```java solution
import javax.swing.DefaultListModel;

public class Main {
    public static void main(String[] args) {
        DefaultListModel<String> servizi = new DefaultListModel<>();
        servizi.addElement("Lavaggio esterno");
        servizi.addElement("Aspirazione interni");
        servizi.addElement("Cera");
        servizi.add(1, "Lavaggio cerchi");
        servizi.addElement("Profumo");
        double[] prezzi = { 8, 4, 6, 5, 3 };

        int[] scelti = { 0, 2, 3, 4 };
        double totale = 0;
        for (int i : scelti) {
            System.out.println("- " + servizi.get(i));
            totale += prezzi[i];
        }
        System.out.println("Totale: " + totale + " euro (" + scelti.length + " servizi su " + servizi.getSize() + ")");
    }
}
```
:::

## La lista in una finestra
Nella finestra vera la lista va dentro uno `JScrollPane` e il totale si ricalcola nel `ListSelectionListener`:

```java run noverify
import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            String[] voci = { "Lavaggio esterno", "Lavaggio cerchi", "Aspirazione interni", "Cera" };
            double[] prezzi = { 8, 4, 6, 5 };
            JList<String> lista = new JList<>(voci);
            lista.setSelectionMode(ListSelectionModel.MULTIPLE_INTERVAL_SELECTION);
            JLabel totale = new JLabel("Totale: 0.0 euro");
            lista.addListSelectionListener(e -> {
                if (e.getValueIsAdjusting()) return;          // aspetta che la selezione sia finita
                double t = 0;
                for (int i : lista.getSelectedIndices()) t += prezzi[i];
                totale.setText("Totale: " + t + " euro");
            });
            JFrame f = new JFrame("Autolavaggio");
            f.add(new JScrollPane(lista), BorderLayout.CENTER);
            f.add(totale, BorderLayout.SOUTH);
            f.setSize(280, 200);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

:::quiz
?* Perché il listener comincia con `if (e.getValueIsAdjusting()) return;`?
- Perché la lista potrebbe essere vuota
+ Perché mentre l'utente trascina arrivano tanti eventi, e interessa solo l'ultimo
- Perché senza quella riga il programma non si compila
> Finché la selezione sta ancora cambiando il metodo restituisce `true`: il totale si calcola una volta sola, alla fine.
:::

:::lessico
- **Modello di lista** (list model): l'oggetto che contiene le voci di una `JList`; modificarlo aggiorna la lista.
- **Modo di selezione** (selection mode): la regola che dice se si può scegliere una voce sola o più voci.
- **Separazione modello-vista** (model-view separation): l'idea, usata da tutti i componenti Swing, di tenere i dati in un oggetto diverso da quello che li mostra.
:::

## JTree: le gerarchie
Un `JTree` mostra dati **gerarchici**, come le cartelle del disco o un promemoria diviso in categorie. È fatto di **nodi**: in cima c'è la **radice**, ogni nodo può avere dei **figli**, i nodi senza figli sono le **foglie**. La distanza di un nodo dalla radice è il suo **livello** (la radice ha livello 0). Si costruisce con oggetti `DefaultMutableTreeNode` (in `javax.swing.tree`), che si possono usare anche senza finestra:

```java run
import javax.swing.tree.DefaultMutableTreeNode;
import java.util.Enumeration;

public class Main {
    public static void main(String[] args) {
        DefaultMutableTreeNode radice = new DefaultMutableTreeNode("Promemoria");
        DefaultMutableTreeNode scuola = new DefaultMutableTreeNode("Scuola");
        DefaultMutableTreeNode casa = new DefaultMutableTreeNode("Casa");
        radice.add(scuola);
        radice.add(casa);
        scuola.add(new DefaultMutableTreeNode("Verifica di Java"));
        scuola.add(new DefaultMutableTreeNode("Ricerca di storia"));
        casa.add(new DefaultMutableTreeNode("Spesa"));

        Enumeration<?> e = radice.preorderEnumeration();       // visita in pre-ordine
        while (e.hasMoreElements()) {
            DefaultMutableTreeNode n = (DefaultMutableTreeNode) e.nextElement();
            System.out.println("  ".repeat(n.getLevel()) + n + (n.isLeaf() ? "" : " (" + n.getChildCount() + ")"));
        }
        System.out.println("Foglie: " + radice.getLeafCount() + ", profondità: " + radice.getDepth());
    }
}
```

```output
Promemoria (2)
  Scuola (2)
    Verifica di Java
    Ricerca di storia
  Casa (1)
    Spesa
Foglie: 3, profondità: 2
```

Nella finestra: `JTree albero = new JTree(radice);` dentro uno `JScrollPane`; la scelta si ascolta con `albero.addTreeSelectionListener(e -> …)` e il nodo scelto si legge con `albero.getLastSelectedPathComponent()`.

:::run
Premi **▶ Prova nell'editor** e aggiungi sotto «Casa» la voce «Pagare la bolletta».
expect: Foglie: 4, profondità: 2

```java solution
import javax.swing.tree.DefaultMutableTreeNode;
import java.util.Enumeration;

public class Main {
    public static void main(String[] args) {
        DefaultMutableTreeNode radice = new DefaultMutableTreeNode("Promemoria");
        DefaultMutableTreeNode scuola = new DefaultMutableTreeNode("Scuola");
        DefaultMutableTreeNode casa = new DefaultMutableTreeNode("Casa");
        radice.add(scuola);
        radice.add(casa);
        scuola.add(new DefaultMutableTreeNode("Verifica di Java"));
        scuola.add(new DefaultMutableTreeNode("Ricerca di storia"));
        casa.add(new DefaultMutableTreeNode("Spesa"));
        casa.add(new DefaultMutableTreeNode("Pagare la bolletta"));
        Enumeration<?> e = radice.preorderEnumeration();
        while (e.hasMoreElements()) {
            DefaultMutableTreeNode n = (DefaultMutableTreeNode) e.nextElement();
            System.out.println("  ".repeat(n.getLevel()) + n);
        }
        System.out.println("Foglie: " + radice.getLeafCount() + ", profondità: " + radice.getDepth());
    }
}
```
:::

:::lessico
- **Nodo** (node): ciascun elemento di un albero, che contiene un dato e può avere figli.
- **Radice** (root): il nodo in cima all'albero, l'unico senza padre.
- **Foglia** (leaf): un nodo senza figli.
- **Livello** (level, depth): la distanza di un nodo dalla radice, che ha livello 0.
:::

## JTable: dati in tabella
Per mostrare dati a righe e colonne (un registro, un elenco di prodotti) si usa `JTable`, con il suo **modello di tabella** `DefaultTableModel`. Ogni incrocio tra riga e colonna è una **cella**:

```java run
import javax.swing.table.DefaultTableModel;

public class Main {
    public static void main(String[] args) {
        DefaultTableModel tab = new DefaultTableModel(new Object[] { "Studente", "Classe", "Media" }, 0);
        tab.addRow(new Object[] { "Anna", "4A", 8.2 });
        tab.addRow(new Object[] { "Marco", "4B", 6.5 });
        tab.addRow(new Object[] { "Sara", "4A", 7.0 });
        tab.setValueAt(6.8, 1, 2);                      // riga 1, colonna 2: la media di Marco
        tab.removeRow(2);
        System.out.println(tab.getRowCount() + " righe, " + tab.getColumnCount() + " colonne");
        for (int r = 0; r < tab.getRowCount(); r++) {
            System.out.println(tab.getValueAt(r, 0) + " | " + tab.getValueAt(r, 1) + " | " + tab.getValueAt(r, 2));
        }
        System.out.println("Intestazione: " + tab.getColumnName(2));
    }
}
```

```output
2 righe, 3 colonne
Anna | 4A | 8.2
Marco | 4B | 6.8
Intestazione: Media
```

Nella finestra: `JTable t = new JTable(tab); t.setAutoCreateRowSorter(true);` (clic sulle intestazioni per l'**ordinamento delle righe**) e `f.add(new JScrollPane(t));`. La tabella mostra le intestazioni solo dentro uno `JScrollPane`.

:::run
Premi **▶ Prova nell'editor** e, dopo la riga tolta, aggiungi `Luca` della `4A` con 9.0. In fondo calcola la media della classe e stampa `Media: 8.0`. Le celle sono di tipo `Object`: per sommarle serve il cast `(double) tab.getValueAt(r, 2)`.
expect: Media: 8.0

```java solution
import javax.swing.table.DefaultTableModel;

public class Main {
    public static void main(String[] args) {
        DefaultTableModel tab = new DefaultTableModel(new Object[] { "Studente", "Classe", "Media" }, 0);
        tab.addRow(new Object[] { "Anna", "4A", 8.2 });
        tab.addRow(new Object[] { "Marco", "4B", 6.5 });
        tab.addRow(new Object[] { "Sara", "4A", 7.0 });
        tab.setValueAt(6.8, 1, 2);
        tab.removeRow(2);
        tab.addRow(new Object[] { "Luca", "4A", 9.0 });

        double somma = 0;
        for (int r = 0; r < tab.getRowCount(); r++) {
            System.out.println(tab.getValueAt(r, 0) + " | " + tab.getValueAt(r, 1) + " | " + tab.getValueAt(r, 2));
            somma += (double) tab.getValueAt(r, 2);
        }
        System.out.println("Media: " + somma / tab.getRowCount());
    }
}
```
:::

:::lessico
- **Modello di tabella** (table model): l'oggetto che contiene righe, colonne e intestazioni mostrate da una `JTable`.
- **Cella** (cell): l'incrocio tra una riga e una colonna di una tabella.
- **Ordinamento delle righe** (row sorter): la funzione che riordina la tabella cliccando sull'intestazione di una colonna.
:::

## Sfida
:::sfida
Costruisci l'albero di un promemoria a partire da percorsi come `Scuola/Java/Verifica` (uno per riga, fino a `fine`). I nodi intermedi vanno creati una sola volta: se esiste già un figlio con quel nome, si scende in quello. Usa `DefaultMutableTreeNode` con radice `Promemoria`, poi stampa l'albero in pre-ordine con due spazi per livello e, alla fine, il numero di foglie.

```java starter
import javax.swing.tree.DefaultMutableTreeNode;
import java.util.Enumeration;
import java.util.Scanner;

public class Main {
    // restituisce il figlio con quel nome, creandolo se non c'è
    static DefaultMutableTreeNode figlio(DefaultMutableTreeNode padre, String nome) {
        return padre;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        DefaultMutableTreeNode radice = new DefaultMutableTreeNode("Promemoria");
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            // scendi lungo il percorso creando i nodi mancanti
            riga = in.nextLine();
        }
        // stampa l'albero e il numero di foglie
    }
}
```

```test
Scuola/Java/Verifica
Scuola/Java/Progetto
Casa/Spesa
Scuola/Storia
fine
>>>
Promemoria
  Scuola
    Java
      Verifica
      Progetto
    Storia
  Casa
    Spesa
Foglie: 4
```

```test
fine
>>>
Promemoria
Foglie: 1
```

hint: In `figlio`: scorri `for (int i = 0; i < padre.getChildCount(); i++)`, prendi `(DefaultMutableTreeNode) padre.getChildAt(i)` e confronta `getUserObject().equals(nome)`; se non lo trovi, crea il nodo, `padre.add(…)` e restituiscilo.
hint: Per ogni riga: `DefaultMutableTreeNode n = radice; for (String parte : riga.split("/")) n = figlio(n, parte);`. Una radice senza figli è anche una foglia.

```java solution
import javax.swing.tree.DefaultMutableTreeNode;
import java.util.Enumeration;
import java.util.Scanner;

public class Main {
    static DefaultMutableTreeNode figlio(DefaultMutableTreeNode padre, String nome) {
        for (int i = 0; i < padre.getChildCount(); i++) {
            DefaultMutableTreeNode c = (DefaultMutableTreeNode) padre.getChildAt(i);
            if (c.getUserObject().equals(nome)) return c;
        }
        DefaultMutableTreeNode nuovo = new DefaultMutableTreeNode(nome);
        padre.add(nuovo);
        return nuovo;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        DefaultMutableTreeNode radice = new DefaultMutableTreeNode("Promemoria");
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            DefaultMutableTreeNode n = radice;
            for (String parte : riga.split("/")) {
                n = figlio(n, parte.trim());
            }
            riga = in.nextLine();
        }
        Enumeration<?> e = radice.preorderEnumeration();
        while (e.hasMoreElements()) {
            DefaultMutableTreeNode n = (DefaultMutableTreeNode) e.nextElement();
            System.out.println("  ".repeat(n.getLevel()) + n);
        }
        System.out.println("Foglie: " + radice.getLeafCount());
    }
}
```
:::

:::recap
- JList mostra un elenco: si lavora sul DefaultListModel; la selezione si legge con getSelectedValuesList / getSelectedIndices e si ascolta con ListSelectionListener.
- JTree mostra gerarchie di DefaultMutableTreeNode: radice, nodi, figli, foglie, livelli.
- JTable mostra righe e colonne di un DefaultTableModel (addRow, getValueAt, setValueAt), dentro uno JScrollPane.
- In tutti e tre i casi i dati stanno nel modello, separati dalla vista.
:::
