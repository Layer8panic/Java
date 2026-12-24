---
id: c5-06
title: Il pattern Model-View-Controller
goal: Separare i dati e la logica (modello) dalla grafica (vista) e dalla gestione degli eventi (controllo).
minutes: 20
---

## Perché separare
Se il codice che calcola sta dentro `actionPerformed`, mescolato con `getText` e `setText`, diventa difficile da leggere, da cambiare e soprattutto da **provare**: per controllarlo devi aprire la finestra e cliccare.

Il pattern **MVC**, **Model-View-Controller**, divide il programma in tre parti: il modello (i dati e le regole), la vista (quello che si vede) e il **controllore** (che riceve le azioni dell'utente e aggiorna gli altri due).

| Parte | Responsabilità | Conosce Swing? |
|---|---|---|
| **Model** (modello) | dati e regole: calcoli, controlli, stato | **no** |
| **View** (vista) | mostrare i dati: finestra e componenti | sì |
| **Controller** (controllo) | ricevere gli eventi e chiamare il modello, poi aggiornare la vista | sì |

Il modello è una classe Java normale: si prova con un `main` qualunque, e potresti riusarlo identico con JavaFX, con una pagina web o con un'app Android.

:::quiz
? In MVC, dove va il controllo «la temperatura deve stare tra 5 e 30»?
+ Nel modello
- Nella vista
- Nel controller, dentro actionPerformed
> Le regole dei dati stanno nel modello: così valgono qualunque interfaccia lo usi.
:::

## Il modello di un termostato
Prima si scrive il modello, e lo si prova da solo, senza finestre:

```java run
class Termostato {                               // MODEL: niente Swing qui dentro
    private double temperatura = 20.0;
    private final double min = 5, max = 30;

    double getTemperatura() { return temperatura; }

    void alza() { imposta(temperatura + 0.5); }
    void abbassa() { imposta(temperatura - 0.5); }

    void imposta(double t) {
        if (t < min || t > max) {
            throw new IllegalArgumentException("temperatura fuori dai limiti " + min + "-" + max);
        }
        temperatura = t;
    }

    String stato(double ambiente) {
        if (ambiente < temperatura - 0.5) return "riscaldamento acceso";
        if (ambiente > temperatura + 0.5) return "in attesa";
        return "temperatura raggiunta";
    }
}

public class Main {
    public static void main(String[] args) {      // il modello si prova senza finestre
        Termostato t = new Termostato();
        t.alza();
        t.alza();
        System.out.println(t.getTemperatura() + " " + t.stato(18.0));
        try {
            t.imposta(40);
        } catch (IllegalArgumentException e) {
            System.out.println("Errore: " + e.getMessage());
        }
    }
}
```

```output
21.0 riscaldamento acceso
Errore: temperatura fuori dai limiti 5.0-30.0
```

:::run
Premi **▶ Prova nell'editor** e aggiungi al modello il metodo `boolean risparmioEnergetico()` che restituisce true se la temperatura è al massimo 19; stampalo dopo aver abbassato la temperatura 3 volte.
expect: true

```java solution
class Termostato {
    private double temperatura = 20.0;
    private final double min = 5, max = 30;

    double getTemperatura() { return temperatura; }

    void alza() { imposta(temperatura + 0.5); }
    void abbassa() { imposta(temperatura - 0.5); }

    void imposta(double t) {
        if (t < min || t > max) {
            throw new IllegalArgumentException("temperatura fuori dai limiti " + min + "-" + max);
        }
        temperatura = t;
    }

    boolean risparmioEnergetico() { return temperatura <= 19; }
}

public class Main {
    public static void main(String[] args) {
        Termostato t = new Termostato();
        t.abbassa();
        t.abbassa();
        t.abbassa();
        System.out.println(t.getTemperatura() + " " + t.risparmioEnergetico());
    }
}
```
:::

## La vista e il controllo
La vista mostra la temperatura e ha due pulsanti; il controllo collega i pulsanti al modello:

```java run noverify
import javax.swing.*;
import java.awt.*;

class Termostato {
    private double temperatura = 20.0;
    double getTemperatura() { return temperatura; }
    void alza() { imposta(temperatura + 0.5); }
    void abbassa() { imposta(temperatura - 0.5); }
    void imposta(double t) {
        if (t < 5 || t > 30) throw new IllegalArgumentException("temperatura fuori dai limiti 5-30");
        temperatura = t;
    }
}

class VistaTermostato extends JFrame {                // VIEW: solo componenti
    final JLabel display = new JLabel("", SwingConstants.CENTER);
    final JButton piu = new JButton("+");
    final JButton meno = new JButton("−");

    VistaTermostato() {
        super("Termostato");
        display.setFont(display.getFont().deriveFont(28f));
        add(meno, BorderLayout.WEST);
        add(display, BorderLayout.CENTER);
        add(piu, BorderLayout.EAST);
        setSize(260, 120);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
    }

    void mostra(double t) { display.setText(String.format("%.1f °C", t)); }
}

class Controllo {                                     // CONTROLLER: collega eventi e modello
    Controllo(Termostato m, VistaTermostato v) {
        v.piu.addActionListener(e -> esegui(m::alza, m, v));
        v.meno.addActionListener(e -> esegui(m::abbassa, m, v));
        v.mostra(m.getTemperatura());
    }

    private void esegui(Runnable azione, Termostato m, VistaTermostato v) {
        try {
            azione.run();
            v.mostra(m.getTemperatura());
        } catch (IllegalArgumentException ex) {
            JOptionPane.showMessageDialog(v, ex.getMessage(), "Attenzione", JOptionPane.WARNING_MESSAGE);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            VistaTermostato v = new VistaTermostato();
            new Controllo(new Termostato(), v);
            v.setVisible(true);
        });
    }
}
```

Qui è il controllo che aggiorna la vista dopo ogni modifica. Nei programmi più grandi è il modello ad avvisare chi lo sta guardando, con una lista di ascoltatori: è lo schema dell'**osservatore** (*observer*), lo stesso dei listener di Swing.

:::run
Premi **▶ Prova nell'editor** e aggiungi alla vista un pulsante `Comfort`, in basso (`BorderLayout.SOUTH`), che porta la temperatura a 21. Tocca al controllo collegarlo al modello, con `m.imposta(21)`. Esegui per controllare che si compili.
compila: m.imposta(21)

```java solution
import javax.swing.*;
import java.awt.*;

class Termostato {
    private double temperatura = 20.0;
    double getTemperatura() { return temperatura; }
    void alza() { imposta(temperatura + 0.5); }
    void abbassa() { imposta(temperatura - 0.5); }
    void imposta(double t) {
        if (t < 5 || t > 30) throw new IllegalArgumentException("temperatura fuori dai limiti 5-30");
        temperatura = t;
    }
}

class VistaTermostato extends JFrame {
    final JLabel display = new JLabel("", SwingConstants.CENTER);
    final JButton piu = new JButton("+");
    final JButton meno = new JButton("−");
    final JButton comfort = new JButton("Comfort");

    VistaTermostato() {
        super("Termostato");
        display.setFont(display.getFont().deriveFont(28f));
        add(meno, BorderLayout.WEST);
        add(display, BorderLayout.CENTER);
        add(piu, BorderLayout.EAST);
        add(comfort, BorderLayout.SOUTH);
        setSize(260, 150);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
    }

    void mostra(double t) { display.setText(String.format("%.1f °C", t)); }
}

class Controllo {
    Controllo(Termostato m, VistaTermostato v) {
        v.piu.addActionListener(e -> esegui(m::alza, m, v));
        v.meno.addActionListener(e -> esegui(m::abbassa, m, v));
        v.comfort.addActionListener(e -> esegui(() -> m.imposta(21), m, v));
        v.mostra(m.getTemperatura());
    }

    private void esegui(Runnable azione, Termostato m, VistaTermostato v) {
        try {
            azione.run();
            v.mostra(m.getTemperatura());
        } catch (IllegalArgumentException ex) {
            JOptionPane.showMessageDialog(v, ex.getMessage(), "Attenzione", JOptionPane.WARNING_MESSAGE);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            VistaTermostato v = new VistaTermostato();
            new Controllo(new Termostato(), v);
            v.setVisible(true);
        });
    }
}
```
:::

:::lessico
- **Model-View-Controller** (MVC): lo schema che divide un programma in modello (dati), vista (presentazione) e controllo (gestione delle azioni).
- **Modello** (model): la parte che contiene i dati e le regole del problema, senza grafica.
- **Vista** (view): la parte che mostra i dati all'utente.
- **Controllore** (controller): la parte che riceve le azioni dell'utente e aggiorna modello e vista.
- **Osservatore** (observer): lo schema in cui un oggetto avvisa automaticamente gli interessati quando cambia.
:::

## Sfida
:::sfida
Scrivi il **modello** di un gioco «indovina il numero» che potrebbe stare dietro a una finestra. La classe `Indovina` riceve il numero segreto e il massimo di tentativi; `String prova(int n)` restituisce `Troppo basso`, `Troppo alto`, `Indovinato in K tentativi!` oppure, finiti i tentativi, `Hai perso: era S`. Dopo la fine della partita ogni altra prova restituisce `Partita finita`; un numero fuori da 1..100 lancia `IllegalArgumentException` («fuori dall'intervallo») e **non conta** come tentativo. Il main (che fa da controller) legge segreto, tentativi massimi e le prove.

```java starter
import java.util.Scanner;

class Indovina {
    // scrivi qui il modello
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Indovina gioco = new Indovina(in.nextInt(), in.nextInt());
        while (in.hasNextInt()) {
            int n = in.nextInt();
            try {
                System.out.println(n + ": " + gioco.prova(n));
            } catch (IllegalArgumentException e) {
                System.out.println(n + ": " + e.getMessage());
            }
        }
    }
}
```

```test
42 5
50 120 25 42 7
>>>
50: Troppo alto
120: fuori dall'intervallo
25: Troppo basso
42: Indovinato in 3 tentativi!
7: Partita finita
```

```test
10 2
5 6 10
>>>
5: Troppo basso
6: Hai perso: era 10
10: Partita finita
```

hint: Attributi: `segreto`, `max`, `tentativi`, `boolean finita`. Il controllo dell'intervallo va **prima** di contare il tentativo.
hint: Dopo aver incrementato `tentativi`: se `n == segreto` partita vinta; altrimenti se `tentativi == max` partita persa; altrimenti alto o basso.

```java solution
import java.util.Scanner;

class Indovina {
    private final int segreto, max;
    private int tentativi = 0;
    private boolean finita = false;

    Indovina(int segreto, int max) {
        this.segreto = segreto;
        this.max = max;
    }

    String prova(int n) {
        if (finita) return "Partita finita";
        if (n < 1 || n > 100) throw new IllegalArgumentException("fuori dall'intervallo");
        tentativi++;
        if (n == segreto) {
            finita = true;
            return "Indovinato in " + tentativi + " tentativi!";
        }
        if (tentativi == max) {
            finita = true;
            return "Hai perso: era " + segreto;
        }
        return n < segreto ? "Troppo basso" : "Troppo alto";
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Indovina gioco = new Indovina(in.nextInt(), in.nextInt());
        while (in.hasNextInt()) {
            int n = in.nextInt();
            try {
                System.out.println(n + ": " + gioco.prova(n));
            } catch (IllegalArgumentException e) {
                System.out.println(n + ": " + e.getMessage());
            }
        }
    }
}
```
:::

:::recap
- Model: dati e regole, nessuna classe Swing; si prova senza finestre.
- View: componenti e metodi per mostrare i dati.
- Controller: registra i listener, chiama il modello, aggiorna la vista e mostra gli errori.
- Le eccezioni del modello diventano messaggi per l'utente nel controller.
:::
