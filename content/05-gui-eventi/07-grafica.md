---
id: c5-07
title: Disegnare con Graphics
goal: Disegnare forme, testi e colori in un pannello con paintComponent e capire il sistema di coordinate.
minutes: 20
---

## Il sistema di coordinate
Il **sistema di coordinate dello schermo** ha l'origine (0, 0) nell'angolo **in alto a sinistra**: la x cresce verso destra, la y cresce verso il **basso** (al contrario della matematica). Le misure sono in pixel.

```text
(0,0) ──────────▶ x
  │   ┌─────────┐
  │   │ (20,10) │  drawRect(20, 10, 60, 30): angolo in alto a sinistra,
  │   │         │  poi larghezza e altezza
  ▼   └─────────┘
  y
```

Un'ellisse si disegna allo stesso modo, con `drawOval`: indichi l'angolo in alto a sinistra e le misure del rettangolo che la contiene.

:::quiz
? Vuoi un cerchio di raggio 50 con centro in (100, 100). Che cosa scrivi?
- g.drawOval(100, 100, 50, 50)
+ g.drawOval(50, 50, 100, 100)
- g.drawOval(100, 100, 100, 100)
> drawOval vuole l'angolo in alto a sinistra del quadrato che contiene il cerchio (centro meno raggio) e il diametro.
:::

## paintComponent
Per disegnare si crea una sottoclasse di `JPanel` e si sovrascrive **`paintComponent(Graphics g)`**. Swing la chiama da solo ogni volta che il pannello va ridisegnato (all'apertura, quando la finestra viene ridimensionata o scoperta). Per chiedere un nuovo disegno, per esempio dopo un clic, si chiama `repaint()`: è la richiesta di **ridisegno**. L'oggetto `g` che ricevi è il **contesto grafico**, la «penna» con colore e carattere correnti.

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

:::run
Premi **▶ Prova nell'editor** e aggiungi una porta: un rettangolo pieno marrone scuro (`new Color(90, 50, 20)`) largo 25 e alto 40, appoggiato sul prato, dentro la casa. Esegui per controllare che si compili.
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


:::lessico
- **Sistema di coordinate dello schermo** (screen coordinates): il riferimento con l'origine in alto a sinistra e la y che cresce verso il basso.
- **Ridisegno** (repaint): la richiesta a Swing di ridisegnare un componente, fatta con `repaint()`.
- **Contesto grafico** (graphics context): l'oggetto `Graphics` su cui si disegna, che conserva colore e carattere correnti.
:::

## Canvas, Graphics2D, immagini e suoni
Prima di Swing, in AWT, l'area di disegno era la classe **`Canvas`**: si estende e si sovrascrive `paint(Graphics g)` (non `paintComponent`). La trovi nei programmi più vecchi; in Swing si usa un `JPanel`, che ha il doppio buffer e non sfarfalla.

L'oggetto `Graphics` che ricevi è in realtà un **`Graphics2D`**, con molte possibilità in più: spessore delle linee, forme geometriche come oggetti, sfumature, rotazioni, bordi smussati (*antialiasing*).

```java run noverify
import javax.swing.*;
import java.awt.*;
import java.awt.geom.*;

class Area extends JPanel {
    private final ImageIcon foto = new ImageIcon("logo.png");     // immagine da file (se manca, larghezza -1)

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        Graphics2D g2 = (Graphics2D) g;
        g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);  // bordi lisci
        g2.setStroke(new BasicStroke(4));                          // linee spesse 4 pixel
        g2.setColor(new Color(30, 110, 200));
        g2.draw(new Ellipse2D.Double(20, 20, 120, 80));            // le forme sono oggetti
        g2.setPaint(new GradientPaint(160, 20, Color.ORANGE, 280, 100, Color.RED));
        g2.fill(new RoundRectangle2D.Double(160, 20, 120, 80, 25, 25));
        g2.setColor(Color.DARK_GRAY);
        g2.rotate(Math.toRadians(-10), 150, 160);                  // ruota il disegno successivo
        g2.drawString("Grafica 2D", 110, 160);
        if (foto.getIconWidth() > 0) g2.drawImage(foto.getImage(), 20, 180, 64, 64, this);
    }
}

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame f = new JFrame("Forme, sfumature e immagini");
            f.add(new Area());
            f.setSize(320, 300);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

Le **immagini** si caricano con `new ImageIcon("file.png")` (oppure `ImageIO.read(new File("file.png"))`) e si disegnano con `g.drawImage(immagine, x, y, larghezza, altezza, this)`. Un'icona si può anche mettere direttamente su un componente: `new JLabel(icona)` o `bottone.setIcon(icona)`.

I **suoni** brevi (file `.wav`) si caricano in memoria come **clip audio** e si riproducono con le classi di `javax.sound.sampled`:

```java
try (AudioInputStream audio = AudioSystem.getAudioInputStream(new File("campanello.wav"))) {
    Clip clip = AudioSystem.getClip();
    clip.open(audio);
    clip.start();                          // parte in sottofondo; clip.loop(n) per ripetere
} catch (Exception e) {
    System.out.println("Impossibile riprodurre il suono: " + e.getMessage());
}
```

> Anche le immagini e i suoni si provano sul tuo computer: il compilatore online non ha né schermo né altoparlanti. Metti i file nella cartella del progetto, oppure indica il percorso completo.

:::run
Premi **▶ Prova nell'editor** e, prima della rotazione, disegna un cerchio pieno verde (`Color.GREEN`) con `new Ellipse2D.Double(20, 120, 60, 60)`. Attenzione: `draw` fa il contorno, `fill` riempie. Esegui per controllare che si compili.
compila: g2.fill(new Ellipse2D.Double(20, 120, 60, 60))

```java solution
import javax.swing.*;
import java.awt.*;
import java.awt.geom.*;

class Area extends JPanel {
    private final ImageIcon foto = new ImageIcon("logo.png");

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        Graphics2D g2 = (Graphics2D) g;
        g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);

        g2.setStroke(new BasicStroke(4));
        g2.setColor(new Color(30, 110, 200));
        g2.draw(new Ellipse2D.Double(20, 20, 120, 80));

        g2.setPaint(new GradientPaint(160, 20, Color.ORANGE, 280, 100, Color.RED));
        g2.fill(new RoundRectangle2D.Double(160, 20, 120, 80, 25, 25));

        g2.setColor(Color.GREEN);
        g2.fill(new Ellipse2D.Double(20, 120, 60, 60));

        g2.setColor(Color.DARK_GRAY);
        g2.rotate(Math.toRadians(-10), 150, 160);
        g2.drawString("Grafica 2D", 110, 160);
        if (foto.getIconWidth() > 0) g2.drawImage(foto.getImage(), 20, 180, 64, 64, this);
    }
}

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame f = new JFrame("Forme, sfumature e immagini");
            f.add(new Area());
            f.setSize(320, 300);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```
:::

:::lessico
- **Canvas** (Canvas): la vecchia area di disegno di AWT, che si personalizza sovrascrivendo `paint`.
- **Graphics2D** (Graphics2D): la versione avanzata del contesto grafico, con spessori, forme geometriche, sfumature e rotazioni.
- **Antialiasing** (antialiasing): la tecnica che smussa i bordi delle linee e delle forme per evitare l'effetto a scalini.
- **Doppio buffer** (double buffering): disegnare prima in un'immagine nascosta e poi mostrarla tutta insieme, per evitare lo sfarfallio.
- **Clip audio** (audio clip): un suono breve caricato in memoria e riprodotto con la classe `Clip`.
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
