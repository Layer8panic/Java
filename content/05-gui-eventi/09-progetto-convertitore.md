---
id: c5-09
title: Progetto: convertitore di valute
goal: Costruire un'applicazione grafica completa con MVC, controllo degli errori e dati letti da file.
minutes: 30
---

## Il progetto
Costruirai un **convertitore di valute** con interfaccia grafica:

- una casella per l'importo, due elenchi a discesa per le valute di partenza e di arrivo, un pulsante **Converti** e un'etichetta per il risultato;
- i cambi si leggono da un file di testo `cambi.txt` (righe `EUR 1.0`, `USD 1.08`…, valore di 1 euro in quella valuta); se il file manca si usano dei valori predefiniti;
- un importo non valido mostra un messaggio d'errore, senza bloccare il programma;
- ogni conversione finisce in uno storico.

Il cuore del programma è il **tasso di cambio**: quanto vale 1 euro in ogni valuta. Il risultato passa da un **arrotondamento** a due decimali, e ogni sbaglio dell'utente deve diventare un **messaggio di errore all'utente** chiaro.

:::quiz
? 1 euro vale 1.08 dollari e 0.85 sterline. Come trasformi 54 dollari in sterline?
- 54 × 1.08 × 0.85
  ! Così dai dollari non torni mai in euro.
+ 54 / 1.08 × 0.85, passando dall'euro
- Non si può: manca il cambio tra dollaro e sterlina
> 54 dollari sono 50 euro, cioè 42.50 sterline. Con un solo cambio per valuta si può convertire tra due valute qualsiasi.
:::

## Il modello
Il programma segue MVC: il modello `Cambi` non sa niente della grafica, la vista è la finestra, il controllo li collega. Si comincia dal modello, e lo si verifica da solo prima di disegnare la finestra: è la **prova del modello**.

```java run
import java.util.*;

class Cambi {
    private final Map<String, Double> perEuro = new TreeMap<>();
    private final List<String> storico = new ArrayList<>();

    void imposta(String valuta, double valore) {
        if (valore <= 0) throw new IllegalArgumentException("cambio non valido per " + valuta);
        perEuro.put(valuta.toUpperCase(), valore);
    }

    Set<String> valute() { return perEuro.keySet(); }

    double converti(double importo, String da, String a) {
        if (importo < 0) throw new IllegalArgumentException("l'importo non può essere negativo");
        Double vDa = perEuro.get(da), vA = perEuro.get(a);
        if (vDa == null || vA == null) throw new IllegalArgumentException("valuta sconosciuta");
        double risultato = importo / vDa * vA;                 // passa dall'euro
        storico.add(String.format("%.2f %s = %.2f %s", importo, da, risultato, a));
        return risultato;
    }

    List<String> storico() { return Collections.unmodifiableList(storico); }
}

public class Main {
    public static void main(String[] args) {
        Cambi c = new Cambi();
        c.imposta("EUR", 1.0);
        c.imposta("USD", 1.08);
        c.imposta("GBP", 0.85);
        System.out.printf("%.2f%n", c.converti(100, "EUR", "USD"));
        System.out.printf("%.2f%n", c.converti(54, "USD", "GBP"));
        System.out.println(c.valute() + " " + c.storico());
    }
}
```

```output
108.00
42.50
[EUR, GBP, USD] [100.00 EUR = 108.00 USD, 54.00 USD = 42.50 GBP]
```

:::run
Premi **▶ Prova nell'editor** e aggiungi la valuta `JPY` con cambio `160`; converti 10 euro in yen.
expect: 1600.00

```java solution
import java.util.*;

class Cambi {
    private final Map<String, Double> perEuro = new TreeMap<>();
    private final List<String> storico = new ArrayList<>();

    void imposta(String valuta, double valore) {
        if (valore <= 0) throw new IllegalArgumentException("cambio non valido per " + valuta);
        perEuro.put(valuta.toUpperCase(), valore);
    }

    Set<String> valute() { return perEuro.keySet(); }

    double converti(double importo, String da, String a) {
        if (importo < 0) throw new IllegalArgumentException("l'importo non può essere negativo");
        Double vDa = perEuro.get(da), vA = perEuro.get(a);
        if (vDa == null || vA == null) throw new IllegalArgumentException("valuta sconosciuta");
        double risultato = importo / vDa * vA;
        storico.add(String.format("%.2f %s = %.2f %s", importo, da, risultato, a));
        return risultato;
    }

    List<String> storico() { return Collections.unmodifiableList(storico); }
}

public class Main {
    public static void main(String[] args) {
        Cambi c = new Cambi();
        c.imposta("EUR", 1.0);
        c.imposta("JPY", 160);
        System.out.printf("%.2f%n", c.converti(10, "EUR", "JPY"));
    }
}
```
:::

## Vista e controllo
```java run noverify
import javax.swing.*;
import java.awt.*;
import java.io.*;
import java.util.*;

class Cambi {
    private final Map<String, Double> perEuro = new TreeMap<>();
    private final java.util.List<String> storico = new ArrayList<>();

    void imposta(String valuta, double valore) {
        if (valore <= 0) throw new IllegalArgumentException("cambio non valido per " + valuta);
        perEuro.put(valuta.toUpperCase(), valore);
    }

    Set<String> valute() { return perEuro.keySet(); }

    double converti(double importo, String da, String a) {
        if (importo < 0) throw new IllegalArgumentException("l'importo non può essere negativo");
        double r = importo / perEuro.get(da) * perEuro.get(a);
        storico.add(String.format("%.2f %s = %.2f %s", importo, da, r, a));
        return r;
    }

    java.util.List<String> storico() { return storico; }

    static Cambi daFile(String nome) {
        Cambi c = new Cambi();
        try (BufferedReader in = new BufferedReader(new FileReader(nome))) {
            String riga;
            while ((riga = in.readLine()) != null) {
                String[] p = riga.trim().split("\\s+");
                try {
                    c.imposta(p[0], Double.parseDouble(p[1]));
                } catch (RuntimeException e) {
                    System.err.println("Riga ignorata: " + riga);
                }
            }
        } catch (IOException e) {
            c.imposta("EUR", 1.0);                    // file assente: valori predefiniti
            c.imposta("USD", 1.08);
            c.imposta("GBP", 0.85);
        }
        return c;
    }
}

class Finestra extends JFrame {
    final JTextField importo = new JTextField(8);
    final JComboBox<String> da = new JComboBox<>(), a = new JComboBox<>();
    final JButton converti = new JButton("Converti");
    final JLabel risultato = new JLabel(" ");
    final DefaultListModel<String> storico = new DefaultListModel<>();

    Finestra(Set<String> valute) {
        super("Convertitore di valute");
        for (String v : valute) { da.addItem(v); a.addItem(v); }
        if (valute.size() > 1) a.setSelectedIndex(1);
        JPanel riga = new JPanel(new FlowLayout());
        riga.add(importo); riga.add(da); riga.add(new JLabel("→")); riga.add(a); riga.add(converti);
        add(riga, BorderLayout.NORTH);
        add(new JScrollPane(new JList<>(storico)), BorderLayout.CENTER);
        add(risultato, BorderLayout.SOUTH);
        getRootPane().setDefaultButton(converti);    // Invio = Converti
        setSize(460, 260);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
    }
}

class Controllo {
    Controllo(Cambi m, Finestra v) {
        v.converti.addActionListener(e -> {
            try {
                double x = Double.parseDouble(v.importo.getText().trim().replace(',', '.'));
                String da = (String) v.da.getSelectedItem(), a = (String) v.a.getSelectedItem();
                double r = m.converti(x, da, a);
                v.risultato.setText(String.format("%.2f %s", r, a));
                v.storico.add(0, m.storico().get(m.storico().size() - 1));
            } catch (NumberFormatException ex) {
                JOptionPane.showMessageDialog(v, "Scrivi un numero, per esempio 12,50", "Importo non valido", JOptionPane.ERROR_MESSAGE);
                v.importo.selectAll();
                v.importo.requestFocus();
            } catch (IllegalArgumentException ex) {
                JOptionPane.showMessageDialog(v, ex.getMessage(), "Errore", JOptionPane.ERROR_MESSAGE);
            }
        });
    }
}

public class Main {
    public static void main(String[] args) {
        Cambi modello = Cambi.daFile("cambi.txt");
        SwingUtilities.invokeLater(() -> {
            Finestra f = new Finestra(modello.valute());
            new Controllo(modello, f);
            f.setVisible(true);
        });
    }
}
```

> L'utente italiano scrive `12,50` con la virgola: `replace(',', '.')` lo rende comprensibile a `parseDouble`. Gestire gli errori dell'utente significa anche prevedere le sue abitudini.

:::quiz
? Perché il modello lancia IllegalArgumentException invece di mostrare un JOptionPane?
+ Il modello non deve dipendere dalla grafica: è il controllo a decidere come mostrare l'errore
- Perché JOptionPane non funziona dentro i metodi
- Perché le eccezioni sono più veloci
> Così lo stesso modello funziona in una console, in JavaFX o in un'app web.
:::

:::lessico
- **Tasso di cambio** (exchange rate): il valore di una valuta espresso in un'altra.
- **Arrotondamento** (rounding): la riduzione di un numero a un numero stabilito di decimali.
- **Messaggio di errore all'utente** (user error message): il testo che spiega all'utente che cosa ha sbagliato e come correggerlo.
- **Prova del modello** (model testing): la verifica delle classi del modello senza interfaccia grafica.
:::

## Sfida
:::sfida
Il controller **senza finestra**: leggi prima i cambi (righe `VALUTA valore`) fino a `---`, scartando con `Cambio ignorato: …` le righe non valide (valore non numerico o non positivo, campi mancanti). Poi leggi le richieste `importo DA A` (l'importo può avere la virgola) fino a `fine`: stampa `importo DA = risultato A` con 2 decimali, oppure `Errore: …` con un messaggio adatto (`importo non valido`, `importo negativo`, `valuta sconosciuta: X`). Infine stampa quante conversioni sono riuscite.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, Double> perEuro = new HashMap<>();
        // 1) cambi fino a ---
        // 2) richieste fino a fine
    }
}
```

```test
EUR 1
USD 1.08
GBP zero
CHF -2
JPY
GBP 0.85
---
100 EUR USD
54 USD GBP
12,5 EUR GBP
dieci EUR USD
-5 EUR USD
20 EUR BTC
fine
>>>
Cambio ignorato: GBP zero
Cambio ignorato: CHF -2
Cambio ignorato: JPY
100.00 EUR = 108.00 USD
54.00 USD = 42.50 GBP
12.50 EUR = 10.63 GBP
Errore: importo non valido
Errore: importo negativo
Errore: valuta sconosciuta: BTC
Conversioni riuscite: 3
```

```test
---
fine
>>>
Conversioni riuscite: 0
```

hint: Leggi riga per riga con `in.nextLine()` e `split("\\s+")`; una riga di cambio è valida se ha 2 parti e il valore è un numero maggiore di 0.
hint: Per la valuta sconosciuta controlla prima `da` e poi `a` con `containsKey`, così il messaggio nomina quella sbagliata.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, Double> perEuro = new HashMap<>();
        String riga = in.nextLine().trim();
        while (!riga.equals("---")) {
            String[] p = riga.split("\\s+");
            try {
                double v = Double.parseDouble(p[1]);
                if (p.length != 2 || v <= 0) throw new NumberFormatException();
                perEuro.put(p[0].toUpperCase(), v);
            } catch (NumberFormatException | ArrayIndexOutOfBoundsException e) {
                System.out.println("Cambio ignorato: " + riga);
            }
            riga = in.nextLine().trim();
        }
        int ok = 0;
        riga = in.nextLine().trim();
        while (!riga.equals("fine")) {
            String[] p = riga.split("\\s+");
            try {
                if (p.length != 3) throw new IllegalArgumentException("richiesta incompleta");
                double x;
                try {
                    x = Double.parseDouble(p[0].replace(',', '.'));
                } catch (NumberFormatException e) {
                    throw new IllegalArgumentException("importo non valido");
                }
                if (x < 0) throw new IllegalArgumentException("importo negativo");
                for (String v : new String[] { p[1], p[2] }) {
                    if (!perEuro.containsKey(v)) throw new IllegalArgumentException("valuta sconosciuta: " + v);
                }
                double r = x / perEuro.get(p[1]) * perEuro.get(p[2]);
                System.out.printf("%.2f %s = %.2f %s%n", x, p[1], r, p[2]);
                ok++;
            } catch (IllegalArgumentException e) {
                System.out.println("Errore: " + e.getMessage());
            }
            riga = in.nextLine().trim();
        }
        System.out.println("Conversioni riuscite: " + ok);
    }
}
```
:::

:::recap
- Un'applicazione grafica solida separa modello, vista e controllo.
- Il modello carica i dati da file e ha un piano B se il file manca.
- Il controllo traduce le eccezioni in messaggi chiari e rimette il cursore nel campo sbagliato.
- Prevedi le abitudini dell'utente (la virgola nei decimali, il tasto Invio).
:::
