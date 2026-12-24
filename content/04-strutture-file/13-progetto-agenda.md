---
id: c4-13
title: Progetto: agenda su file
goal: Mettere insieme classi, collezioni, eccezioni e file in un'applicazione completa.
minutes: 30
---

## Il progetto
Costruirai un'**agenda di impegni** che si salva su file e si ricarica: i dati sopravvivono alla chiusura del programma, cioè hanno **persistenza**. Il **formato di salvataggio** è una riga per impegno. Il programma ha una **separazione dei livelli**: il modello, il file, l'interfaccia. E ogni dato letto passa una **validazione** prima di essere usato. Requisiti:

- un impegno ha **data**, **ora** e **descrizione**;
- l'agenda li tiene **ordinati** per data e ora;
- si può aggiungere, cancellare, cercare per giorno, salvare in un file CSV e ricaricare;
- ogni dato sbagliato (data impossibile, ora fuori scala, file rovinato) dà un messaggio chiaro e il programma continua.

:::quiz
?* Nel file dell'agenda c'è una riga rovinata, senza l'ora. Che cosa deve fare il programma?
- Fermarsi, perché il file non è più affidabile
+ Segnalare la riga e caricare tutte le altre
- Mettere un'ora qualsiasi, per esempio 00:00
  ! Un dato inventato è peggio di uno mancante: chi usa l'agenda non se ne accorge.
> È il quarto requisito: un messaggio chiaro, e il programma continua.
:::

## Il modello
Le classi:

```text
Impegno (record, Comparable)       Agenda                           Main
 data: LocalDate                    - impegni: TreeSet<Impegno>      ciclo dei comandi
 ora: LocalTime                     + aggiungi / rimuovi / delGiorno
 descrizione: String                + salva(file) / carica(file)
 + daCsv(riga) / toCsv()
```

`LocalDate.parse` e `LocalTime.parse` lanciano `DateTimeParseException` se il testo non è una data valida: la usiamo per riconoscere i dati sbagliati, trasformandola in un'eccezione nostra, più chiara.

```java run
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.*;

class DatoNonValidoException extends Exception {
    DatoNonValidoException(String m) { super(m); }
}

record Impegno(LocalDate data, LocalTime ora, String descrizione) implements Comparable<Impegno> {
    static Impegno da(String data, String ora, String descr) throws DatoNonValidoException {
        if (descr.isBlank()) throw new DatoNonValidoException("descrizione vuota");
        try {
            return new Impegno(LocalDate.parse(data), LocalTime.parse(ora), descr.strip());
        } catch (DateTimeParseException e) {
            throw new DatoNonValidoException("data o ora non valida: " + data + " " + ora);
        }
    }

    @Override
    public int compareTo(Impegno o) {
        int c = data.compareTo(o.data);
        if (c == 0) c = ora.compareTo(o.ora);
        if (c == 0) c = descrizione.compareTo(o.descrizione);
        return c;
    }

    @Override
    public String toString() { return data + " " + ora + "  " + descrizione; }
}

public class Main {
    public static void main(String[] args) {
        Set<Impegno> agenda = new TreeSet<>();
        String[][] prove = {
            { "2026-12-20", "09:30", "Verifica di Java" },
            { "2026-12-18", "15:00", "Dentista" },
            { "2026-02-30", "10:00", "Data impossibile" },
            { "2026-12-18", "25:00", "Ora impossibile" },
            { "2026-12-18", "08:00", "Allenamento" }
        };
        for (String[] p : prove) {
            try {
                agenda.add(Impegno.da(p[0], p[1], p[2]));
            } catch (DatoNonValidoException e) {
                System.out.println("Scartato: " + e.getMessage());
            }
        }
        agenda.forEach(System.out::println);
    }
}
```

```output
Scartato: data o ora non valida: 2026-02-30 10:00
Scartato: data o ora non valida: 2026-12-18 25:00
2026-12-18 08:00  Allenamento
2026-12-18 15:00  Dentista
2026-12-20 09:30  Verifica di Java
```

:::quiz
?* Perché `compareTo` confronta anche la descrizione?
+ Perché un TreeSet scarta gli elementi che compareTo considera uguali
- Per ordinare in ordine alfabetico prima della data
- Non serve, è solo per sicurezza
> Due impegni diversi alla stessa data e ora sarebbero «uguali» per il TreeSet e il secondo non verrebbe aggiunto.
:::

:::run
Premi **▶ Prova nell'editor** e aggiungi ai dati di prova un impegno con la descrizione vuota (`"  "`): deve essere scartato con il messaggio giusto.
expect: Scartato: descrizione vuota

```java solution
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.*;

class DatoNonValidoException extends Exception {
    DatoNonValidoException(String m) { super(m); }
}

record Impegno(LocalDate data, LocalTime ora, String descrizione) implements Comparable<Impegno> {
    static Impegno da(String data, String ora, String descr) throws DatoNonValidoException {
        if (descr.isBlank()) throw new DatoNonValidoException("descrizione vuota");
        try {
            return new Impegno(LocalDate.parse(data), LocalTime.parse(ora), descr.strip());
        } catch (DateTimeParseException e) {
            throw new DatoNonValidoException("data o ora non valida: " + data + " " + ora);
        }
    }

    @Override
    public int compareTo(Impegno o) {
        int c = data.compareTo(o.data);
        if (c == 0) c = ora.compareTo(o.ora);
        if (c == 0) c = descrizione.compareTo(o.descrizione);
        return c;
    }

    @Override
    public String toString() { return data + " " + ora + "  " + descrizione; }
}

public class Main {
    public static void main(String[] args) {
        Set<Impegno> agenda = new TreeSet<>();
        String[][] prove = {
            { "2026-12-20", "09:30", "Verifica di Java" },
            { "2026-12-18", "15:00", "  " }
        };
        for (String[] p : prove) {
            try {
                agenda.add(Impegno.da(p[0], p[1], p[2]));
            } catch (DatoNonValidoException e) {
                System.out.println("Scartato: " + e.getMessage());
            }
        }
        agenda.forEach(System.out::println);
    }
}
```
:::

:::lessico
- **Persistenza** (persistence): la conservazione dei dati dopo la chiusura del programma, per esempio su file.
- **Formato di salvataggio** (file format): il modo in cui i dati sono scritti nel file, che chi li rilegge deve conoscere.
- **Separazione dei livelli** (layered architecture): la divisione del programma in parti distinte per dati, logica e interfaccia.
- **Validazione** (validation): il controllo che i dati inseriti o letti siano corretti prima di usarli.
:::

## Sfida
:::sfida
Completa l'agenda: i comandi arrivano da tastiera, uno per riga, fino a `esci`.

- `aggiungi AAAA-MM-GG HH:MM descrizione` → `Aggiunto` (o `Errore: …` con il messaggio dell'eccezione)
- `giorno AAAA-MM-GG` → gli impegni di quel giorno in ordine, oppure `Nessun impegno`
- `cancella AAAA-MM-GG HH:MM` → toglie gli impegni a quella data e ora e stampa `Cancellati: N`
- `salva` → scrive tutti gli impegni in `agenda.csv` (`data;ora;descrizione`) e stampa `Salvati: N`
- `svuota` → cancella tutti gli impegni in memoria
- `carica` → rilegge `agenda.csv` (righe rovinate: `Riga N ignorata`) e stampa `Caricati: N`
- `elenco` → tutti gli impegni
- un comando sconosciuto → `Comando sconosciuto: X`

La classe `Impegno` è già pronta: scrivi i comandi nel main.

```java starter
import java.io.*;
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.*;

class DatoNonValidoException extends Exception {
    DatoNonValidoException(String m) { super(m); }
}

record Impegno(LocalDate data, LocalTime ora, String descrizione) implements Comparable<Impegno> {
    static Impegno da(String data, String ora, String descr) throws DatoNonValidoException {
        if (descr.isBlank()) throw new DatoNonValidoException("descrizione vuota");
        try {
            return new Impegno(LocalDate.parse(data), LocalTime.parse(ora), descr.strip());
        } catch (DateTimeParseException e) {
            throw new DatoNonValidoException("data o ora non valida: " + data + " " + ora);
        }
    }

    String toCsv() { return data + ";" + ora + ";" + descrizione; }

    @Override
    public int compareTo(Impegno o) {
        int c = data.compareTo(o.data);
        if (c == 0) c = ora.compareTo(o.ora);
        if (c == 0) c = descrizione.compareTo(o.descrizione);
        return c;
    }

    @Override
    public String toString() { return data + " " + ora + "  " + descrizione; }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        TreeSet<Impegno> agenda = new TreeSet<>();
        String riga;
        while ((riga = in.readLine()) != null && !riga.equals("esci")) {
            String[] p = riga.trim().split(" ", 4);   // al massimo 4 parti: la descrizione resta intera
            // gestisci i comandi
        }
    }
}
```

```test
aggiungi 2026-12-20 09:30 Verifica di Java
aggiungi 2026-12-18 15:00 Dentista
aggiungi 2026-13-01 10:00 Mese sbagliato
aggiungi 2026-12-18 08:00
aggiungi 2026-12-18 08:00 Allenamento
giorno 2026-12-18
salva
svuota
elenco
carica
elenco
cancella 2026-12-18 15:00
giorno 2026-12-19
balla
esci
>>>
Aggiunto
Aggiunto
Errore: data o ora non valida: 2026-13-01 10:00
Errore: descrizione vuota
Aggiunto
2026-12-18 08:00  Allenamento
2026-12-18 15:00  Dentista
Salvati: 3
Caricati: 3
2026-12-18 08:00  Allenamento
2026-12-18 15:00  Dentista
2026-12-20 09:30  Verifica di Java
Cancellati: 1
Nessun impegno
Comando sconosciuto: balla
```

```test
carica
esci
>>>
File agenda.csv non trovato
```

hint: Con `split(" ", 4)` un comando senza descrizione ha solo 3 parti: passa `p.length > 3 ? p[3] : ""` a `Impegno.da`.
hint: Per `carica` e `giorno` dividi o confronta con `LocalDate.parse(...)`; `FileNotFoundException` va catturata prima di `IOException`. Per `cancella` usa `agenda.removeIf(…)`.

```java solution
import java.io.*;
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.*;

class DatoNonValidoException extends Exception {
    DatoNonValidoException(String m) { super(m); }
}

record Impegno(LocalDate data, LocalTime ora, String descrizione) implements Comparable<Impegno> {
    static Impegno da(String data, String ora, String descr) throws DatoNonValidoException {
        if (descr.isBlank()) throw new DatoNonValidoException("descrizione vuota");
        try {
            return new Impegno(LocalDate.parse(data), LocalTime.parse(ora), descr.strip());
        } catch (DateTimeParseException e) {
            throw new DatoNonValidoException("data o ora non valida: " + data + " " + ora);
        }
    }

    String toCsv() { return data + ";" + ora + ";" + descrizione; }

    @Override
    public int compareTo(Impegno o) {
        int c = data.compareTo(o.data);
        if (c == 0) c = ora.compareTo(o.ora);
        if (c == 0) c = descrizione.compareTo(o.descrizione);
        return c;
    }

    @Override
    public String toString() { return data + " " + ora + "  " + descrizione; }
}

public class Main {
    static final String FILE = "agenda.csv";

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        TreeSet<Impegno> agenda = new TreeSet<>();
        String riga;
        while ((riga = in.readLine()) != null && !riga.equals("esci")) {
            String[] p = riga.trim().split(" ", 4);
            try {
                switch (p[0]) {
                    case "aggiungi" -> {
                        if (p.length < 3) throw new DatoNonValidoException("mancano data e ora");
                        agenda.add(Impegno.da(p[1], p[2], p.length > 3 ? p[3] : ""));
                        System.out.println("Aggiunto");
                    }
                    case "giorno" -> {
                        if (p.length < 2) throw new DatoNonValidoException("manca la data");
                        LocalDate d = LocalDate.parse(p[1]);
                        boolean trovato = false;
                        for (Impegno i : agenda) {
                            if (i.data().equals(d)) {
                                System.out.println(i);
                                trovato = true;
                            }
                        }
                        if (!trovato) System.out.println("Nessun impegno");
                    }
                    case "cancella" -> {
                        if (p.length < 3) throw new DatoNonValidoException("mancano data e ora");
                        LocalDate d = LocalDate.parse(p[1]);
                        LocalTime t = LocalTime.parse(p[2]);
                        int prima = agenda.size();
                        agenda.removeIf(i -> i.data().equals(d) && i.ora().equals(t));
                        System.out.println("Cancellati: " + (prima - agenda.size()));
                    }
                    case "salva" -> {
                        try (PrintWriter out = new PrintWriter(new FileWriter(FILE))) {
                            for (Impegno i : agenda) out.println(i.toCsv());
                        }
                        System.out.println("Salvati: " + agenda.size());
                    }
                    case "svuota" -> agenda.clear();
                    case "carica" -> {
                        int n = 0, num = 0;
                        try (BufferedReader f = new BufferedReader(new FileReader(FILE))) {
                            String r;
                            while ((r = f.readLine()) != null) {
                                num++;
                                String[] c = r.split(";", 3);
                                try {
                                    if (c.length < 3) throw new DatoNonValidoException("campi mancanti");
                                    agenda.add(Impegno.da(c[0], c[1], c[2]));
                                    n++;
                                } catch (DatoNonValidoException e) {
                                    System.out.println("Riga " + num + " ignorata");
                                }
                            }
                        }
                        System.out.println("Caricati: " + n);
                    }
                    case "elenco" -> agenda.forEach(System.out::println);
                    default -> System.out.println("Comando sconosciuto: " + p[0]);
                }
            } catch (DatoNonValidoException e) {
                System.out.println("Errore: " + e.getMessage());
            } catch (DateTimeParseException e) {
                System.out.println("Errore: data o ora non valida");
            } catch (FileNotFoundException e) {
                System.out.println("File " + FILE + " non trovato");
            } catch (IOException e) {
                System.out.println("Errore del file: " + e.getMessage());
            }
        }
    }
}
```
:::

:::recap
- Un progetto si divide in classi con responsabilità chiare: il modello (Impegno), la collezione (TreeSet), l'interfaccia (i comandi).
- Le eccezioni della libreria (DateTimeParseException) si trasformano in eccezioni del dominio, con messaggi chiari.
- Salvare in CSV e ricaricare permette di ritrovare i dati alla prossima esecuzione.
- Un buon programma non si ferma per un dato sbagliato: segnala e continua.
:::
