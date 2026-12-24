---
id: c5-menu
title: I menu
goal: Costruire la barra dei menu con voci, separatori, scorciatoie da tastiera, menu contestuali e barre degli strumenti.
minutes: 20
---

## La barra dei menu
I programmi da scrivania raccolgono i comandi nei **menu**. In Swing la struttura è a tre livelli, uno dentro l'altro:

```text
JMenuBar                    ← la barra, in alto nella finestra
├── JMenu "File"            ← un menu a discesa
│   ├── JMenuItem "Nuovo"   ← una voce: genera un ActionEvent come un pulsante
│   ├── JMenuItem "Apri…"
│   ├── ───────────         ← un separatore
│   └── JMenuItem "Esci"
└── JMenu "Formato"
    ├── JCheckBoxMenuItem "A capo automatico"   ← voce con la spunta
    └── JMenu "Dimensione"                      ← un sottomenu
        ├── JRadioButtonMenuItem "Piccolo"      ← voci a scelta singola (con ButtonGroup)
        └── JRadioButtonMenuItem "Grande"
```

Un `JMenu` messo dentro un altro menu diventa un **sottomenu**. Ogni voce si gestisce con un `ActionListener`, esattamente come un pulsante. Si possono aggiungere:

- un **acceleratore**, cioè una scorciatoia da tastiera: `voce.setAccelerator(KeyStroke.getKeyStroke("control S"))` per Ctrl+S;
- un **mnemonico**, cioè la lettera sottolineata che apre il menu con Alt: `menuFile.setMnemonic(KeyEvent.VK_F)`.

```java run noverify
import javax.swing.*;
import java.awt.*;
import java.awt.event.KeyEvent;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame f = new JFrame("Blocco note");
            JTextArea area = new JTextArea();
            f.add(new JScrollPane(area));

            JMenuBar barra = new JMenuBar();
            JMenu file = new JMenu("File");
            file.setMnemonic(KeyEvent.VK_F);
            JMenuItem nuovo = new JMenuItem("Nuovo");
            nuovo.setAccelerator(KeyStroke.getKeyStroke("control N"));
            nuovo.addActionListener(e -> area.setText(""));
            JMenuItem esci = new JMenuItem("Esci");
            esci.addActionListener(e -> f.dispose());
            file.add(nuovo);
            file.addSeparator();
            file.add(esci);

            JMenu formato = new JMenu("Formato");
            JCheckBoxMenuItem aCapo = new JCheckBoxMenuItem("A capo automatico");
            aCapo.addActionListener(e -> area.setLineWrap(aCapo.isSelected()));
            formato.add(aCapo);
            JMenu dimensione = new JMenu("Dimensione");
            ButtonGroup gruppo = new ButtonGroup();
            for (int pt : new int[] { 12, 16, 22 }) {
                JRadioButtonMenuItem v = new JRadioButtonMenuItem(pt + " pt", pt == 16);
                v.addActionListener(e -> area.setFont(area.getFont().deriveFont((float) pt)));
                gruppo.add(v);
                dimensione.add(v);
            }
            formato.add(dimensione);

            barra.add(file);
            barra.add(formato);
            f.setJMenuBar(barra);          // la barra non si aggiunge con add: ha il suo posto
            f.setSize(420, 300);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

:::run
Premi **▶ Prova nell'editor** e aggiungi al menu File la voce «Conta parole» con l'acceleratore `control W`, che mostra con `JOptionPane` quante parole ci sono nell'area. Esegui per controllare che si compili.
compila: Conta parole

```java solution
import javax.swing.*;
import java.awt.*;
import java.awt.event.KeyEvent;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame f = new JFrame("Blocco note");
            JTextArea area = new JTextArea();
            f.add(new JScrollPane(area));
            JMenuBar barra = new JMenuBar();
            JMenu file = new JMenu("File");
            file.setMnemonic(KeyEvent.VK_F);
            JMenuItem conta = new JMenuItem("Conta parole");
            conta.setAccelerator(KeyStroke.getKeyStroke("control W"));
            conta.addActionListener(e -> {
                String t = area.getText().trim();
                int n = t.isEmpty() ? 0 : t.split("\\s+").length;
                JOptionPane.showMessageDialog(f, n + " parole");
            });
            file.add(conta);
            barra.add(file);
            f.setJMenuBar(barra);
            f.setSize(420, 300);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```
:::

:::lessico
- **Barra dei menu** (menu bar): la striscia in alto nella finestra che contiene i menu a discesa.
- **Voce di menu** (menu item): un comando dentro un menu, che genera un evento come un pulsante.
- **Sottomenu** (submenu): un menu che si apre da una voce di un altro menu.
- **Acceleratore** (accelerator, keyboard shortcut): la combinazione di tasti che esegue una voce di menu senza aprirlo, come Ctrl+S.
- **Mnemonico** (mnemonic): la lettera sottolineata che, con Alt, apre un menu o attiva una voce.
:::

## Menu contestuali e barre degli strumenti
Il **menu contestuale** (*popup menu*) compare con il clic destro su un componente e contiene i comandi che riguardano proprio quel componente (Copia, Incolla…). Si crea un `JPopupMenu` con le sue voci e lo si assegna con `componente.setComponentPopupMenu(popup)`.

La **barra degli strumenti** (`JToolBar`) mette i comandi più usati a portata di un clic, di solito come pulsanti con un'icona, sotto la barra dei menu. Per non scrivere due volte lo stesso comando (voce di menu e pulsante) si usa un'**azione**, un oggetto `Action`, che riunisce testo, icona, scorciatoia e codice da eseguire:

```java run noverify
import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JTextArea area = new JTextArea();
            Action maiuscolo = new AbstractAction("MAIUSCOLO") {
                @Override
                public void actionPerformed(ActionEvent e) {
                    area.setText(area.getText().toUpperCase());
                }
            };
            JPopupMenu popup = new JPopupMenu();
            popup.add(maiuscolo);                         // la stessa Action…
            area.setComponentPopupMenu(popup);
            JToolBar strumenti = new JToolBar();
            strumenti.add(maiuscolo);                     // …in due posti diversi

            JFrame f = new JFrame("Strumenti");
            f.add(strumenti, BorderLayout.NORTH);
            f.add(new JScrollPane(area), BorderLayout.CENTER);
            f.setSize(400, 250);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

> Se disattivi l'`Action` con `setEnabled(false)`, si disattivano insieme la voce di menu e il pulsante: un solo punto di controllo, nessun rischio di dimenticarne uno.

:::run
Premi **▶ Prova nell'editor** e aggiungi una seconda azione, `minuscolo`, che fa il contrario della prima. Mettila sia nel menu contestuale sia nella barra degli strumenti. Esegui per controllare che si compili.
compila: toLowerCase()

```java solution
import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JTextArea area = new JTextArea();

            Action maiuscolo = new AbstractAction("MAIUSCOLO") {
                @Override
                public void actionPerformed(ActionEvent e) {
                    area.setText(area.getText().toUpperCase());
                }
            };
            Action minuscolo = new AbstractAction("minuscolo") {
                @Override
                public void actionPerformed(ActionEvent e) {
                    area.setText(area.getText().toLowerCase());
                }
            };

            JPopupMenu popup = new JPopupMenu();
            popup.add(maiuscolo);
            popup.add(minuscolo);
            area.setComponentPopupMenu(popup);

            JToolBar strumenti = new JToolBar();
            strumenti.add(maiuscolo);
            strumenti.add(minuscolo);

            JFrame f = new JFrame("Strumenti");
            f.add(strumenti, BorderLayout.NORTH);
            f.add(new JScrollPane(area), BorderLayout.CENTER);
            f.setSize(400, 250);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```
:::

:::lessico
- **Menu contestuale** (context menu, popup menu): il menu che compare con il clic destro e riguarda l'elemento cliccato.
- **Barra degli strumenti** (toolbar): una fila di pulsanti con i comandi più usati, di solito sotto i menu.
- **Azione** (Action): l'oggetto che riunisce testo, icona, scorciatoia e codice di un comando, riusabile in menu e pulsanti.
:::

## Sfida
:::sfida
Il **modello** di un editor di testi, comandato dalle voci di menu. Ogni riga dell'input è una voce scelta dall'utente:

- `scrivi testo…` aggiunge il testo in fondo al documento (con uno spazio davanti se il documento non è vuoto);
- `maiuscolo` trasforma tutto in maiuscolo;
- `copia` copia l'ultima parola negli appunti; `incolla` la aggiunge in fondo (come `scrivi`); se gli appunti sono vuoti stampa `Appunti vuoti`;
- `annulla` riporta il documento com'era prima dell'ultima modifica (usa una pila di versioni); se non c'è niente da annullare stampa `Niente da annullare`;
- `mostra` stampa `[documento]`.

`copia` non modifica il documento, quindi non si annulla. Leggi fino a `esci`.

```java starter
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String doc = "";
        String appunti = "";
        Deque<String> storia = new ArrayDeque<>();
        String riga = in.nextLine();
        while (!riga.equals("esci")) {
            // esegui la voce di menu
            riga = in.nextLine();
        }
    }
}
```

```test
scrivi ciao a tutti
mostra
copia
maiuscolo
incolla
mostra
annulla
mostra
annulla
annulla
annulla
mostra
esci
>>>
[ciao a tutti]
[CIAO A TUTTI tutti]
[CIAO A TUTTI]
Niente da annullare
[]
```

```test
incolla
annulla
esci
>>>
Appunti vuoti
Niente da annullare
```

hint: Prima di ogni modifica fai `storia.push(doc)`; `annulla` fa `doc = storia.pop()` se la pila non è vuota.
hint: L'ultima parola: `String[] w = doc.trim().split("\\s+"); appunti = w[w.length - 1];` (se il documento non è vuoto).

```java solution
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Scanner;

public class Main {
    static String aggiungi(String doc, String testo) {
        return doc.isEmpty() ? testo : doc + " " + testo;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String doc = "";
        String appunti = "";
        Deque<String> storia = new ArrayDeque<>();
        String riga = in.nextLine();
        while (!riga.equals("esci")) {
            String[] p = riga.split(" ", 2);
            switch (p[0]) {
                case "scrivi" -> {
                    storia.push(doc);
                    doc = aggiungi(doc, p.length > 1 ? p[1] : "");
                }
                case "maiuscolo" -> {
                    storia.push(doc);
                    doc = doc.toUpperCase();
                }
                case "copia" -> {
                    if (!doc.isBlank()) {
                        String[] w = doc.trim().split("\\s+");
                        appunti = w[w.length - 1];
                    }
                }
                case "incolla" -> {
                    if (appunti.isEmpty()) {
                        System.out.println("Appunti vuoti");
                    } else {
                        storia.push(doc);
                        doc = aggiungi(doc, appunti);
                    }
                }
                case "annulla" -> {
                    if (storia.isEmpty()) System.out.println("Niente da annullare");
                    else doc = storia.pop();
                }
                case "mostra" -> System.out.println("[" + doc + "]");
                default -> System.out.println("Voce sconosciuta: " + p[0]);
            }
            riga = in.nextLine();
        }
    }
}
```
:::

:::recap
- Struttura: JMenuBar → JMenu → JMenuItem (anche JCheckBoxMenuItem, JRadioButtonMenuItem, sottomenu, separatori).
- La barra si collega con setJMenuBar; le voci si gestiscono con ActionListener.
- Acceleratori (Ctrl+…) con setAccelerator, mnemonici (Alt+lettera) con setMnemonic.
- JPopupMenu per il clic destro, JToolBar per i pulsanti rapidi; un'Action evita di duplicare i comandi.
:::
