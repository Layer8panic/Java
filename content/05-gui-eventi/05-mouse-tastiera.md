---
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

:::quiz
? Perché si usa `new MouseAdapter() { … }` invece di `new MouseListener() { … }`?
+ Per scrivere solo il metodo che serve invece di tutti e cinque
- Perché MouseListener è deprecata
- Perché l'adapter è più veloce
> Una classe che implementa un'interfaccia deve implementarne tutti i metodi; l'adapter li ha già, vuoti.
:::

## I codici dei tasti
`keyPressed` riceve il **codice** del tasto fisico (`e.getKeyCode()`), da confrontare con le costanti `KeyEvent.VK_…`: `VK_LEFT`, `VK_RIGHT`, `VK_UP`, `VK_DOWN`, `VK_ENTER`, `VK_SPACE`, `VK_A`… `keyTyped` invece riceve il **carattere** scritto (`e.getKeyChar()`), utile per i campi di testo.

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
Premi **▶ Prova nell'editor** sull'esempio del mouse e aggiungi al pannello un `MouseMotionListener` con `MouseAdapter` che, in `mouseMoved`, scrive le coordinate nell'etichetta. Esegui per controllare che si compili.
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
