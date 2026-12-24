---
id: c5-netbeans
title: Creare un'applicazione grafica con NetBeans
goal: Usare l'editor visuale di NetBeans, capire il codice che genera e scrivere i gestori degli eventi.
minutes: 20
---

## L'ambiente di programmazione
Scrivere a mano il codice di una finestra con molti componenti è lungo. Gli IDE offrono un **editor visuale** (*GUI builder*): disegni la finestra trascinando i componenti con il mouse e l'IDE scrive il codice Java corrispondente. Quello di **Apache NetBeans** (gratuito, netbeans.apache.org) si chiama **Matisse** ed è tra i più semplici.

Le zone della finestra di NetBeans quando apri un form:

| Zona | A che cosa serve |
|---|---|
| **Design** / **Source** | due schede: il disegno della finestra oppure il codice Java |
| **Palette** | l'elenco dei componenti da trascinare: Swing Containers, Swing Controls, Swing Menus, AWT |
| **Navigator** | l'albero dei componenti della finestra (la gerarchia contenitori → componenti) |
| **Properties** | le proprietà del componente selezionato: `text`, `font`, `foreground`, `enabled`… e la scheda **Events** |
| **Output** | i messaggi di compilazione e l'output del programma |

Le proprietà del componente selezionato (testo, colore, dimensione) si cambiano nella **finestra delle proprietà**. Per creare il progetto: *File → New Project → Java with Ant → Java Application* (togli la spunta a *Create Main Class*), poi clic destro sul package *→ New → JFrame Form…* e un nome, per esempio `FinestraSomma`.

:::quiz
? In quale zona di NetBeans cambi il testo mostrato da un pulsante?
- Palette
+ Properties
- Navigator
> Properties mostra le proprietà del componente selezionato, compresa text.
:::

:::lessico
- **Editor visuale** (GUI builder): lo strumento che permette di disegnare una finestra trascinando i componenti, generando il codice da solo.
- **Palette** (palette): l'elenco dei componenti disponibili da trascinare sulla finestra.
- **Finestra delle proprietà** (properties window): il pannello in cui si leggono e cambiano le proprietà del componente selezionato.
- **Form** (form): la finestra che si sta progettando nell'editor visuale.
:::

## La somma di due numeri, passo passo
Costruiamo una finestra con due caselle, un pulsante e un'etichetta per il risultato.

1. Dalla **Palette** trascina due `JLabel`, due `JTextField`, un `JButton` e un'altra `JLabel`. Le linee guida blu aiutano ad allinearli.
2. Con un doppio clic (o con la proprietà `text`) cambia i testi: «Primo numero», «Secondo numero», «Somma», e svuota l'ultima etichetta.
3. Dai ai componenti **nomi significativi**: clic destro *→ Change Variable Name*. Per esempio `txtA`, `txtB`, `btnSomma`, `lblRisultato`. Un nome come `jTextField2` tra un mese non ti dirà più niente.
4. Fai **doppio clic sul pulsante**: NetBeans passa alla vista Source e crea il **gestore di evento** del clic, il metodo `btnSommaActionPerformed`. Il cursore è già dentro: qui scrivi tu.
5. Premi **F6** (Run Project) per provare.

Il codice che scrivi nel gestore è quello che hai imparato nelle lezioni precedenti:

```java
private void btnSommaActionPerformed(java.awt.event.ActionEvent evt) {
    try {
        double a = Double.parseDouble(txtA.getText().trim().replace(',', '.'));
        double b = Double.parseDouble(txtB.getText().trim().replace(',', '.'));
        lblRisultato.setText("Risultato: " + (a + b));
    } catch (NumberFormatException e) {
        lblRisultato.setText("Scrivi due numeri validi");
    }
}
```

:::quiz
? Perché il codice chiama `replace(',', '.')` prima di `Double.parseDouble`?
- Per togliere gli spazi
  ! Quelli li toglie `trim()`.
+ Perché in Italia si scrive `3,5`, ma `parseDouble` accetta solo il punto
- Perché NetBeans lo aggiunge da solo
> Senza la sostituzione `3,5` lancerebbe una `NumberFormatException`, anche se per chi usa il programma è un numero giustissimo.
:::

:::lessico
- **Gestore di evento** (event handler): il metodo che viene eseguito quando avviene un evento, come `btnSommaActionPerformed` per il clic.
:::

## Il codice generato
Nella vista Source trovi due tipi di codice:

- le parti **in grigio**, ognuna un **blocco protetto** (*guarded block*), scritte da NetBeans: il metodo `initComponents()` che crea e dispone i componenti e le dichiarazioni dei campi. **Non si modificano a mano**: NetBeans le riscrive ogni volta che cambi il disegno;
- le parti **bianche**, tue: il costruttore, i gestori degli eventi, altri metodi.

Il codice generato ha questa forma (qui semplificata, con il layout assoluto al posto del `GroupLayout` che NetBeans usa davvero):

```java run noverify
import javax.swing.*;

public class FinestraSomma extends JFrame {

    public FinestraSomma() {
        initComponents();              // costruisce la finestra disegnata nel Design
        setLocationRelativeTo(null);   // da qui in giù è codice tuo
    }

    // <editor-fold defaultstate="collapsed" desc="Generated Code">
    private void initComponents() {
        lblA = new JLabel("Primo numero");
        txtA = new JTextField();
        lblB = new JLabel("Secondo numero");
        txtB = new JTextField();
        btnSomma = new JButton("Somma");
        lblRisultato = new JLabel(" ");

        setDefaultCloseOperation(WindowConstants.EXIT_ON_CLOSE);
        setTitle("Somma di due numeri");
        getContentPane().setLayout(null);
        lblA.setBounds(20, 20, 120, 24);         getContentPane().add(lblA);
        txtA.setBounds(150, 20, 120, 24);        getContentPane().add(txtA);
        lblB.setBounds(20, 55, 120, 24);         getContentPane().add(lblB);
        txtB.setBounds(150, 55, 120, 24);        getContentPane().add(txtB);
        btnSomma.setBounds(150, 90, 120, 28);    getContentPane().add(btnSomma);
        lblRisultato.setBounds(20, 130, 250, 24); getContentPane().add(lblRisultato);
        btnSomma.addActionListener(evt -> btnSommaActionPerformed(evt));
        setSize(310, 210);
    }// </editor-fold>

    private void btnSommaActionPerformed(java.awt.event.ActionEvent evt) {
        try {
            double a = Double.parseDouble(txtA.getText().trim().replace(',', '.'));
            double b = Double.parseDouble(txtB.getText().trim().replace(',', '.'));
            lblRisultato.setText("Risultato: " + (a + b));
        } catch (NumberFormatException e) {
            lblRisultato.setText("Scrivi due numeri validi");
        }
    }

    public static void main(String[] args) {
        try {
            UIManager.setLookAndFeel("javax.swing.plaf.nimbus.NimbusLookAndFeel");  // aspetto moderno
        } catch (Exception e) {
            // se non c'è, resta l'aspetto standard
        }
        SwingUtilities.invokeLater(() -> new FinestraSomma().setVisible(true));
    }

    // Variables declaration - do not modify
    private JLabel lblA, lblB, lblRisultato;
    private JTextField txtA, txtB;
    private JButton btnSomma;
    // End of variables declaration
}
```

> Il **look and feel** è l'aspetto grafico dei componenti Swing. NetBeans imposta *Nimbus*; si può scegliere anche quello del sistema operativo con `UIManager.getSystemLookAndFeelClassName()`.

:::run
Premi **▶ Prova nell'editor** e aggiungi un secondo pulsante `btnMedia` («Media») che scrive nell'etichetta la media dei due numeri. Esegui per controllare che si compili.
compila: btnMediaActionPerformed

```java solution
import javax.swing.*;

public class FinestraSomma extends JFrame {

    public FinestraSomma() {
        initComponents();
        setLocationRelativeTo(null);
    }

    private void initComponents() {
        txtA = new JTextField();
        txtB = new JTextField();
        btnSomma = new JButton("Somma");
        btnMedia = new JButton("Media");
        lblRisultato = new JLabel(" ");
        setDefaultCloseOperation(WindowConstants.EXIT_ON_CLOSE);
        getContentPane().setLayout(null);
        txtA.setBounds(20, 20, 120, 24);         getContentPane().add(txtA);
        txtB.setBounds(150, 20, 120, 24);        getContentPane().add(txtB);
        btnSomma.setBounds(20, 55, 120, 28);     getContentPane().add(btnSomma);
        btnMedia.setBounds(150, 55, 120, 28);    getContentPane().add(btnMedia);
        lblRisultato.setBounds(20, 95, 250, 24); getContentPane().add(lblRisultato);
        btnSomma.addActionListener(evt -> btnSommaActionPerformed(evt));
        btnMedia.addActionListener(evt -> btnMediaActionPerformed(evt));
        setSize(310, 170);
    }

    private double[] leggi() {
        double a = Double.parseDouble(txtA.getText().trim().replace(',', '.'));
        double b = Double.parseDouble(txtB.getText().trim().replace(',', '.'));
        return new double[] { a, b };
    }

    private void btnSommaActionPerformed(java.awt.event.ActionEvent evt) {
        try {
            double[] v = leggi();
            lblRisultato.setText("Risultato: " + (v[0] + v[1]));
        } catch (NumberFormatException e) {
            lblRisultato.setText("Scrivi due numeri validi");
        }
    }

    private void btnMediaActionPerformed(java.awt.event.ActionEvent evt) {
        try {
            double[] v = leggi();
            lblRisultato.setText("Media: " + (v[0] + v[1]) / 2);
        } catch (NumberFormatException e) {
            lblRisultato.setText("Scrivi due numeri validi");
        }
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new FinestraSomma().setVisible(true));
    }

    private JLabel lblRisultato;
    private JTextField txtA, txtB;
    private JButton btnSomma, btnMedia;
}
```
:::

:::lessico
- **Codice generato** (generated code): le istruzioni scritte dall'IDE a partire dal disegno, come il metodo `initComponents()`.
- **Blocco protetto** (guarded block): la parte di codice generato che l'editor non permette di modificare a mano.
- **Look and feel** (look and feel): lo stile grafico con cui Swing disegna i componenti, come Nimbus o quello del sistema operativo.
- **Layout assoluto** (absolute layout, null layout): la disposizione con coordinate fisse impostate con `setBounds`, senza layout manager.
:::

## Sfida
:::sfida
La logica della finestra, senza finestra. Ogni riga dell'input contiene il testo scritto nella prima casella, un operatore scelto da un elenco a discesa (`+`, `-`, `x`, `:`) e il testo della seconda casella, separati da `|` (le caselle possono contenere spazi, virgole o niente). Per ogni riga stampa il testo dell'etichetta del risultato: `Risultato: valore` con 2 decimali e la virgola (`Locale.ITALY`), oppure `Casella 1 vuota`, `Casella 2 non valida`, `Divisione per zero`. Leggi fino a `fine`.

```java starter
import java.util.Locale;
import java.util.Scanner;

public class Main {
    static String calcola(String t1, String op, String t2) {
        return "";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            String[] p = riga.split("\\|", -1);
            System.out.println(calcola(p[0], p[1], p[2]));
            riga = in.nextLine();
        }
    }
}
```

```test
12|+|3,5
 7 |x|2
10|:|0
|+|4
5|-|due
1,5|:|4
fine
>>>
Risultato: 15,50
Risultato: 14,00
Divisione per zero
Casella 1 vuota
Casella 2 non valida
Risultato: 0,38
```

```test
-2|-|-3
fine
>>>
Risultato: 1,00
```

hint: Per ogni casella: `trim()`, se è vuota restituisci `Casella N vuota`, altrimenti `Double.parseDouble(t.replace(',', '.'))` in un try che restituisce `Casella N non valida`.
hint: Il risultato: `String.format(Locale.ITALY, "Risultato: %.2f", r)`.

```java solution
import java.util.Locale;
import java.util.Scanner;

public class Main {
    static Double numero(String t) {
        try {
            return Double.parseDouble(t.trim().replace(',', '.'));
        } catch (NumberFormatException e) {
            return null;
        }
    }

    static String calcola(String t1, String op, String t2) {
        if (t1.isBlank()) return "Casella 1 vuota";
        Double a = numero(t1);
        if (a == null) return "Casella 1 non valida";
        if (t2.isBlank()) return "Casella 2 vuota";
        Double b = numero(t2);
        if (b == null) return "Casella 2 non valida";
        double r;
        switch (op.trim()) {
            case "+" -> r = a + b;
            case "-" -> r = a - b;
            case "x" -> r = a * b;
            default -> {
                if (b == 0) return "Divisione per zero";
                r = a / b;
            }
        }
        return String.format(Locale.ITALY, "Risultato: %.2f", r);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            String[] p = riga.split("\\|", -1);
            System.out.println(calcola(p[0], p[1], p[2]));
            riga = in.nextLine();
        }
    }
}
```
:::

:::recap
- NetBeans ha un editor visuale: Design e Source, Palette, Navigator, Properties (con la scheda Events).
- Si trascinano i componenti, si cambiano i testi e si danno nomi significativi alle variabili.
- Doppio clic su un pulsante: NetBeans crea il gestore `…ActionPerformed`, dove scrivi il codice.
- Il codice generato (initComponents, dichiarazioni) non si modifica a mano.
- Il look and feel decide l'aspetto grafico dei componenti.
:::
