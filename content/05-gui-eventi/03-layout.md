---
id: c5-03
title: I layout manager
goal: Disporre i componenti con FlowLayout, BorderLayout e GridLayout e combinarli con pannelli annidati.
minutes: 20
---

## Chi decide la posizione
In Swing di solito non si scrivono le coordinate dei componenti: ogni contenitore ha un **layout manager** che li dispone, tenendo conto della **dimensione preferita** di ognuno (la misura che vorrebbe avere), e li ridimensiona quando la finestra cambia dimensione. Così l'interfaccia si adatta a schermi e caratteri diversi.

| Layout | Come dispone | Predefinito per |
|---|---|---|
| `FlowLayout` | in fila, da sinistra a destra, va a capo quando finisce lo spazio | `JPanel` |
| `BorderLayout` | cinque zone: `NORTH`, `SOUTH`, `EAST`, `WEST`, `CENTER` | il contenuto di `JFrame` |
| `GridLayout(r, c)` | griglia di celle tutte uguali | |
| `BoxLayout` | in colonna o in riga | |
| `GridBagLayout` | griglia flessibile con vincoli per ogni cella | |

```text
 BorderLayout                          GridLayout(2, 3)
┌───────────────────────────┐          ┌───────┬───────┬───────┐
│          NORTH            │          │   1   │   2   │   3   │
├──────┬─────────────┬──────┤          ├───────┼───────┼───────┤
│ WEST │   CENTER    │ EAST │          │   4   │   5   │   6   │
├──────┴─────────────┴──────┤          └───────┴───────┴───────┘
│          SOUTH            │
└───────────────────────────┘
```

Nel BorderLayout NORTH e SOUTH prendono tutta la larghezza con la loro altezza preferita, WEST ed EAST l'altezza che resta con la loro larghezza preferita, e CENTER **tutto lo spazio rimanente**.

:::quiz
? Allarghi la finestra con un BorderLayout. Quale zona si allarga di più?
- NORTH
- EAST
+ CENTER
> CENTER riceve tutto lo spazio in più; NORTH e SOUTH si allargano solo in orizzontale.
:::

## Pannelli annidati
Le finestre vere si costruiscono con **pannelli annidati**, uno dentro l'altro, ognuno con il suo layout. Una calcolatrice: il display in alto (NORTH), la tastiera al centro (GridLayout), una barra di stato in basso.

```java run noverify
import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JTextField display = new JTextField("0");
            display.setHorizontalAlignment(JTextField.RIGHT);
            display.setEditable(false);

            JPanel tasti = new JPanel(new GridLayout(4, 4, 4, 4));
            for (String t : "7 8 9 / 4 5 6 * 1 2 3 - 0 C = +".split(" ")) {
                tasti.add(new JButton(t));
            }

            JPanel stato = new JPanel(new FlowLayout(FlowLayout.LEFT));
            stato.add(new JLabel("Pronto"));

            JFrame f = new JFrame("Calcolatrice");
            f.setLayout(new BorderLayout(5, 5));
            f.add(display, BorderLayout.NORTH);
            f.add(tasti, BorderLayout.CENTER);
            f.add(stato, BorderLayout.SOUTH);
            f.setSize(260, 300);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

> Con `setLayout(null)` e `setBounds(x, y, larghezza, altezza)` puoi posizionare i componenti a mano (*layout assoluto*). Gli editor visuali a volte lo fanno, ma la finestra non si adatta più: va usato solo per casi particolari.

:::run
Premi **▶ Prova nell'editor** e aggiungi a EAST un pannello verticale (`new GridLayout(0, 1)`) con i pulsanti `M+` e `MR`. Esegui per controllare che si compili.
compila: BorderLayout.EAST

```java solution
import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JTextField display = new JTextField("0");
            display.setHorizontalAlignment(JTextField.RIGHT);
            display.setEditable(false);

            JPanel tasti = new JPanel(new GridLayout(4, 4, 4, 4));
            for (String t : "7 8 9 / 4 5 6 * 1 2 3 - 0 C = +".split(" ")) {
                tasti.add(new JButton(t));
            }

            JPanel memoria = new JPanel(new GridLayout(0, 1, 4, 4));
            memoria.add(new JButton("M+"));
            memoria.add(new JButton("MR"));

            JPanel stato = new JPanel(new FlowLayout(FlowLayout.LEFT));
            stato.add(new JLabel("Pronto"));

            JFrame f = new JFrame("Calcolatrice");
            f.setLayout(new BorderLayout(5, 5));
            f.add(display, BorderLayout.NORTH);
            f.add(tasti, BorderLayout.CENTER);
            f.add(memoria, BorderLayout.EAST);
            f.add(stato, BorderLayout.SOUTH);
            f.setSize(300, 300);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```
:::


:::lessico
- **Layout manager** (layout manager): l'oggetto che decide posizione e dimensione dei componenti di un contenitore.
- **Pannelli annidati** (nested panels): pannelli messi dentro altri pannelli, ognuno con il proprio layout, per costruire interfacce complesse.
- **Dimensione preferita** (preferred size): la misura che un componente vorrebbe avere, usata dai layout per disporlo.
:::

## Contenitori speciali: scorrimento e schede
Tre contenitori di Swing risolvono problemi frequenti:

- **`JScrollPane`** serve quando un componente è più grande dello spazio disponibile, come una `JTextArea` lunga o una `JTable`: ne mostra solo una parte, l'**area visibile**, e aggiunge le **barre di scorrimento**. Si costruisce passandogli il componente: `new JScrollPane(area)`.
- **`JTabbedPane`**, il **pannello a schede**, mostra più pannelli nello stesso spazio, uno alla volta, scelti con delle **schede** (*tab*) come in un browser.
- **`JSplitPane`** divide lo spazio in due parti con un separatore trascinabile.

```java run noverify
import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JTextArea note = new JTextArea(8, 30);
            note.setLineWrap(true);               // va a capo da sola alla fine della riga
            note.setWrapStyleWord(true);          // senza spezzare le parole
            JScrollPane scorri = new JScrollPane(note);

            JPanel dati = new JPanel(new GridLayout(0, 2, 6, 6));
            dati.add(new JLabel("Nome:"));
            dati.add(new JTextField());
            dati.add(new JLabel("Classe:"));
            dati.add(new JComboBox<>(new String[] { "3A", "4A", "5A" }));

            JTabbedPane schede = new JTabbedPane();
            schede.addTab("Dati", dati);
            schede.addTab("Note", scorri);
            schede.setSelectedIndex(0);

            JFrame f = new JFrame("Scheda studente");
            f.add(schede, BorderLayout.CENTER);
            f.setSize(380, 260);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

> Un errore frequente: aggiungere al frame sia la `JTextArea` sia lo `JScrollPane` che la contiene. Un componente può stare in un solo contenitore: si aggiunge **solo** lo `JScrollPane`.

:::quiz
? Il registro di una classe ha 300 righe in una `JTextArea` di nome `area`. Quale riga scrivi per vederlo tutto?
- `f.add(area);`
  ! Vedresti solo le prime righe: le altre resterebbero fuori dalla finestra.
+ `f.add(new JScrollPane(area));`
- `f.add(area); f.add(new JScrollPane(area));`
  ! Un componente può stare in un solo contenitore.
> Lo `JScrollPane` contiene l'area e aggiunge le barre: al frame si aggiunge solo lui.
:::

:::lessico
- **Barra di scorrimento** (scroll bar): la barra che permette di spostare la parte visibile di un contenuto più grande della finestra.
- **Pannello a schede** (tabbed pane): un contenitore che mostra un pannello alla volta, scelto con le linguette in alto.
- **Area visibile** (viewport): la porzione del contenuto mostrata da uno `JScrollPane`.
:::

## Sfida
:::sfida
Simula il **FlowLayout**: il contenitore è largo `L` pixel; i componenti vanno in fila con 5 pixel di spazio prima di ognuno (e 5 all'inizio della riga). Quando il prossimo componente (con il suo spazio) supererebbe la larghezza, va a capo; un componente più largo del contenitore sta comunque da solo sulla sua riga. Leggi `L`, poi coppie `nome larghezza` fino a `fine`, e stampa ogni riga come `Riga N: nomi separati da spazio (occupati X px)`, dove X è la posizione dove finisce l'ultimo componente.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int larghezza = in.nextInt();
        final int SPAZIO = 5;
        // simula il FlowLayout
    }
}
```

```test
200
OK 60
Annulla 80
Aiuto 50
Esci 40
Salva 150
fine
>>>
Riga 1: OK Annulla (occupati 150 px)
Riga 2: Aiuto Esci (occupati 100 px)
Riga 3: Salva (occupati 155 px)
```

```test
100
Lunghissimo 300
A 20
fine
>>>
Riga 1: Lunghissimo (occupati 305 px)
Riga 2: A (occupati 25 px)
```

hint: Tieni `x` (dove finisce la riga corrente, parte da 0) e un `StringBuilder` con i nomi. Un componente ci sta se `x + SPAZIO + w <= larghezza` oppure se la riga è vuota.
hint: Quando non ci sta, stampa la riga, azzera `x` e i nomi, poi aggiungilo alla nuova riga. Alla fine stampa l'ultima riga se non è vuota.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int larghezza = in.nextInt();
        final int SPAZIO = 5;
        int x = 0, riga = 1;
        StringBuilder nomi = new StringBuilder();
        String nome = in.next();
        while (!nome.equals("fine")) {
            int w = in.nextInt();
            if (nomi.length() > 0 && x + SPAZIO + w > larghezza) {
                System.out.println("Riga " + riga + ": " + nomi + " (occupati " + x + " px)");
                riga++;
                x = 0;
                nomi.setLength(0);
            }
            if (nomi.length() > 0) nomi.append(' ');
            nomi.append(nome);
            x += SPAZIO + w;
            nome = in.next();
        }
        if (nomi.length() > 0) {
            System.out.println("Riga " + riga + ": " + nomi + " (occupati " + x + " px)");
        }
    }
}
```
:::

:::recap
- Il layout manager posiziona e ridimensiona i componenti: niente coordinate a mano.
- FlowLayout in fila (JPanel), BorderLayout a 5 zone (JFrame), GridLayout a celle uguali.
- Interfacce complesse = pannelli annidati, ognuno con il proprio layout.
- setLayout(null) + setBounds solo in casi particolari: la finestra non si adatta più.
:::
