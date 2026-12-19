---
id: c6-07
title: Progetto finale: la biblioteca
goal: Unire oggetti, collezioni, eccezioni, file, DAO e generazione di HTML in un'applicazione a strati.
minutes: 30
---

## Il progetto
È un'**architettura a strati**: il dominio (libri, utenti, prestiti), l'accesso ai dati (il DAO), il **livello di servizio** con le **regole di business** (al massimo tre prestiti per utente, un libro prestato non si presta di nuovo) e la presentazione, che alla fine produce un **report** dei prestiti.

L'ultimo progetto mette insieme quasi tutto il percorso: la gestione dei **prestiti** di una biblioteca scolastica, organizzata a **strati** come un'applicazione professionale.

```text
 ┌──────────────────────────────┐
 │ presentazione                │  comandi da console oggi, servlet + JSP o app domani
 ├──────────────────────────────┤
 │ servizio  (BibliotecaService) │  regole: un libro alla volta, massimo 3 prestiti a testa
 ├──────────────────────────────┤
 │ accesso ai dati  (DAO)        │  in memoria oggi, JDBC domani
 └──────────────────────────────┘
```

Ogni strato parla solo con quello sotto. Le regole stanno nel **servizio**: se domani la presentazione diventa una pagina web, le regole non si riscrivono.

## Il servizio
```java run
import java.util.*;

class PrestitoException extends Exception {
    PrestitoException(String m) { super(m); }
}

record Libro(String codice, String titolo) { }

class BibliotecaService {
    static final int MAX_PRESTITI = 3;
    private final Map<String, Libro> catalogo = new TreeMap<>();
    private final Map<String, String> prestiti = new HashMap<>();          // codice libro → studente

    void aggiungi(Libro l) { catalogo.put(l.codice(), l); }

    void presta(String codice, String studente) throws PrestitoException {
        if (!catalogo.containsKey(codice)) throw new PrestitoException("libro " + codice + " inesistente");
        if (prestiti.containsKey(codice)) throw new PrestitoException("libro " + codice + " già in prestito a " + prestiti.get(codice));
        long n = prestiti.values().stream().filter(studente::equals).count();
        if (n >= MAX_PRESTITI) throw new PrestitoException(studente + " ha già " + MAX_PRESTITI + " libri");
        prestiti.put(codice, studente);
    }

    void restituisci(String codice) throws PrestitoException {
        if (prestiti.remove(codice) == null) throw new PrestitoException("libro " + codice + " non era in prestito");
    }

    List<Libro> disponibili() {
        List<Libro> r = new ArrayList<>();
        for (Libro l : catalogo.values()) if (!prestiti.containsKey(l.codice())) r.add(l);
        return r;
    }
}

public class Main {
    public static void main(String[] args) {
        BibliotecaService b = new BibliotecaService();
        b.aggiungi(new Libro("L1", "Il barone rampante"));
        b.aggiungi(new Libro("L2", "I promessi sposi"));
        String[][] operazioni = { { "L1", "Ada" }, { "L1", "Bob" }, { "L9", "Bob" }, { "L2", "Bob" } };
        for (String[] op : operazioni) {
            try {
                b.presta(op[0], op[1]);
                System.out.println("Prestato " + op[0] + " a " + op[1]);
            } catch (PrestitoException e) {
                System.out.println("Rifiutato: " + e.getMessage());
            }
        }
        System.out.println("Disponibili: " + b.disponibili().size());
    }
}
```

```output
Prestato L1 a Ada
Rifiutato: libro L1 già in prestito a Ada
Rifiutato: libro L9 inesistente
Prestato L2 a Bob
Disponibili: 0
```

:::quiz
? Dove va il controllo «massimo 3 prestiti per studente»?
- Nella servlet o nella console
+ Nel servizio
- Nel DAO, dentro la query
> È una regola del dominio: sta nel servizio, così vale per ogni interfaccia.
:::

:::run
Premi **▶ Prova nell'editor**, aggiungi un terzo libro `L3` e fai restituire `L1` ad Ada prima di stampare i disponibili.
expect: Disponibili: 2

```java solution
import java.util.*;

class PrestitoException extends Exception {
    PrestitoException(String m) { super(m); }
}

record Libro(String codice, String titolo) { }

class BibliotecaService {
    static final int MAX_PRESTITI = 3;
    private final Map<String, Libro> catalogo = new TreeMap<>();
    private final Map<String, String> prestiti = new HashMap<>();

    void aggiungi(Libro l) { catalogo.put(l.codice(), l); }

    void presta(String codice, String studente) throws PrestitoException {
        if (!catalogo.containsKey(codice)) throw new PrestitoException("libro " + codice + " inesistente");
        if (prestiti.containsKey(codice)) throw new PrestitoException("libro " + codice + " già in prestito a " + prestiti.get(codice));
        long n = prestiti.values().stream().filter(studente::equals).count();
        if (n >= MAX_PRESTITI) throw new PrestitoException(studente + " ha già " + MAX_PRESTITI + " libri");
        prestiti.put(codice, studente);
    }

    void restituisci(String codice) throws PrestitoException {
        if (prestiti.remove(codice) == null) throw new PrestitoException("libro " + codice + " non era in prestito");
    }

    List<Libro> disponibili() {
        List<Libro> r = new ArrayList<>();
        for (Libro l : catalogo.values()) if (!prestiti.containsKey(l.codice())) r.add(l);
        return r;
    }
}

public class Main {
    public static void main(String[] args) throws PrestitoException {
        BibliotecaService b = new BibliotecaService();
        b.aggiungi(new Libro("L1", "Il barone rampante"));
        b.aggiungi(new Libro("L2", "I promessi sposi"));
        b.aggiungi(new Libro("L3", "Le città invisibili"));
        b.presta("L1", "Ada");
        b.presta("L2", "Bob");
        b.restituisci("L1");
        System.out.println("Disponibili: " + b.disponibili().size());
    }
}
```
:::

:::lessico
- **Architettura a strati** (layered architecture): la divisione dell'applicazione in livelli: dominio, accesso ai dati, servizio e presentazione.
- **Livello di servizio** (service layer): la parte che contiene le regole dell'applicazione, come i limiti sui prestiti.
- **Regola di business** (business rule): un vincolo del problema reale che il programma deve rispettare.
- **Report** (report): un documento generato dal programma che riassume i dati, per esempio in HTML.
:::

## Sfida
:::sfida
Completa il progetto. Il programma legge prima il catalogo (`codice;titolo`, fino a `---`), poi i comandi fino a `fine`:

- `presta CODICE STUDENTE` → `OK` oppure `Rifiutato: …` (stesse regole e messaggi del servizio, massimo 3 libri a testa)
- `restituisci CODICE` → `OK` oppure `Rifiutato: libro X non era in prestito`
- `report` → una **tabella HTML** con una riga per libro in ordine di codice: `<tr><td>codice</td><td>titolo</td><td>stato</td></tr>`, dove stato è `disponibile` o `prestato a NOME`; il titolo passa dall'escape HTML. La tabella è tra `<table>` e `</table>`, una riga ciascuno.
- `salva` → scrive i prestiti in corso nel file `prestiti.csv` (`codice;studente`, in ordine di codice) e stampa `Salvati N prestiti`; `azzera` cancella i prestiti in memoria; `carica` li rilegge dal file e stampa `Caricati N prestiti`.

```java starter
import java.io.*;
import java.util.*;

class PrestitoException extends Exception {
    PrestitoException(String m) { super(m); }
}

public class Main {
    static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        Map<String, String> catalogo = new TreeMap<>();        // codice → titolo
        Map<String, String> prestiti = new TreeMap<>();        // codice → studente
        String r = in.nextLine();
        while (!r.equals("---")) {
            String[] p = r.split(";", 2);
            catalogo.put(p[0].trim(), p[1].trim());
            r = in.nextLine();
        }
        r = in.nextLine();
        while (!r.equals("fine")) {
            String[] c = r.trim().split("\\s+");
            // esegui il comando
            r = in.nextLine();
        }
    }
}
```

```test
L2;I promessi sposi
L1;Il <b>barone</b> rampante
L3;Marcovaldo & co
L4;Il sentiero dei nidi di ragno
---
presta L1 Ada
presta L1 Bob
presta L2 Ada
presta L3 Ada
presta L4 Ada
presta L9 Bob
restituisci L4
salva
azzera
restituisci L1
carica
report
fine
>>>
OK
Rifiutato: libro L1 già in prestito a Ada
OK
OK
Rifiutato: Ada ha già 3 libri
Rifiutato: libro L9 inesistente
Rifiutato: libro L4 non era in prestito
Salvati 3 prestiti
Rifiutato: libro L1 non era in prestito
Caricati 3 prestiti
<table>
<tr><td>L1</td><td>Il &lt;b&gt;barone&lt;/b&gt; rampante</td><td>prestato a Ada</td></tr>
<tr><td>L2</td><td>I promessi sposi</td><td>prestato a Ada</td></tr>
<tr><td>L3</td><td>Marcovaldo &amp; co</td><td>prestato a Ada</td></tr>
<tr><td>L4</td><td>Il sentiero dei nidi di ragno</td><td>disponibile</td></tr>
</table>
```

```test
L1;Libro
---
presta L1 Ada
restituisci L1
report
fine
>>>
OK
OK
<table>
<tr><td>L1</td><td>Libro</td><td>disponibile</td></tr>
</table>
```

hint: Scrivi i metodi `presta` e `restituisci` che lanciano `PrestitoException` come nel servizio dell'esempio; nel ciclo dei comandi un solo `try`/`catch (PrestitoException e)` stampa `Rifiutato: …`.
hint: Per salvare: `try (PrintWriter out = new PrintWriter(new FileWriter("prestiti.csv"))) { for (var e : prestiti.entrySet()) out.println(e.getKey() + ";" + e.getValue()); }`

```java solution
import java.io.*;
import java.util.*;

class PrestitoException extends Exception {
    PrestitoException(String m) { super(m); }
}

public class Main {
    static final int MAX_PRESTITI = 3;
    static final Map<String, String> catalogo = new TreeMap<>();
    static final Map<String, String> prestiti = new TreeMap<>();

    static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    static void presta(String codice, String studente) throws PrestitoException {
        if (!catalogo.containsKey(codice)) throw new PrestitoException("libro " + codice + " inesistente");
        if (prestiti.containsKey(codice)) throw new PrestitoException("libro " + codice + " già in prestito a " + prestiti.get(codice));
        long n = prestiti.values().stream().filter(studente::equals).count();
        if (n >= MAX_PRESTITI) throw new PrestitoException(studente + " ha già " + MAX_PRESTITI + " libri");
        prestiti.put(codice, studente);
    }

    static void restituisci(String codice) throws PrestitoException {
        if (prestiti.remove(codice) == null) throw new PrestitoException("libro " + codice + " non era in prestito");
    }

    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        String r = in.nextLine();
        while (!r.equals("---")) {
            String[] p = r.split(";", 2);
            catalogo.put(p[0].trim(), p[1].trim());
            r = in.nextLine();
        }
        r = in.nextLine();
        while (!r.equals("fine")) {
            String[] c = r.trim().split("\\s+");
            try {
                switch (c[0]) {
                    case "presta" -> {
                        if (c.length < 3) throw new PrestitoException("mancano libro o studente");
                        presta(c[1], c[2]);
                        System.out.println("OK");
                    }
                    case "restituisci" -> {
                        if (c.length < 2) throw new PrestitoException("manca il libro");
                        restituisci(c[1]);
                        System.out.println("OK");
                    }
                    case "report" -> {
                        System.out.println("<table>");
                        for (Map.Entry<String, String> e : catalogo.entrySet()) {
                            String chi = prestiti.get(e.getKey());
                            System.out.println("<tr><td>" + e.getKey() + "</td><td>" + escapeHtml(e.getValue()) + "</td><td>"
                                    + (chi == null ? "disponibile" : "prestato a " + escapeHtml(chi)) + "</td></tr>");
                        }
                        System.out.println("</table>");
                    }
                    case "salva" -> {
                        try (PrintWriter out = new PrintWriter(new FileWriter("prestiti.csv"))) {
                            for (Map.Entry<String, String> e : prestiti.entrySet()) out.println(e.getKey() + ";" + e.getValue());
                        }
                        System.out.println("Salvati " + prestiti.size() + " prestiti");
                    }
                    case "azzera" -> prestiti.clear();
                    case "carica" -> {
                        int n = 0;
                        try (BufferedReader f = new BufferedReader(new FileReader("prestiti.csv"))) {
                            String riga;
                            while ((riga = f.readLine()) != null) {
                                String[] p = riga.split(";", 2);
                                if (p.length == 2 && catalogo.containsKey(p[0])) {
                                    prestiti.put(p[0], p[1]);
                                    n++;
                                }
                            }
                        }
                        System.out.println("Caricati " + n + " prestiti");
                    }
                    default -> System.out.println("Comando sconosciuto: " + c[0]);
                }
            } catch (PrestitoException e) {
                System.out.println("Rifiutato: " + e.getMessage());
            } catch (FileNotFoundException e) {
                System.out.println("Nessun file di prestiti salvato");
            }
            r = in.nextLine();
        }
    }
}
```
:::

:::recap
- Un'applicazione a strati: presentazione, servizio (regole), accesso ai dati (DAO).
- Le regole del dominio stanno nel servizio e si segnalano con eccezioni dedicate.
- I dati si salvano e si ricaricano da file (o da un database con JDBC).
- Ciò che finisce in una pagina HTML passa sempre dall'escape.
- Hai completato il percorso: ora puoi costruire programmi Java veri, dalla console al web.
:::
