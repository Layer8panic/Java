---
id: c5-01
title: Dalla console alle finestre
goal: Capire che cos'è un'interfaccia grafica e come si progetta, conoscere AWT, Swing e JavaFX e creare la prima finestra.
minutes: 20
---

## L'interfaccia per l'utente
Fino a qui i tuoi programmi parlavano con la console: l'utente scrive, il programma risponde con del testo. È un'**interfaccia a riga di comando**. Quasi tutti i programmi che usi ogni giorno hanno invece un'**interfaccia grafica**, o **GUI** (*Graphical User Interface*): finestre, pulsanti, caselle, menu.

L'utente vede la GUI su uno **schermo**, una griglia di **pixel**: un Full HD ha una **risoluzione** di 1920 × 1080 pixel, e più pixel stanno in un pollice, più l'immagine è nitida. Agisce con un **dispositivo di puntamento**: mouse, touchpad, touchscreen, penna. Ogni clic, tocco o trascinamento arriva al programma come un evento, e sarà il cuore di questo corso.

Un programma può funzionare benissimo ed essere difficile da usare. Per progettare una buona interfaccia bastano poche regole:

- **coerenza**: gli stessi comandi sempre negli stessi posti e con gli stessi nomi;
- **riscontro**: ogni azione ha una risposta visibile, anche solo un messaggio;
- **prevenzione degli errori**: meglio un elenco di scelte che un campo libero, meglio disattivare un pulsante che spiegare l'errore dopo il clic;
- **accessibilità**: testi leggibili, buon contrasto, tutto usabile anche con la sola tastiera.

La disciplina che studia quanto un'interfaccia è facile da usare si chiama **usabilità**.

:::quiz
? Un modulo chiede la data di nascita. Quale scelta previene gli errori?
- Un campo di testo libero, con un messaggio se il formato è sbagliato
+ Un selettore di data con giorno, mese e anno
- Un campo libero senza controlli
> Se si può scegliere solo tra valori validi, l'errore non può nascere.
:::

:::lessico
- **Interfaccia a riga di comando** (command-line interface, CLI): un'interfaccia fatta solo di comandi scritti e risposte di testo.
- **GUI** (Graphical User Interface): l'interfaccia grafica, con finestre, pulsanti e altri elementi da usare con mouse o tocco.
- **Risoluzione** (resolution): il numero di pixel in larghezza e in altezza di uno schermo.
- **Dispositivo di puntamento** (pointing device): lo strumento per indicare e selezionare sullo schermo, come mouse, touchpad o touchscreen.
- **Usabilità** (usability): la facilità con cui le persone imparano a usare un'interfaccia e ottengono quello che vogliono.
- **Accessibilità** (accessibility): la possibilità di usare il programma anche per chi ha disabilità visive o motorie.
:::

## AWT, Swing e JavaFX
In Java ogni elemento della GUI è un **oggetto**, come quelli del Corso 3: un pulsante ha attributi (il testo, il colore), metodi (`setText`, `setEnabled`) e reagisce a eventi (il clic). Programmare una GUI vuol dire creare questi oggetti, sistemarli e reagire a ciò che fa l'utente.

Java ha tre librerie grafiche, nate in tempi diversi:

- **AWT** (1995), la prima: usa i componenti del sistema operativo, che si chiamano per questo **componenti pesanti**. Sono pochi e cambiano aspetto da Windows a macOS.
- **Swing** (1998): i componenti li disegna Java stesso, sono **componenti leggeri**, uguali ovunque e molto più numerosi. È inclusa nel JDK. Le sue classi iniziano con la J: `JFrame`, `JButton`, `JLabel`.
- **JavaFX** (2008), la più moderna, con grafica accelerata e stili CSS. La vedrai alla fine del corso.

In questo corso usiamo Swing. Una finestra è un albero: i **contenitori** (la **finestra principale** `JFrame`, i pannelli `JPanel`) contengono i **componenti** (etichette, pulsanti, caselle) e altri contenitori.

```text
JFrame "Login"
└── JPanel
    ├── JLabel "Nome:"
    ├── JTextField
    └── JButton "Entra"
```

:::quiz
? Perché un pulsante Swing ha lo stesso aspetto su Windows e su macOS?
- Perché usa il pulsante del sistema operativo
  ! Questo lo fa AWT, ed è per questo che i suoi componenti cambiano aspetto.
+ Perché lo disegna Java stesso: è un componente leggero
- Perché Swing funziona solo su Windows
> I componenti leggeri sono disegnati da Java, uguali su ogni sistema.
:::

:::lessico
- **AWT** (Abstract Window Toolkit): la prima libreria grafica di Java, basata sui componenti del sistema operativo.
- **Swing** (Swing): la libreria grafica inclusa nel JDK, con componenti disegnati da Java.
- **Componente pesante** (heavyweight component): un componente disegnato dal sistema operativo, come quelli di AWT.
- **Componente leggero** (lightweight component): un componente disegnato da Java, uguale su tutti i sistemi, come quelli di Swing.
- **Contenitore** (container): un elemento della GUI che ne contiene altri, come una finestra o un pannello.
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

Tre righe da ricordare:

- `setVisible(true)` va alla fine: la finestra nasce invisibile e la mostri quando è pronta;
- `setDefaultCloseOperation(EXIT_ON_CLOSE)`: senza, la finestra sparisce ma il programma resta acceso;
- `SwingUtilities.invokeLater(...)`: Swing va usato da un solo thread, il **thread degli eventi**, e questa riga ci porta il codice che crea la finestra.

>! **Qui online non c'è uno schermo.** Il compilatore controlla il codice e ti segnala gli errori, ma all'esecuzione non può aprire finestre e si ferma con un errore. Per vederla, copia il programma sul tuo computer in un file `Main.java` e lancia `java Main.java`, oppure usa un IDE come NetBeans o IntelliJ IDEA.

:::run
Premi **▶ Prova nell'editor** ed esegui: leggi la spiegazione dell'errore che ricevi online. Poi aggiungi al pannello un secondo pulsante `Esci` ed esegui di nuovo: il passo è superato quando il programma si compila.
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

:::lessico
- **Finestra principale** (JFrame): il contenitore di primo livello, con bordo, titolo e pulsanti di chiusura.
- **Pannello** (JPanel): un contenitore senza bordo che serve a raggruppare i componenti.
- **Thread degli eventi** (Event Dispatch Thread, EDT): il thread in cui Swing disegna i componenti e gestisce gli eventi.
:::

## Sfida
:::sfida
Anche senza schermo i componenti Swing si possono creare e mettere in un pannello: è la finestra che non si può mostrare. Leggi righe nel formato `tipo testo` fino a `fine`, dove tipo è `etichetta` o `pulsante`. Per ognuna crea un `JLabel` o un `JButton` con quel testo e aggiungilo a un `JPanel`. Un tipo diverso stampa `Tipo sconosciuto: tipo` e non aggiunge niente.

Alla fine scorri i componenti del pannello con `getComponentCount()` e `getComponent(i)` e stampa per ognuno `JLabel: testo` o `JButton: testo`, poi `Componenti: n`.

```java starter
import java.util.Scanner;
import javax.swing.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        JPanel p = new JPanel();
        String tipo = in.next();
        while (!tipo.equals("fine")) {
            String testo = in.nextLine().trim();
            // crea il componente e aggiungilo
            tipo = in.next();
        }
        // stampa il contenuto del pannello
    }
}
```

```test
etichetta Nome:
pulsante Entra
casella x
pulsante Esci
fine
>>>
Tipo sconosciuto: casella
JLabel: Nome:
JButton: Entra
JButton: Esci
Componenti: 3
```

```test
fine
>>>
Componenti: 0
```

hint: `if (tipo.equals("etichetta")) p.add(new JLabel(testo)); else if (tipo.equals("pulsante")) p.add(new JButton(testo)); else …`
hint: Nel ciclo finale: `java.awt.Component c = p.getComponent(i);` poi `if (c instanceof JLabel l) …` e `l.getText()`.

```java solution
import java.util.Scanner;
import javax.swing.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        JPanel p = new JPanel();
        String tipo = in.next();
        while (!tipo.equals("fine")) {
            String testo = in.nextLine().trim();
            if (tipo.equals("etichetta")) {
                p.add(new JLabel(testo));
            } else if (tipo.equals("pulsante")) {
                p.add(new JButton(testo));
            } else {
                System.out.println("Tipo sconosciuto: " + tipo);
            }
            tipo = in.next();
        }
        for (int i = 0; i < p.getComponentCount(); i++) {
            java.awt.Component c = p.getComponent(i);
            if (c instanceof JLabel l) {
                System.out.println("JLabel: " + l.getText());
            } else if (c instanceof JButton b) {
                System.out.println("JButton: " + b.getText());
            }
        }
        System.out.println("Componenti: " + p.getComponentCount());
    }
}
```
:::

:::recap
- Un'interfaccia può essere a riga di comando o grafica (GUI); si progetta con coerenza, riscontro, prevenzione degli errori e accessibilità.
- AWT usa componenti pesanti del sistema, Swing componenti leggeri disegnati da Java, JavaFX è la libreria moderna.
- Una finestra è un albero di contenitori (JFrame, JPanel) e componenti (JLabel, JButton).
- new JFrame, aggiungi i componenti, setDefaultCloseOperation, setVisible(true) alla fine, il tutto dentro invokeLater.
:::
