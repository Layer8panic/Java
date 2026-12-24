---
id: c5-dialoghi
title: Le finestre di dialogo
goal: Usare JOptionPane per messaggi, conferme e richieste di dati, creare un JDialog e scegliere file con JFileChooser.
minutes: 20
---

## JOptionPane: i dialoghi pronti
Una **finestra di dialogo** è una piccola finestra che si apre sopra quella principale per comunicare qualcosa o chiedere una risposta. La classe `JOptionPane` ne offre di pronte con un solo metodo statico:

| Metodo | Mostra | Restituisce |
|---|---|---|
| `showMessageDialog(padre, messaggio, titolo, tipo)` | un messaggio con il pulsante OK | niente |
| `showConfirmDialog(padre, domanda, titolo, opzioni)` | una domanda con Sì / No / Annulla | `YES_OPTION` (0), `NO_OPTION` (1), `CANCEL_OPTION` (2), `CLOSED_OPTION` (-1) |
| `showInputDialog(padre, domanda)` | una casella di testo | il testo scritto, oppure `null` se l'utente annulla |
| `showOptionDialog(…)` | pulsanti con testi scelti da te | l'indice del pulsante premuto |

Il numero che ti restituisce una domanda si chiama **valore di ritorno del dialogo**: con `showConfirmDialog` lo confronti con `JOptionPane.YES_OPTION` per sapere se l'utente ha risposto Sì.

Il **tipo** del messaggio sceglie l'icona: `ERROR_MESSAGE`, `WARNING_MESSAGE`, `INFORMATION_MESSAGE`, `QUESTION_MESSAGE`, `PLAIN_MESSAGE` (nessuna icona). Al posto dell'icona standard si può passare un'immagine con `new ImageIcon("roma.jpg")`.

```java run noverify
import javax.swing.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            String nome;
            do {                                                   // input obbligatorio
                nome = JOptionPane.showInputDialog(null, "Come ti chiami?");
                if (nome == null) {                                // ha premuto Annulla o chiuso
                    int r = JOptionPane.showConfirmDialog(null, "Vuoi uscire?", "Conferma", JOptionPane.YES_NO_OPTION);
                    if (r == JOptionPane.YES_OPTION) return;
                    nome = "";
                } else if (nome.isBlank()) {
                    JOptionPane.showMessageDialog(null, "Il nome è obbligatorio", "Attenzione", JOptionPane.WARNING_MESSAGE);
                }
            } while (nome.isBlank());

            String[] citta = { "Roma", "Milano", "Napoli" };
            int scelta = JOptionPane.showOptionDialog(null, "Quale città vuoi vedere?", "Fotografie",
                    JOptionPane.DEFAULT_OPTION, JOptionPane.QUESTION_MESSAGE, null, citta, citta[0]);
            if (scelta >= 0) {
                JOptionPane.showMessageDialog(null, "Ciao " + nome.trim() + ", ecco " + citta[scelta],
                        citta[scelta], JOptionPane.INFORMATION_MESSAGE, new ImageIcon(citta[scelta].toLowerCase() + ".jpg"));
            }
        });
    }
}
```

> Il primo parametro è la **finestra padre**: il dialogo si apre centrato su di lei. Con `null` si apre al centro dello schermo.

:::quiz
? Che cosa restituisce `showInputDialog` se l'utente preme Annulla?
- Una stringa vuota
+ null
- -1
> Per questo il risultato va controllato con `if (testo == null)` prima di usarlo, altrimenti arriva una NullPointerException.
:::

:::run
Premi **▶ Prova nell'editor** e aggiungi, prima della scelta della città, una domanda `showConfirmDialog` «Vuoi vedere le fotografie?»: se la risposta non è `YES_OPTION` il programma termina con `return`. Esegui per controllare che si compili.
compila: Vuoi vedere le fotografie?

```java solution
import javax.swing.*;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            String nome;
            do {
                nome = JOptionPane.showInputDialog(null, "Come ti chiami?");
                if (nome == null) {
                    int r = JOptionPane.showConfirmDialog(null, "Vuoi uscire?", "Conferma", JOptionPane.YES_NO_OPTION);
                    if (r == JOptionPane.YES_OPTION) return;
                    nome = "";
                } else if (nome.isBlank()) {
                    JOptionPane.showMessageDialog(null, "Il nome è obbligatorio", "Attenzione", JOptionPane.WARNING_MESSAGE);
                }
            } while (nome.isBlank());

            int vuole = JOptionPane.showConfirmDialog(null, "Vuoi vedere le fotografie?", "Fotografie", JOptionPane.YES_NO_OPTION);
            if (vuole != JOptionPane.YES_OPTION) return;

            String[] citta = { "Roma", "Milano", "Napoli" };
            int scelta = JOptionPane.showOptionDialog(null, "Quale città vuoi vedere?", "Fotografie",
                    JOptionPane.DEFAULT_OPTION, JOptionPane.QUESTION_MESSAGE, null, citta, citta[0]);
            if (scelta >= 0) {
                JOptionPane.showMessageDialog(null, "Ciao " + nome.trim() + ", ecco " + citta[scelta]);
            }
        });
    }
}
```
:::

:::lessico
- **Finestra di dialogo** (dialog box): una piccola finestra che si apre per mostrare un messaggio o chiedere una risposta.
- **Finestra padre** (parent window, owner): la finestra a cui il dialogo appartiene e su cui si centra.
- **Valore di ritorno del dialogo** (return option): la costante che dice quale pulsante ha premuto l'utente, come `YES_OPTION`.
:::

## JDialog, JFileChooser e JColorChooser
Per dialoghi con più campi si crea un **`JDialog`**, che si costruisce come un `JFrame` (componenti, layout, `pack`, `setVisible`). L'ultimo parametro del costruttore dice se è modale:

- un **dialogo modale** (`true`) blocca la finestra principale finché non si chiude: il codice si ferma su `setVisible(true)` e continua solo dopo la chiusura. Si usa per chiedere dati indispensabili;
- un **dialogo non modale** (`false`) lascia lavorare anche nella finestra principale, come una tavolozza degli strumenti.

Per i compiti più comuni Swing ha dialoghi già pronti: il **selettore di file** `JFileChooser` per scegliere un file da aprire o dove salvare, `JColorChooser` per scegliere un colore.

```java run noverify
import javax.swing.*;
import java.awt.*;
import java.io.File;

public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame f = new JFrame("Editor");
            f.setSize(400, 300);
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            f.setVisible(true);

            JFileChooser scelta = new JFileChooser();
            scelta.setFileFilter(new javax.swing.filechooser.FileNameExtensionFilter("File di testo", "txt"));
            if (scelta.showOpenDialog(f) == JFileChooser.APPROVE_OPTION) {
                File file = scelta.getSelectedFile();
                JOptionPane.showMessageDialog(f, "Hai scelto " + file.getName());
            }

            Color c = JColorChooser.showDialog(f, "Colore dello sfondo", Color.WHITE);
            if (c != null) f.getContentPane().setBackground(c);

            JDialog info = new JDialog(f, "Informazioni", true);      // true = modale
            info.add(new JLabel("Editor versione 1.0", SwingConstants.CENTER));
            info.setSize(220, 100);
            info.setLocationRelativeTo(f);
            info.setVisible(true);                                     // qui il codice si ferma fino alla chiusura
            System.out.println("Dialogo chiuso");
        });
    }
}
```

:::quiz
? `info` è un dialogo modale. Quando viene stampato `Dialogo chiuso`?
- Subito, mentre il dialogo è ancora aperto
  ! Succederebbe con un dialogo non modale.
+ Quando l'utente chiude il dialogo
- Quando si chiude la finestra principale
> Con un dialogo modale il codice resta fermo su `setVisible(true)`: la riga dopo aspetta la chiusura.
:::

:::lessico
- **JDialog** (JDialog): la classe Swing per creare finestre di dialogo personalizzate, modali o no.
- **Dialogo modale** (modal dialog): un dialogo che blocca la finestra principale finché non viene chiuso.
- **Dialogo non modale** (modeless dialog): un dialogo che lascia usare anche la finestra principale mentre resta aperto.
- **Selettore di file** (file chooser): il dialogo standard per scegliere un file da aprire o il nome con cui salvare.
:::

## Sfida
:::sfida
La logica di un **dialogo di registrazione** con dati obbligatori. Il programma chiede nome, età ed email, in quest'ordine; le risposte dell'utente arrivano una per riga, e la riga `ANNULLA` significa che l'utente ha premuto Annulla (`showInputDialog` restituirebbe `null`). Regole:

- risposta vuota → stampa `Avviso: campo obbligatorio` e richiedi lo stesso campo;
- età non numerica o fuori da 1..120 → `Avviso: età non valida` e richiedi;
- email senza `@` → `Avviso: email non valida` e richiedi;
- `ANNULLA` → chiedi conferma; la riga successiva è la risposta al dialogo di conferma: `SI` termina con `Registrazione annullata`, `NO` richiede lo stesso campo.

Se tutto va bene stampa `Registrato: nome, età anni, email`. Ogni richiesta stampa prima la domanda (`Nome?`, `Età?`, `Email?`, `Vuoi annullare?`).

```java starter
import java.util.Scanner;

public class Main {
    static Scanner in = new Scanner(System.in);

    // restituisce la risposta dell'utente, oppure null se ha premuto Annulla
    static String chiedi(String domanda) {
        System.out.println(domanda);
        String r = in.nextLine();
        return r.equals("ANNULLA") ? null : r;
    }

    public static void main(String[] args) {
        // scrivi qui
    }
}
```

```test
Ada
ANNULLA
NO
sedici
16
ada.it
ada@scuola.it
>>>
Nome?
Età?
Vuoi annullare?
Età?
Avviso: età non valida
Età?
Email?
Avviso: email non valida
Email?
Registrato: Ada, 16 anni, ada@scuola.it
```

```test

Bob
ANNULLA
SI
>>>
Nome?
Avviso: campo obbligatorio
Nome?
Età?
Vuoi annullare?
Registrazione annullata
```

hint: Scrivi un metodo `static String campo(String domanda)` con un ciclo: chiama `chiedi`; se è `null` chiedi `Vuoi annullare?` e, se la risposta è `SI`, restituisci `null`; se è vuota stampa l'avviso e ripeti.
hint: Nel main: per l'età e l'email ripeti finché il valore non è valido, controllando ogni volta che `campo` non abbia restituito `null` (annullamento).

```java solution
import java.util.Scanner;

public class Main {
    static Scanner in = new Scanner(System.in);

    static String chiedi(String domanda) {
        System.out.println(domanda);
        String r = in.nextLine();
        return r.equals("ANNULLA") ? null : r;
    }

    // chiede un campo obbligatorio; null se l'utente conferma l'annullamento
    static String campo(String domanda) {
        while (true) {
            String r = chiedi(domanda);
            if (r == null) {
                String conferma = chiedi("Vuoi annullare?");
                if ("SI".equals(conferma)) return null;
                continue;
            }
            if (r.isBlank()) {
                System.out.println("Avviso: campo obbligatorio");
                continue;
            }
            return r.trim();
        }
    }

    public static void main(String[] args) {
        String nome = campo("Nome?");
        if (nome == null) { System.out.println("Registrazione annullata"); return; }
        int eta;
        while (true) {
            String t = campo("Età?");
            if (t == null) { System.out.println("Registrazione annullata"); return; }
            try {
                eta = Integer.parseInt(t);
                if (eta >= 1 && eta <= 120) break;
            } catch (NumberFormatException e) {
                // non è un numero
            }
            System.out.println("Avviso: età non valida");
        }
        String email;
        while (true) {
            email = campo("Email?");
            if (email == null) { System.out.println("Registrazione annullata"); return; }
            if (email.contains("@")) break;
            System.out.println("Avviso: email non valida");
        }
        System.out.println("Registrato: " + nome + ", " + eta + " anni, " + email);
    }
}
```
:::

:::recap
- JOptionPane: showMessageDialog, showConfirmDialog (YES_OPTION, NO_OPTION…), showInputDialog (null se annulla), showOptionDialog.
- Il tipo del messaggio sceglie l'icona; si può usare un'immagine con ImageIcon.
- JDialog per dialoghi personalizzati: modale (blocca la finestra principale) o non modale.
- JFileChooser e JColorChooser sono dialoghi pronti per scegliere file e colori.
- Controlla sempre il valore restituito: l'utente può annullare.
:::
