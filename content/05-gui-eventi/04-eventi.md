---
id: c5-04
title: Il modello a eventi
goal: Capire sorgente, evento e ascoltatore e gestire i clic con ActionListener, classi interne, anonime e lambda.
minutes: 25
---

## Programmazione guidata dagli eventi
Un programma da console decide lui l'ordine delle operazioni. Una GUI invece **aspetta**: è l'utente che sceglie quando cliccare, scrivere, chiudere. Ogni azione genera un **evento**, e il programma reagisce. È la **programmazione guidata dagli eventi** (*event-driven*).

Java usa il **modello a delega**:

- la **sorgente dell'evento** è il componente dove succede qualcosa (un `JButton`);
- l'**evento** è un oggetto che descrive che cosa è successo (`ActionEvent`, con la sorgente e un comando);
- l'**ascoltatore** (*listener*) è un oggetto che implementa un'interfaccia (`ActionListener`) e si **registra** sulla sorgente con `addActionListener`. Quando l'evento accade, la sorgente chiama il suo metodo `actionPerformed`.

```text
   utente clicca         la sorgente crea           e lo consegna a ogni
   sul pulsante   ──▶    un ActionEvent      ──▶    listener registrato
                                                    actionPerformed(e)
```

:::quiz
? Quale metodo devi scrivere per gestire il clic su un JButton?
- mouseClicked(MouseEvent e)
+ actionPerformed(ActionEvent e)
- onClick()
> ActionListener ha un solo metodo, actionPerformed. Per questo si può scrivere anche come lambda.
:::

## Il meccanismo, senza finestre
Questo programma ricostruisce il modello a delega con un pulsante «finto», usando le vere classi `ActionEvent` e `ActionListener` di Java. Funziona anche online:

```java run
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.ArrayList;
import java.util.List;

class Pulsante {                                       // la sorgente
    private final String etichetta;
    private final List<ActionListener> ascoltatori = new ArrayList<>();

    Pulsante(String etichetta) { this.etichetta = etichetta; }

    void addActionListener(ActionListener l) { ascoltatori.add(l); }

    void clic() {                                      // in Swing lo fa il sistema quando premi il mouse
        ActionEvent e = new ActionEvent(this, ActionEvent.ACTION_PERFORMED, etichetta);
        for (ActionListener l : ascoltatori) l.actionPerformed(e);
    }
}

class Contatore implements ActionListener {           // un ascoltatore come classe separata
    private int clic = 0;
    @Override
    public void actionPerformed(ActionEvent e) {
        clic++;
        System.out.println("Premuto " + e.getActionCommand() + ", totale " + clic);
    }
}

public class Main {
    public static void main(String[] args) {
        Pulsante piu = new Pulsante("+1");
        Pulsante reset = new Pulsante("Reset");
        piu.addActionListener(new Contatore());
        reset.addActionListener(e -> System.out.println("Hai premuto " + e.getActionCommand()));  // lambda
        piu.clic();
        piu.clic();
        reset.clic();
    }
}
```

```output
Premuto +1, totale 1
Premuto +1, totale 2
Hai premuto Reset
```

:::run
Premi **▶ Prova nell'editor** e aggiungi un terzo pulsante `-1` con un listener (lambda) che stampa `Meno uno`; chiama `clic()` su di lui.
expect: Meno uno

```java solution
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.ArrayList;
import java.util.List;

class Pulsante {
    private final String etichetta;
    private final List<ActionListener> ascoltatori = new ArrayList<>();

    Pulsante(String etichetta) { this.etichetta = etichetta; }

    void addActionListener(ActionListener l) { ascoltatori.add(l); }

    void clic() {
        ActionEvent e = new ActionEvent(this, ActionEvent.ACTION_PERFORMED, etichetta);
        for (ActionListener l : ascoltatori) l.actionPerformed(e);
    }
}

public class Main {
    public static void main(String[] args) {
        Pulsante meno = new Pulsante("-1");
        meno.addActionListener(e -> System.out.println("Meno uno"));
        meno.clic();
    }
}
```
:::

## Tre modi di scrivere un listener
Il listener si può scrivere in una classe a parte, in una **classe anonima** (una classe senza nome scritta direttamente dove serve, con `new ActionListener() { … }`) oppure, più brevemente, con una lambda.
Con Swing vero, la stessa idea:

```java run noverify
import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

class Finestra extends JFrame {
    private int conta = 0;
    private final JLabel etichetta = new JLabel("Clic: 0");
    private final JButton piu = new JButton("+1");
    private final JButton meno = new JButton("-1");
    private final JButton azzera = new JButton("Azzera");

    // 1) classe interna: vede gli attributi della finestra
    private class AscoltaPiu implements ActionListener {
        public void actionPerformed(ActionEvent e) {
            conta++;
            aggiorna();
        }
    }

    Finestra() {
        super("Contatore");
        piu.addActionListener(new AscoltaPiu());

        // 2) classe anonima: definita e creata in un colpo solo
        meno.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                conta--;
                aggiorna();
            }
        });

        // 3) lambda (Java 8+): la forma più breve
        azzera.addActionListener(e -> { conta = 0; aggiorna(); });

        setLayout(new FlowLayout());
        add(meno); add(etichetta); add(piu); add(azzera);
        pack();
        setDefaultCloseOperation(EXIT_ON_CLOSE);
    }

    private void aggiorna() {
        etichetta.setText("Clic: " + conta);
        meno.setEnabled(conta > 0);              // niente numeri negativi
    }
}

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new Finestra().setVisible(true));
    }
}
```

> Un solo listener può ascoltare più pulsanti: dentro `actionPerformed` si distingue con `e.getSource() == piu` oppure con `e.getActionCommand()` (il testo del pulsante).

:::run
Premi **▶ Prova nell'editor** e riscrivi il listener del pulsante `meno`: al posto della classe anonima usa una lambda, come fa già `azzera`. Esegui per controllare che si compili.
compila: meno.addActionListener(e ->

```java solution
import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

class Finestra extends JFrame {
    private int conta = 0;
    private final JLabel etichetta = new JLabel("Clic: 0");
    private final JButton piu = new JButton("+1");
    private final JButton meno = new JButton("-1");
    private final JButton azzera = new JButton("Azzera");

    private class AscoltaPiu implements ActionListener {
        public void actionPerformed(ActionEvent e) {
            conta++;
            aggiorna();
        }
    }

    Finestra() {
        super("Contatore");
        piu.addActionListener(new AscoltaPiu());
        meno.addActionListener(e -> { conta--; aggiorna(); });
        azzera.addActionListener(e -> { conta = 0; aggiorna(); });

        setLayout(new FlowLayout());
        add(meno); add(etichetta); add(piu); add(azzera);
        pack();
        setDefaultCloseOperation(EXIT_ON_CLOSE);
    }

    private void aggiorna() {
        etichetta.setText("Clic: " + conta);
        meno.setEnabled(conta > 0);
    }
}

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new Finestra().setVisible(true));
    }
}
```
:::

:::lessico
- **Programmazione guidata dagli eventi** (event-driven programming): il modello in cui il programma reagisce alle azioni dell'utente invece di seguire una sequenza fissa.
- **Evento** (event): l'oggetto che descrive qualcosa che è successo, come un clic.
- **Sorgente dell'evento** (event source): il componente su cui l'evento si è verificato.
- **Ascoltatore** (listener): l'oggetto registrato su un componente che riceve gli eventi e li gestisce.
- **Classe anonima** (anonymous class): una classe senza nome scritta e istanziata in un solo punto, spesso usata per i listener.
:::

## Sfida
:::sfida
Una calcolatrice a pulsanti, senza finestra: ogni riga dell'input è il pulsante premuto (`0`–`9`, `+`, `-`, `*`, `=`, `C`). Un **unico** `ActionListener` riceve tutti i clic e aggiorna il display, che viene stampato dopo ogni `=` e `C`. Regole: le cifre si accodano al numero corrente; un operatore memorizza il numero e l'operazione; `=` calcola (se non c'è un'operazione mostra il numero corrente); `C` azzera tutto e mostra 0. Dopo `=` il risultato diventa il numero corrente: un operatore lo usa, una cifra invece comincia un numero nuovo.

```java starter
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.Scanner;

class Calcolatrice implements ActionListener {
    private long corrente = 0, memoria = 0;
    private String op = "";

    @Override
    public void actionPerformed(ActionEvent e) {
        String t = e.getActionCommand();
        // gestisci cifre, operatori, = e C
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Calcolatrice calc = new Calcolatrice();
        while (in.hasNext()) {
            String tasto = in.next();
            calc.actionPerformed(new ActionEvent(tasto, ActionEvent.ACTION_PERFORMED, tasto));
        }
    }
}
```

```test
1 2 + 3 0 =
* 2 =
C
>>>
42
84
0
```

```test
7 =
9 - 1 2 =
>>>
7
-3
```

hint: Cifra: `corrente = corrente * 10 + Integer.parseInt(t);`. Operatore: `memoria = corrente; op = t; corrente = 0;`.
hint: `=`: se `op` non è vuoto calcola con `switch (op)`, metti il risultato in `corrente` e svuota `op`; poi stampa `corrente`. Ricorda con un boolean che hai appena calcolato, così la cifra successiva ricomincia da zero.

```java solution
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.Scanner;

class Calcolatrice implements ActionListener {
    private long corrente = 0, memoria = 0;
    private String op = "";
    private boolean appenaCalcolato = false;

    @Override
    public void actionPerformed(ActionEvent e) {
        String t = e.getActionCommand();
        boolean dopoUguale = appenaCalcolato;
        appenaCalcolato = false;
        switch (t) {
            case "+", "-", "*" -> {
                memoria = corrente;
                op = t;
                corrente = 0;
            }
            case "=" -> {
                if (!op.isEmpty()) {
                    corrente = switch (op) {
                        case "+" -> memoria + corrente;
                        case "-" -> memoria - corrente;
                        default -> memoria * corrente;
                    };
                    op = "";
                }
                System.out.println(corrente);
                appenaCalcolato = true;
            }
            case "C" -> {
                corrente = 0;
                memoria = 0;
                op = "";
                System.out.println(0);
            }
            default -> corrente = (dopoUguale ? 0 : corrente * 10) + Integer.parseInt(t);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Calcolatrice calc = new Calcolatrice();
        while (in.hasNext()) {
            String tasto = in.next();
            calc.actionPerformed(new ActionEvent(tasto, ActionEvent.ACTION_PERFORMED, tasto));
        }
    }
}
```
:::

:::recap
- Modello a delega: la sorgente genera un evento e lo consegna ai listener registrati.
- Per i pulsanti: addActionListener e il metodo actionPerformed(ActionEvent e).
- Un listener si scrive come classe (anche interna), classe anonima o lambda.
- getSource() e getActionCommand() dicono chi ha generato l'evento.
:::
