---
title: Disegnare con Graphics
goal: Disegnare forme, testi e colori in un pannello con paintComponent e capire il sistema di coordinate.
minutes: 20
---

## Il sistema di coordinate
Sullo schermo l'origine (0, 0) è nell'angolo **in alto a sinistra**: la x cresce verso destra, la y cresce verso il **basso** (al contrario della matematica). Le misure sono in pixel.

```text
(0,0) ──────────▶ x
  │   ┌─────────┐
  │   │ (20,10) │  drawRect(20, 10, 60, 30): angolo in alto a sinistra,
  │   │         │  poi larghezza e altezza
  ▼   └─────────┘
  y
```

## paintComponent
Per disegnare si crea una sottoclasse di `JPanel` e si sovrascrive **`paintComponent(Graphics g)`**. Swing la chiama da solo ogni volta che il pannello va ridisegnato (all'apertura, quando la finestra viene ridimensionata o scoperta). Per chiedere un nuovo disegno, per esempio dopo un clic, si chiama `repaint()`.

```java run noverify
import javax.swing.*;
import java.awt.*;

class Disegno extends JPanel {
    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);                 // prima cancella lo sfondo
        g.setColor(new Color(135, 206, 235));    // cielo (rosso, verde, blu da 0 a 255)
        g.fillRect(0, 0, getWidth(), getHeight() - 60);
        g.setColor(new Color(34, 139, 34));      // prato
        g.fillRect(0, getHeight() - 60, getWidth(), 60);
        g.setColor(Color.YELLOW);
        g.fillOval(getWidth() - 90, 20, 60, 60); // sole
        g.setColor(new Color(160, 82, 45));
        g.fillRect(60, getHeight() - 140, 100, 80);   // casa
        g.setColor(Color.RED);
        g.fillPolygon(new int[] { 50, 110, 170 }, new int[] { getHeight() - 140, getHeight() - 190, getHeight() - 140 }, 3);
        g.setColor(Color.BLACK);
        g.drawLine(0, getHeight() - 60, getWidth(), getHeight() - 60);
        g.setFont(new Font("SansSerif", Font.BOLD, 16));
        g.drawString("Casa mia", 75, getHeight() - 30);
    }
}

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame f = new JFrame("Graphics");
            f.add(new Disegno());
            f.setSize(400, 300);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

| Metodo | Disegna |
|---|---|
| `drawLine(x1, y1, x2, y2)` | un segmento |
| `drawRect` / `fillRect(x, y, l, h)` | rettangolo vuoto / pieno |
| `drawOval` / `fillOval(x, y, l, h)` | ellisse inscritta nel rettangolo |
| `drawPolygon` / `fillPolygon(xs, ys, n)` | poligono |
| `drawString(testo, x, y)` | testo (y è la linea di base) |
| `setColor(c)`, `setFont(f)` | colore e carattere per i disegni successivi |

>! Non chiamare mai `paintComponent` direttamente e non disegnare da dentro un listener: modifica i dati (per esempio la posizione di una figura) e chiama `repaint()`. Swing disegnerà al momento giusto.

:::quiz
? Vuoi un cerchio di raggio 50 con centro in (100, 100). Che cosa scrivi?
- g.drawOval(100, 100, 50, 50)
+ g.drawOval(50, 50, 100, 100)
- g.drawOval(100, 100, 100, 100)
> drawOval vuole l'angolo in alto a sinistra del quadrato che contiene il cerchio (centro meno raggio) e il diametro.
:::

:::run
Premi **▶ Prova nell'editor** sull'esempio e aggiungi una porta: un rettangolo pieno marrone scuro (`new Color(90, 50, 20)`) largo 25 e alto 40, appoggiato sul prato, dentro la casa. Esegui per controllare che si compili.
compila: new Color(90, 50, 20)

```java solution
import javax.swing.*;
import java.awt.*;

class Disegno extends JPanel {
    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        g.setColor(new Color(135, 206, 235));
        g.fillRect(0, 0, getWidth(), getHeight() - 60);
        g.setColor(new Color(34, 139, 34));
        g.fillRect(0, getHeight() - 60, getWidth(), 60);
        g.setColor(Color.YELLOW);
        g.fillOval(getWidth() - 90, 20, 60, 60);
        g.setColor(new Color(160, 82, 45));
        g.fillRect(60, getHeight() - 140, 100, 80);
        g.setColor(new Color(90, 50, 20));
        g.fillRect(97, getHeight() - 100, 25, 40);
        g.setColor(Color.RED);
        g.fillPolygon(new int[] { 50, 110, 170 }, new int[] { getHeight() - 140, getHeight() - 190, getHeight() - 140 }, 3);
    }
}

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame f = new JFrame("Graphics");
            f.add(new Disegno());
            f.setSize(400, 300);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```
:::

## Sfida
:::sfida
Una «tela» a caratteri con le stesse coordinate di Graphics. Completa la classe `Tela` (larghezza e altezza in caratteri, sfondo `.`) con `drawRect(x, y, l, h)` (solo il bordo, con `#`; occupa le colonne da x a x+l e le righe da y a y+h, come in Java), `fillRect(x, y, l, h)` (pieno, con `*`; occupa le colonne da x a x+l-1 e le righe da y a y+h-1) e `drawLine` solo **orizzontale o verticale** (con `-` o `|`). I punti fuori dalla tela vengono ignorati. Il main legge le dimensioni e i comandi fino a `fine`, poi stampa la tela.

```java starter
import java.util.Scanner;

class Tela {
    private final char[][] pixel;

    Tela(int larghezza, int altezza) {
        pixel = new char[altezza][larghezza];
        for (char[] riga : pixel) java.util.Arrays.fill(riga, '.');
    }

    void punto(int x, int y, char c) {
        if (y >= 0 && y < pixel.length && x >= 0 && x < pixel[0].length) pixel[y][x] = c;
    }

    // scrivi drawRect, fillRect, drawLine

    void stampa() {
        for (char[] riga : pixel) System.out.println(new String(riga));
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Tela t = new Tela(in.nextInt(), in.nextInt());
        String cmd = in.next();
        while (!cmd.equals("fine")) {
            int a = in.nextInt(), b = in.nextInt(), c = in.nextInt(), d = in.nextInt();
            switch (cmd) {
                case "drawRect" -> t.drawRect(a, b, c, d);
                case "fillRect" -> t.fillRect(a, b, c, d);
                case "drawLine" -> t.drawLine(a, b, c, d);
            }
            cmd = in.next();
        }
        t.stampa();
    }
}
```

```test
12 6
drawRect 1 1 5 3
fillRect 8 0 3 2
drawLine 0 5 11 5
drawLine 9 3 9 4
fine
>>>
........***.
.######.***.
.#....#.....
.#....#..|..
.######..|..
------------
```

```test
4 3
fillRect -1 -1 3 3
drawLine 3 2 3 0
fine
>>>
**.|
**.|
...|
```

hint: drawRect: per `i` da x a x+l metti `#` in (i, y) e (i, y+h); per `j` da y a y+h metti `#` in (x, j) e (x+l, j).
hint: drawLine: se `y1 == y2` scorri da `Math.min(x1, x2)` a `Math.max(x1, x2)` con `-`, se `x1 == x2` scorri le y con `|`.

```java solution
import java.util.Scanner;

class Tela {
    private final char[][] pixel;

    Tela(int larghezza, int altezza) {
        pixel = new char[altezza][larghezza];
        for (char[] riga : pixel) java.util.Arrays.fill(riga, '.');
    }

    void punto(int x, int y, char c) {
        if (y >= 0 && y < pixel.length && x >= 0 && x < pixel[0].length) pixel[y][x] = c;
    }

    void drawRect(int x, int y, int l, int h) {
        for (int i = x; i <= x + l; i++) {
            punto(i, y, '#');
            punto(i, y + h, '#');
        }
        for (int j = y; j <= y + h; j++) {
            punto(x, j, '#');
            punto(x + l, j, '#');
        }
    }

    void fillRect(int x, int y, int l, int h) {
        for (int j = y; j < y + h; j++) {
            for (int i = x; i < x + l; i++) punto(i, j, '*');
        }
    }

    void drawLine(int x1, int y1, int x2, int y2) {
        if (y1 == y2) {
            for (int i = Math.min(x1, x2); i <= Math.max(x1, x2); i++) punto(i, y1, '-');
        } else if (x1 == x2) {
            for (int j = Math.min(y1, y2); j <= Math.max(y1, y2); j++) punto(x1, j, '|');
        }
    }

    void stampa() {
        for (char[] riga : pixel) System.out.println(new String(riga));
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Tela t = new Tela(in.nextInt(), in.nextInt());
        String cmd = in.next();
        while (!cmd.equals("fine")) {
            int a = in.nextInt(), b = in.nextInt(), c = in.nextInt(), d = in.nextInt();
            switch (cmd) {
                case "drawRect" -> t.drawRect(a, b, c, d);
                case "fillRect" -> t.fillRect(a, b, c, d);
                case "drawLine" -> t.drawLine(a, b, c, d);
            }
            cmd = in.next();
        }
        t.stampa();
    }
}
```
:::

:::recap
- Origine in alto a sinistra; la y cresce verso il basso.
- Si disegna sovrascrivendo paintComponent(Graphics g) di un JPanel, chiamando prima super.paintComponent(g).
- draw… disegna il contorno, fill… riempie; setColor e setFont valgono per i disegni successivi.
- Per ridisegnare si cambia lo stato e si chiama repaint(), mai paintComponent direttamente.
:::
