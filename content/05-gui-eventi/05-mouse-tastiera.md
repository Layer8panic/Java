---
id: c5-05
title: Mouse, tastiera e classi adapter
goal: Gestire eventi del mouse e della tastiera, usare le classi adapter e conoscere gli altri listener.
minutes: 20
---

## Tanti tipi di evento
Ogni tipo di evento ha la sua interfaccia listener, in `java.awt.event`:

| Listener | Metodi | Quando |
|---|---|---|
| `ActionListener` | `actionPerformed` | clic su pulsante, Invio in un campo, scelta in un menu |
| `MouseListener` | `mouseClicked`, `mousePressed`, `mouseReleased`, `mouseEntered`, `mouseExited` | clic e passaggi del mouse |
| `MouseMotionListener` | `mouseMoved`, `mouseDragged` | movimento del mouse |
| `KeyListener` | `keyPressed`, `keyReleased`, `keyTyped` | tasti premuti |
| `ItemListener` | `itemStateChanged` | spunta di JCheckBox, scelta in JComboBox |
| `WindowListener` | `windowClosing`, `windowOpened`… | apertura e chiusura della finestra |
| `FocusListener` | `focusGained`, `focusLost` | un campo riceve o perde il cursore |
| `DocumentListener` (`javax.swing.event`) | `insertUpdate`, `removeUpdate`, `changedUpdate` | il testo di una casella cambia, a ogni carattere |
| `ListSelectionListener` (`javax.swing.event`) | `valueChanged` | cambia la selezione in una JList o JTable |

:::quiz
? Il pulsante «Invia» deve accendersi appena la casella del nome non è più vuota. Quale listener usi?
- `ActionListener`
  ! In una casella di testo scatta solo quando si preme Invio.
- `FocusListener`
  ! Avvisa quando il cursore entra o esce dalla casella, non a ogni carattere.
+ `DocumentListener`
> È l'unico che scatta a ogni carattere scritto o cancellato. Lo provi in questa lezione.
:::

## Le classi adapter
Implementare `MouseListener` obbliga a scrivere **cinque** metodi, anche se te ne serve uno. Le **classi adapter** (`MouseAdapter`, `KeyAdapter`, `WindowAdapter`) implementano già tutti i metodi vuoti: le estendi e sovrascrivi solo quello che ti interessa.

```java run noverify
import javax.swing.*;
import java.awt.event.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JLabel info = new JLabel("Clicca o premi un tasto", SwingConstants.CENTER);
            JPanel p = new JPanel(new java.awt.BorderLayout());
            p.add(info);
            p.setFocusable(true);                         // serve per ricevere i tasti

            p.addMouseListener(new MouseAdapter() {
                @Override
                public void mouseClicked(MouseEvent e) {
                    info.setText("Clic in (" + e.getX() + ", " + e.getY() + ")"
                            + (e.getClickCount() == 2 ? " doppio!" : ""));
                    p.requestFocusInWindow();
                }
            });

            p.addKeyListener(new KeyAdapter() {
                @Override
                public void keyPressed(KeyEvent e) {
                    if (e.getKeyCode() == KeyEvent.VK_ESCAPE) {
                        info.setText("Esc premuto");
                    } else {
                        info.setText("Tasto: " + KeyEvent.getKeyText(e.getKeyCode()));
                    }
                }
            });

            JFrame f = new JFrame("Mouse e tastiera");
            f.add(p);
            f.addWindowListener(new WindowAdapter() {
                @Override
                public void windowClosing(WindowEvent e) {
                    System.out.println("Arrivederci!");
                }
            });
            f.setSize(320, 200);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

:::run
Premi **▶ Prova nell'editor** e aggiungi al pannello un `MouseMotionListener` con `MouseAdapter` che, in `mouseMoved`, scrive le coordinate nell'etichetta. Esegui per controllare che si compili.
compila: mouseMoved

```java solution
import javax.swing.*;
import java.awt.event.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JLabel info = new JLabel("Muovi il mouse", SwingConstants.CENTER);
            JPanel p = new JPanel(new java.awt.BorderLayout());
            p.add(info);
            p.addMouseMotionListener(new MouseAdapter() {
                @Override
                public void mouseMoved(MouseEvent e) {
                    info.setText("Mouse in (" + e.getX() + ", " + e.getY() + ")");
                }
            });
            JFrame f = new JFrame("Mouse");
            f.add(p);
            f.setSize(320, 200);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```
:::


## I codici dei tasti
Gli eventi della tastiera arrivano solo al componente che ha il **focus**, cioè quello selezionato in quel momento (la casella con il cursore che lampeggia, il pulsante con il bordo evidenziato).

`keyPressed` riceve il **codice del tasto** fisico (`e.getKeyCode()`), da confrontare con le costanti `KeyEvent.VK_…`: `VK_LEFT`, `VK_RIGHT`, `VK_UP`, `VK_DOWN`, `VK_ENTER`, `VK_SPACE`, `VK_A`… `keyTyped` invece riceve il **carattere** scritto (`e.getKeyChar()`), utile per i campi di testo.

```java run
import java.awt.event.KeyEvent;

public class Main {
    public static void main(String[] args) {
        int[] tasti = { KeyEvent.VK_LEFT, KeyEvent.VK_ENTER, KeyEvent.VK_A, KeyEvent.VK_SPACE };
        for (int k : tasti) {
            System.out.println(k + " " + (k == KeyEvent.VK_ENTER ? "conferma" : "altro"));
        }
    }
}
```

```output
37 altro
10 conferma
65 altro
32 altro
```

:::run
Premi **▶ Prova nell'editor**, aggiungi `KeyEvent.VK_UP` ai tasti e fai stampare `freccia` per tutte e quattro le frecce: `VK_LEFT`, `VK_RIGHT`, `VK_UP` e `VK_DOWN`.
expect: 38 freccia

```java solution
import java.awt.event.KeyEvent;

public class Main {
    public static void main(String[] args) {
        int[] tasti = { KeyEvent.VK_LEFT, KeyEvent.VK_ENTER, KeyEvent.VK_A, KeyEvent.VK_SPACE, KeyEvent.VK_UP };
        for (int k : tasti) {
            String nome = switch (k) {
                case KeyEvent.VK_ENTER -> "conferma";
                case KeyEvent.VK_LEFT, KeyEvent.VK_RIGHT, KeyEvent.VK_UP, KeyEvent.VK_DOWN -> "freccia";
                default -> "altro";
            };
            System.out.println(k + " " + nome);
        }
    }
}
```
:::

:::lessico
- **Classe adapter** (adapter class): una classe che implementa un'interfaccia listener con metodi vuoti, da estendere sovrascrivendo solo quelli utili.
- **Codice del tasto** (key code): il numero che identifica un tasto fisico, confrontato con le costanti `KeyEvent.VK_…`.
- **Focus** (focus): lo stato del componente che riceve in quel momento l'input da tastiera.
:::

## Reagire mentre l'utente scrive
Un `ActionListener` su una casella di testo scatta solo quando l'utente preme Invio. Per reagire **a ogni carattere** (contare le lettere, controllare il formato mentre si scrive, attivare un pulsante solo quando il campo è pieno) si ascolta il **documento** della casella, cioè il modello che contiene il testo, con un **DocumentListener**:

```java run
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import javax.swing.text.BadLocationException;
import javax.swing.text.PlainDocument;

public class Main {
    public static void main(String[] args) throws BadLocationException {
        PlainDocument doc = new PlainDocument();          // è il modello di una JTextField: campo.getDocument()
        doc.addDocumentListener(new DocumentListener() {
            void aggiorna(String cosa) {
                int n = doc.getLength();
                System.out.println(cosa + " → " + n + " caratteri" + (n >= 8 ? " (password abbastanza lunga)" : ""));
            }
            public void insertUpdate(DocumentEvent e) { aggiorna("inserito"); }
            public void removeUpdate(DocumentEvent e) { aggiorna("cancellato"); }
            public void changedUpdate(DocumentEvent e) { }  // cambi di stile: non usato nei campi semplici
        });
        doc.insertString(0, "ciao", null);                // come se l'utente scrivesse
        doc.insertString(4, "mondo", null);
        doc.remove(0, 2);
    }
}
```

```output
inserito → 4 caratteri
inserito → 9 caratteri (password abbastanza lunga)
cancellato → 7 caratteri
```

In un programma vero si scrive `campo.getDocument().addDocumentListener(…)`. Il testo sta nel documento e la casella si limita a mostrarlo: è la stessa divisione che più avanti ritroverai nel modello MVC.

:::run
Premi **▶ Prova nell'editor** e, dopo la cancellazione, fai scrivere all'utente anche `123` in fondo al testo. La posizione giusta è `doc.getLength()`.
expect: inserito → 10 caratteri (password abbastanza lunga)

```java solution
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import javax.swing.text.BadLocationException;
import javax.swing.text.PlainDocument;

public class Main {
    public static void main(String[] args) throws BadLocationException {
        PlainDocument doc = new PlainDocument();
        doc.addDocumentListener(new DocumentListener() {
            void aggiorna(String cosa) {
                int n = doc.getLength();
                System.out.println(cosa + " → " + n + " caratteri" + (n >= 8 ? " (password abbastanza lunga)" : ""));
            }
            public void insertUpdate(DocumentEvent e) { aggiorna("inserito"); }
            public void removeUpdate(DocumentEvent e) { aggiorna("cancellato"); }
            public void changedUpdate(DocumentEvent e) { }
        });
        doc.insertString(0, "ciao", null);
        doc.insertString(4, "mondo", null);
        doc.remove(0, 2);
        doc.insertString(doc.getLength(), "123", null);
    }
}
```
:::

:::lessico
- **Documento** (document): il modello che contiene il testo di una casella di testo Swing, separato dal componente che lo mostra.
- **DocumentListener** (DocumentListener): l'ascoltatore che riceve un evento a ogni inserimento o cancellazione di testo.
:::

## Sfida
:::sfida
Il motore di un giochino su una griglia 5×5: il personaggio parte da (0, 0) (colonna, riga). Implementa `keyPressed` di una classe che estende `KeyAdapter`: le frecce lo spostano di una casella senza uscire dalla griglia (ai bordi resta fermo e stampa `Muro!`), `SPAZIO` stampa la posizione `(x, y)`. Il main legge i nomi dei tasti (`LEFT`, `RIGHT`, `UP`, `DOWN`, `SPACE`) e chiama il listener con il codice giusto. Alla fine stampa la griglia con `@` per il personaggio e `.` per le caselle vuote.

```java starter
import java.awt.event.KeyAdapter;
import java.awt.event.KeyEvent;
import java.util.Scanner;

class Gioco extends KeyAdapter {
    int x = 0, y = 0;

    // scrivi qui keyPressed(KeyEvent e)

    void premi(int codice) {         // simula la pressione: in Swing lo fa il sistema
        keyPressed(new KeyEvent(new javax.swing.JPanel(), KeyEvent.KEY_PRESSED, 0, 0, codice, KeyEvent.CHAR_UNDEFINED));
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Gioco g = new Gioco();
        while (in.hasNext()) {
            int codice = switch (in.next()) {
                case "LEFT" -> KeyEvent.VK_LEFT;
                case "RIGHT" -> KeyEvent.VK_RIGHT;
                case "UP" -> KeyEvent.VK_UP;
                case "DOWN" -> KeyEvent.VK_DOWN;
                default -> KeyEvent.VK_SPACE;
            };
            g.premi(codice);
        }
        // stampa la griglia
    }
}
```

```test
RIGHT RIGHT DOWN SPACE LEFT LEFT LEFT UP UP DOWN DOWN DOWN DOWN DOWN SPACE
>>>
(2, 1)
Muro!
Muro!
Muro!
(0, 4)
.....
.....
.....
.....
@....
```

```test
SPACE
>>>
(0, 0)
@....
.....
.....
.....
.....
```

hint: `@Override public void keyPressed(KeyEvent e) { int nx = x, ny = y; switch (e.getKeyCode()) { case KeyEvent.VK_LEFT -> nx--; … } }`
hint: Se `nx` o `ny` escono da 0..4 stampa `Muro!` senza muovere; altrimenti assegna `x = nx; y = ny;`.

```java solution
import java.awt.event.KeyAdapter;
import java.awt.event.KeyEvent;
import java.util.Scanner;

class Gioco extends KeyAdapter {
    int x = 0, y = 0;

    @Override
    public void keyPressed(KeyEvent e) {
        int nx = x, ny = y;
        switch (e.getKeyCode()) {
            case KeyEvent.VK_LEFT -> nx--;
            case KeyEvent.VK_RIGHT -> nx++;
            case KeyEvent.VK_UP -> ny--;
            case KeyEvent.VK_DOWN -> ny++;
            case KeyEvent.VK_SPACE -> {
                System.out.println("(" + x + ", " + y + ")");
                return;
            }
            default -> { return; }
        }
        if (nx < 0 || nx > 4 || ny < 0 || ny > 4) {
            System.out.println("Muro!");
        } else {
            x = nx;
            y = ny;
        }
    }

    void premi(int codice) {
        keyPressed(new KeyEvent(new javax.swing.JPanel(), KeyEvent.KEY_PRESSED, 0, 0, codice, KeyEvent.CHAR_UNDEFINED));
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Gioco g = new Gioco();
        while (in.hasNext()) {
            int codice = switch (in.next()) {
                case "LEFT" -> KeyEvent.VK_LEFT;
                case "RIGHT" -> KeyEvent.VK_RIGHT;
                case "UP" -> KeyEvent.VK_UP;
                case "DOWN" -> KeyEvent.VK_DOWN;
                default -> KeyEvent.VK_SPACE;
            };
            g.premi(codice);
        }
        for (int r = 0; r < 5; r++) {
            StringBuilder sb = new StringBuilder();
            for (int c = 0; c < 5; c++) sb.append(c == g.x && r == g.y ? '@' : '.');
            System.out.println(sb);
        }
    }
}
```
:::

:::recap
- Ogni tipo di evento ha il suo listener: Action, Mouse, MouseMotion, Key, Item, Window, Focus.
- Le classi adapter (MouseAdapter, KeyAdapter, WindowAdapter) evitano di scrivere metodi vuoti.
- keyPressed usa i codici KeyEvent.VK_…; keyTyped il carattere con getKeyChar().
- Un componente riceve i tasti solo se ha il focus (setFocusable, requestFocusInWindow).
:::
