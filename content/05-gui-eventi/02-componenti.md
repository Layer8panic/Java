---
id: c5-02
title: I componenti Swing
goal: Usare etichette, pulsanti, caselle di testo, caselle di spunta, pulsanti di opzione, liste ed elenchi a discesa.
minutes: 20
---

## I componenti più usati
Ogni **componente** è un oggetto con i suoi metodi. Quelli che userai di più:

- l'**etichetta**, `JLabel`: un testo fisso, che il programma cambia con `setText`;
- il pulsante, `JButton`: si attiva e disattiva con `setEnabled`;
- la **casella di testo**, `JTextField`, per una riga (`getText` per leggere); `JPasswordField` nasconde i caratteri; `JTextArea` contiene più righe;
- la **casella di spunta**, `JCheckBox`, per un sì o un no: `isSelected()`;
- i pulsanti di opzione, `JRadioButton`, per scegliere una sola voce: vanno messi in un **gruppo di pulsanti di opzione** (`ButtonGroup`), che spegne gli altri quando ne accendi uno;
- la **casella combinata**, `JComboBox`, un elenco a discesa: `getSelectedItem()` dice la voce scelta.

:::quiz
? Due JRadioButton «Sì» e «No» si possono selezionare entrambi. Che cosa manca?
- setSelected(false) su uno dei due
+ Aggiungerli allo stesso ButtonGroup
- Metterli nello stesso JPanel
> Il ButtonGroup rende le scelte esclusive: selezionarne uno deseleziona gli altri.
:::

## Un modulo di iscrizione
```java run noverify
import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JTextField nome = new JTextField(15);
            JPasswordField password = new JPasswordField(15);
            JCheckBox newsletter = new JCheckBox("Ricevi la newsletter");
            JRadioButton studente = new JRadioButton("Studente", true);
            JRadioButton docente = new JRadioButton("Docente");
            ButtonGroup ruolo = new ButtonGroup();      // un solo pulsante del gruppo resta selezionato
            ruolo.add(studente);
            ruolo.add(docente);
            JComboBox<String> classe = new JComboBox<>(new String[] { "3A", "3B", "4A", "4B" });
            JButton invia = new JButton("Iscriviti");

            JPanel p = new JPanel(new GridLayout(0, 2, 6, 6));   // righe automatiche, 2 colonne
            p.add(new JLabel("Nome:"));       p.add(nome);
            p.add(new JLabel("Password:"));   p.add(password);
            p.add(studente);                  p.add(docente);
            p.add(new JLabel("Classe:"));     p.add(classe);
            p.add(newsletter);                p.add(invia);

            invia.addActionListener(e -> {
                String messaggio = "Benvenuto " + nome.getText()
                        + " (" + (studente.isSelected() ? "studente" : "docente")
                        + ", " + classe.getSelectedItem() + ")"
                        + (newsletter.isSelected() ? ", iscritto alla newsletter" : "");
                JOptionPane.showMessageDialog(p, messaggio);
            });

            JFrame f = new JFrame("Iscrizione");
            p.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
            f.add(p);
            f.pack();
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```

> `JPasswordField.getPassword()` restituisce un `char[]` e non una `String` di proposito: un array si può cancellare dalla memoria dopo l'uso (`Arrays.fill(pw, ' ')`), una stringa resta finché non passa il garbage collector.

:::run
Premi **▶ Prova nell'editor** e aggiungi la classe `5A` all'elenco a discesa e una casella di spunta `Accetto il regolamento`. Esegui per controllare che si compili.
compila: "Accetto il regolamento"

```java solution
import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JTextField nome = new JTextField(15);
            JPasswordField password = new JPasswordField(15);
            JCheckBox newsletter = new JCheckBox("Ricevi la newsletter");
            JCheckBox regolamento = new JCheckBox("Accetto il regolamento");
            JRadioButton studente = new JRadioButton("Studente", true);
            JRadioButton docente = new JRadioButton("Docente");
            ButtonGroup ruolo = new ButtonGroup();
            ruolo.add(studente);
            ruolo.add(docente);
            JComboBox<String> classe = new JComboBox<>(new String[] { "3A", "3B", "4A", "4B", "5A" });
            JButton invia = new JButton("Iscriviti");

            JPanel p = new JPanel(new GridLayout(0, 2, 6, 6));
            p.add(new JLabel("Nome:"));       p.add(nome);
            p.add(new JLabel("Password:"));   p.add(password);
            p.add(studente);                  p.add(docente);
            p.add(new JLabel("Classe:"));     p.add(classe);
            p.add(newsletter);                p.add(regolamento);
            p.add(new JLabel());              p.add(invia);

            JFrame f = new JFrame("Iscrizione");
            f.add(p);
            f.pack();
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);
        });
    }
}
```
:::

## Leggere i dati in modo sicuro
In una GUI l'utente può scrivere qualunque cosa. La regola: **mai fidarsi** del testo di un `JTextField`. Si toglie lo spazio con `trim()`, si controlla che non sia vuoto e si converte dentro un `try`:

```java
try {
    int eta = Integer.parseInt(campoEta.getText().trim());
    if (eta < 0 || eta > 120) throw new NumberFormatException();
    etichetta.setText("Età registrata: " + eta);
} catch (NumberFormatException ex) {
    JOptionPane.showMessageDialog(finestra, "Inserisci un'età valida", "Errore", JOptionPane.ERROR_MESSAGE);
    campoEta.requestFocus();      // riporta il cursore nel campo sbagliato
}
```

:::quiz
? L'utente scrive ` 16 `, con due spazi, e il programma chiama subito `Integer.parseInt(campo.getText())`. Che cosa succede?
- L'età diventa 16
  ! `Integer.parseInt` accetta solo cifre (e il segno): basta uno spazio per farlo fallire.
+ Parte una `NumberFormatException`: gli spazi vanno tolti prima, con `trim()`
- Swing toglie gli spazi da solo
> È l'errore più comune con i moduli: il testo sembra giusto, ma lo spazio non si vede.
:::

:::lessico
- **Componente** (component, widget): un elemento dell'interfaccia grafica, come un'etichetta, una casella o un pulsante.
- **Etichetta** (label): il componente che mostra un testo non modificabile dall'utente.
- **Casella di testo** (text field): il componente in cui l'utente scrive una riga di testo.
- **Casella di spunta** (check box): il componente che l'utente può selezionare o deselezionare.
- **Gruppo di pulsanti di opzione** (button group, radio buttons): un insieme di opzioni tra cui se ne può scegliere una sola.
- **Casella combinata** (combo box): il componente con un elenco a discesa da cui scegliere un valore.
:::

## Sfida
:::sfida
Dietro ogni modulo c'è il codice che **controlla** i dati. Scrivi il metodo `static List<String> valida(String nome, String email, String eta, boolean regolamento)` che restituisce l'elenco degli errori: `Nome obbligatorio` (vuoto o solo spazi), `Email non valida` (deve contenere una `@` non all'inizio e un punto dopo la `@`), `Età non valida` (non numero o fuori da 14..99), `Devi accettare il regolamento`. Il main legge i moduli (4 righe ciascuno, la quarta è `si` o `no`) fino a `fine` e stampa `Modulo N: OK` oppure gli errori.

```java starter
import java.util.*;

public class Main {
    static List<String> valida(String nome, String email, String eta, boolean regolamento) {
        List<String> errori = new ArrayList<>();
        // controlla i quattro campi
        return errori;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = 0;
        String nome = in.nextLine();
        while (!nome.equals("fine")) {
            String email = in.nextLine();
            String eta = in.nextLine();
            boolean reg = in.nextLine().trim().equals("si");
            n++;
            List<String> e = valida(nome, email, eta, reg);
            if (e.isEmpty()) {
                System.out.println("Modulo " + n + ": OK");
            } else {
                System.out.println("Modulo " + n + ": " + String.join(", ", e));
            }
            nome = in.nextLine();
        }
    }
}
```

```test
Ada
ada@scuola.it
16
si
  
@scuola.it
dodici
no
Bob
bob@scuola
120
si
fine
>>>
Modulo 1: OK
Modulo 2: Nome obbligatorio, Email non valida, Età non valida, Devi accettare il regolamento
Modulo 3: Email non valida, Età non valida
```

```test
Cleo
c@x.y
 14 
si
fine
>>>
Modulo 1: OK
```

hint: Email: `int at = email.indexOf('@');` valida se `at > 0 && email.indexOf('.', at) > at + 1`.
hint: Età: `Integer.parseInt(eta.trim())` dentro un try; nel catch aggiungi l'errore.

```java solution
import java.util.*;

public class Main {
    static List<String> valida(String nome, String email, String eta, boolean regolamento) {
        List<String> errori = new ArrayList<>();
        if (nome.isBlank()) errori.add("Nome obbligatorio");
        int at = email.indexOf('@');
        if (!(at > 0 && email.indexOf('.', at) > at + 1)) errori.add("Email non valida");
        try {
            int e = Integer.parseInt(eta.trim());
            if (e < 14 || e > 99) errori.add("Età non valida");
        } catch (NumberFormatException ex) {
            errori.add("Età non valida");
        }
        if (!regolamento) errori.add("Devi accettare il regolamento");
        return errori;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = 0;
        String nome = in.nextLine();
        while (!nome.equals("fine")) {
            String email = in.nextLine();
            String eta = in.nextLine();
            boolean reg = in.nextLine().trim().equals("si");
            n++;
            List<String> e = valida(nome, email, eta, reg);
            if (e.isEmpty()) {
                System.out.println("Modulo " + n + ": OK");
            } else {
                System.out.println("Modulo " + n + ": " + String.join(", ", e));
            }
            nome = in.nextLine();
        }
    }
}
```
:::

:::recap
- JLabel, JButton, JTextField, JPasswordField, JTextArea, JCheckBox, JRadioButton + ButtonGroup, JComboBox, JList, JOptionPane.
- getText/setText per i testi, isSelected per le scelte, getSelectedItem per gli elenchi.
- Il testo inserito dall'utente va sempre ripulito (trim) e controllato prima di usarlo.
:::
