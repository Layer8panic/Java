---
id: c5-01
title: Le interfacce grafiche in Java
goal: Conoscere AWT, Swing e JavaFX, la gerarchia di contenitori e componenti e creare la prima finestra.
minutes: 20
---

## Tre librerie
Finora i tuoi programmi dialogavano con la console. Un'**interfaccia grafica** (GUI, *Graphical User Interface*) usa finestre, pulsanti e caselle di testo. Java ne ha avute tre:

| Libreria | Anno | Caratteristiche |
|---|---|---|
| **AWT** (`java.awt`) | 1995 | usa i componenti del sistema operativo; poche funzioni |
| **Swing** (`javax.swing`) | 1998 | componenti disegnati da Java, uguali ovunque; inclusa nel JDK |
| **JavaFX** | 2008 | moderna, con grafica accelerata, CSS e FXML; libreria separata dal JDK 11 |

In questo corso usiamo **Swing**: è nel JDK, quindi funziona senza installare niente, e i concetti (componenti, layout, eventi) valgono uguali in JavaFX. Le classi Swing iniziano con **J**: `JFrame`, `JButton`, `JLabel`.

## Contenitori e componenti
Un'interfaccia è un **albero**: i **contenitori** (finestre, pannelli) contengono **componenti** (pulsanti, etichette, caselle) e altri contenitori.

```text
JFrame  (la finestra)
└── JPanel  (pannello principale)
    ├── JLabel   "Nome:"
    ├── JTextField
    └── JPanel  (pannello dei pulsanti)
        ├── JButton "OK"
        └── JButton "Annulla"
```

Le stesse idee valgono per **AWT**, la libreria più vecchia, da cui Swing deriva. Per ogni classe AWT c'è la corrispondente Swing con la J davanti:

| AWT (`java.awt`) | Swing (`javax.swing`) | Ruolo |
|---|---|---|
| `Frame` | `JFrame` | finestra principale con bordo e titolo |
| `Dialog` | `JDialog` | finestra di dialogo |
| `Panel` | `JPanel` | contenitore senza bordo, per raggruppare |
| `Label` | `JLabel` | testo fisso |
| `Button` | `JButton` | pulsante |
| `TextField`, `TextArea` | `JTextField`, `JTextArea` | caselle di testo |
| `Checkbox`, `Choice`, `List` | `JCheckBox`, `JComboBox`, `JList` | scelte |

I componenti AWT sono **pesanti** (*heavyweight*): ognuno è disegnato dal sistema operativo, quindi cambia aspetto da Windows a macOS e ce ne sono pochi. I componenti Swing sono **leggeri** (*lightweight*): li disegna Java stesso, sono uguali ovunque, molto più numerosi e personalizzabili. Swing usa comunque parti di AWT: i layout, i colori (`Color`), i caratteri (`Font`) e gli eventi stanno in `java.awt`.

In Swing tutti i componenti derivano da **`JComponent`**, che a sua volta deriva da `java.awt.Container` e `java.awt.Component`: un esempio reale di ereditarietà.

```text
java.awt.Component
└── java.awt.Container
    ├── javax.swing.JComponent ── JPanel, JLabel, JButton, JTextField, …
    └── java.awt.Window ── java.awt.Frame ── javax.swing.JFrame
```

:::lessico
- **Contenitore di primo livello** (top-level container): una finestra che non sta dentro altri contenitori, come `JFrame` o `JDialog`.
- **Componente pesante** (heavyweight component): un componente AWT disegnato dal sistema operativo.
- **Componente leggero** (lightweight component): un componente Swing disegnato da Java, uguale su tutti i sistemi.
- **Gerarchia dei componenti** (component hierarchy): l'albero di contenitori e componenti che forma la finestra.
:::

## La prima finestra
```java run noverify
import javax.swing.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {                   // crea la GUI nel thread degli eventi
            JFrame f = new JFrame("La mia prima finestra");
            JPanel p = new JPanel();
            p.add(new JLabel("Ciao, Swing!"));
            p.add(new JButton("Premi"));
            f.setContentPane(p);
            f.setSize(320, 120);
            f.setLocationRelativeTo(null);                   // al centro dello schermo
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE); // chiudendo la finestra termina il programma
            f.setVisible(true);                              // senza questa riga non si vede niente
        });
    }
}
```

>! **Qui online non c'è uno schermo.** Il compilatore online compila il codice (così scopri subito gli errori), ma all'esecuzione si ferma con un errore (`HeadlessException`, oppure un errore sui thread): non può aprire finestre. Per vedere la finestra copia il programma sul tuo computer, salvalo come `Main.java` e lancia `java Main.java`, oppure usa un IDE come NetBeans, IntelliJ IDEA o Visual Studio Code.

Tre dettagli importanti:

- **`setVisible(true)`** va chiamato alla fine, dopo aver aggiunto tutto;
- **`setDefaultCloseOperation(EXIT_ON_CLOSE)`**: altrimenti la finestra sparisce ma il programma resta in esecuzione;
- **`SwingUtilities.invokeLater`**: Swing non è *thread-safe*; tutto ciò che tocca la GUI va fatto nel **thread degli eventi** (EDT, *Event Dispatch Thread*).

:::quiz
? Hai creato e riempito il JFrame ma non compare niente. Che cosa manca probabilmente?
- f.pack()
+ f.setVisible(true)
- f.repaint()
> Una finestra nasce invisibile: la mostri tu, quando è pronta.
:::

## Una finestra come classe
Nei programmi veri la finestra è una classe che **estende** `JFrame` (o meglio, che contiene un `JFrame`) e prepara i componenti nel costruttore:

```java run noverify
import javax.swing.*;

class FinestraSaluto extends JFrame {
    private final JLabel messaggio = new JLabel("Benvenuto!");

    FinestraSaluto() {
        super("Saluto");
        JPanel p = new JPanel();
        p.add(messaggio);
        add(p);
        pack();                          // dimensione adatta al contenuto
        setDefaultCloseOperation(EXIT_ON_CLOSE);
    }
}

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new FinestraSaluto().setVisible(true));
    }
}
```

:::run
Premi **▶ Prova nell'editor** sull'esempio della prima finestra (quello con `invokeLater`) ed esegui: leggi la spiegazione dell'errore che ricevi online. Poi aggiungi al pannello un secondo pulsante `Esci` ed esegui di nuovo: il passo è superato quando il programma si compila.
compila: "Esci"

```java solution
import javax.swing.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame f = new JFrame("La mia prima finestra");
            JPanel p = new JPanel();
            p.add(new JLabel("Ciao, Swing!"));
            p.add(new JButton("Premi"));
            p.add(new JButton("Esci"));
            f.setContentPane(p);
            f.setSize(320, 120);
            f.setLocationRelativeTo(null);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```
:::

## Sfida
:::sfida
Ricostruisci l'idea di Swing con due classi: `Componente` (ha un nome) e `Contenitore`, che **estende** `Componente` e contiene una lista di componenti (anche altri contenitori). Il metodo `stampa(int livello)` stampa il nome rientrato di 2 spazi per livello e, per i contenitori, anche i figli. Il main legge righe `padre figlio` (il primo padre è la radice) fino a `fine`: un nome che compare come padre è un contenitore. Stampa l'albero e il numero totale di componenti.

```java starter
import java.util.*;

class Componente {
    protected final String nome;
    Componente(String nome) { this.nome = nome; }

    void stampa(int livello) {
        System.out.println("  ".repeat(livello) + nome);
    }

    int conta() { return 1; }
}

// scrivi qui Contenitore

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String[]> coppie = new ArrayList<>();
        Set<String> padri = new HashSet<>();
        String p = in.next();
        while (!p.equals("fine")) {
            String f = in.next();
            coppie.add(new String[] { p, f });
            padri.add(p);
            p = in.next();
        }
        // crea i componenti (Contenitore se il nome è un padre), collegali e stampa dalla radice
    }
}
```

```test
JFrame JPanel
JPanel JLabel
JPanel JTextField
JPanel Pulsanti
Pulsanti OK
Pulsanti Annulla
fine
>>>
JFrame
  JPanel
    JLabel
    JTextField
    Pulsanti
      OK
      Annulla
Componenti: 7
```

```test
Finestra Testo
fine
>>>
Finestra
  Testo
Componenti: 2
```

hint: `class Contenitore extends Componente { private final List<Componente> figli = new ArrayList<>(); … }` con `@Override void stampa(int livello) { super.stampa(livello); for (Componente c : figli) c.stampa(livello + 1); }`.
hint: Nel main usa una `Map<String, Componente>`: per ogni nome crea l'oggetto una volta sola, poi `((Contenitore) mappa.get(padre)).aggiungi(mappa.get(figlio))`.

```java solution
import java.util.*;

class Componente {
    protected final String nome;
    Componente(String nome) { this.nome = nome; }

    void stampa(int livello) {
        System.out.println("  ".repeat(livello) + nome);
    }

    int conta() { return 1; }
}

class Contenitore extends Componente {
    private final List<Componente> figli = new ArrayList<>();

    Contenitore(String nome) { super(nome); }

    void aggiungi(Componente c) { figli.add(c); }

    @Override
    void stampa(int livello) {
        super.stampa(livello);
        for (Componente c : figli) c.stampa(livello + 1);
    }

    @Override
    int conta() {
        int n = 1;
        for (Componente c : figli) n += c.conta();
        return n;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String[]> coppie = new ArrayList<>();
        Set<String> padri = new HashSet<>();
        String p = in.next();
        while (!p.equals("fine")) {
            String f = in.next();
            coppie.add(new String[] { p, f });
            padri.add(p);
            p = in.next();
        }
        Map<String, Componente> mappa = new HashMap<>();
        for (String[] c : coppie) {
            for (String nome : c) {
                mappa.computeIfAbsent(nome, n -> padri.contains(n) ? new Contenitore(n) : new Componente(n));
            }
            ((Contenitore) mappa.get(c[0])).aggiungi(mappa.get(c[1]));
        }
        Componente radice = mappa.get(coppie.get(0)[0]);
        radice.stampa(0);
        System.out.println("Componenti: " + radice.conta());
    }
}
```
:::

:::recap
- AWT (storica), Swing (nel JDK, classi con la J), JavaFX (moderna, libreria separata).
- Una GUI è un albero di contenitori (JFrame, JPanel) e componenti (JLabel, JButton…).
- Una finestra: new JFrame, aggiungi i componenti, setDefaultCloseOperation, setVisible(true) alla fine.
- La GUI si crea nel thread degli eventi con SwingUtilities.invokeLater.
- Online le finestre non si aprono (HeadlessException): provale sul tuo computer.
:::
