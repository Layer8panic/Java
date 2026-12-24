---
id: c6-03
title: Il pattern DAO
goal: Separare l'accesso ai dati dal resto del programma con un'interfaccia DAO e implementazioni intercambiabili.
minutes: 20
---

## Un'interfaccia per i dati
Se le query SQL sono sparse in tutto il programma, cambiare database (o anche solo una tabella) significa toccare decine di classi. Il pattern **DAO** (*Data Access Object*, **oggetto di accesso ai dati**) raccoglie tutto l'accesso ai dati di un'entità in un'**interfaccia**:

```java
interface StudenteDAO {
    void inserisci(Studente s);
    Optional<Studente> trova(int id);
    List<Studente> perClasse(String classe);
    boolean aggiorna(Studente s);
    boolean elimina(int id);
}
```

Il resto del programma usa solo l'interfaccia. Il DAO offre le **operazioni CRUD** e forma il **livello di persistenza** dell'applicazione. Dietro c'è un'**implementazione intercambiabile**, cioè una classe che si può sostituire con un'altra senza toccare il resto: una con JDBC per il database vero, una **in memoria** per i test o per una demo. È il polimorfismo del Corso 3 al servizio dei dati.

`Optional<T>` è il modo moderno di dire «può esserci o no»: invece di restituire `null`, `trova` restituisce un Optional vuoto. Chi lo riceve è costretto a gestire il caso.

:::quiz
? Qual è il vantaggio principale del DAO?
+ Il resto del programma non dipende da come e dove sono salvati i dati
- Le query diventano più veloci
- Non serve più SQL
> Si può passare da memoria a SQLite a MySQL cambiando solo l'implementazione.
:::

## Implementazione in memoria
```java run
import java.util.*;

record Studente(int id, String nome, String classe, double media) { }

interface StudenteDAO {
    void inserisci(Studente s);
    Optional<Studente> trova(int id);
    List<Studente> perClasse(String classe);
    boolean elimina(int id);
}

class StudenteDAOMemoria implements StudenteDAO {
    private final Map<Integer, Studente> tabella = new TreeMap<>();

    public void inserisci(Studente s) {
        if (tabella.containsKey(s.id())) throw new IllegalArgumentException("id già presente: " + s.id());
        tabella.put(s.id(), s);
    }

    public Optional<Studente> trova(int id) { return Optional.ofNullable(tabella.get(id)); }

    public List<Studente> perClasse(String classe) {
        List<Studente> r = new ArrayList<>();
        for (Studente s : tabella.values()) if (s.classe().equals(classe)) r.add(s);
        return r;
    }

    public boolean elimina(int id) { return tabella.remove(id) != null; }
}

public class Main {
    public static void main(String[] args) {
        StudenteDAO dao = new StudenteDAOMemoria();      // basta cambiare questa riga per usare JDBC
        dao.inserisci(new Studente(1, "Anna", "4A", 8.2));
        dao.inserisci(new Studente(2, "Marco", "4B", 6.5));
        dao.inserisci(new Studente(3, "Sara", "4A", 7.0));
        System.out.println(dao.perClasse("4A"));
        System.out.println(dao.trova(2).map(Studente::nome).orElse("non trovato"));
        System.out.println(dao.trova(9).map(Studente::nome).orElse("non trovato"));
        System.out.println(dao.elimina(2) + " " + dao.elimina(2));
        try {
            dao.inserisci(new Studente(1, "Luca", "4B", 7.4));
        } catch (IllegalArgumentException e) {
            System.out.println("Errore: " + e.getMessage());
        }
    }
}
```

```output
[Studente[id=1, nome=Anna, classe=4A, media=8.2], Studente[id=3, nome=Sara, classe=4A, media=7.0]]
Marco
non trovato
true false
Errore: id già presente: 1
```

:::run
Premi **▶ Prova nell'editor** e aggiungi all'interfaccia e alla classe il metodo `double mediaClasse(String classe)` (0 se la classe è vuota); stampa la media della 4A.
expect: 7.6

```java solution
import java.util.*;

record Studente(int id, String nome, String classe, double media) { }

interface StudenteDAO {
    void inserisci(Studente s);
    Optional<Studente> trova(int id);
    List<Studente> perClasse(String classe);
    boolean elimina(int id);
    double mediaClasse(String classe);
}

class StudenteDAOMemoria implements StudenteDAO {
    private final Map<Integer, Studente> tabella = new TreeMap<>();

    public void inserisci(Studente s) {
        if (tabella.containsKey(s.id())) throw new IllegalArgumentException("id già presente: " + s.id());
        tabella.put(s.id(), s);
    }

    public Optional<Studente> trova(int id) { return Optional.ofNullable(tabella.get(id)); }

    public List<Studente> perClasse(String classe) {
        List<Studente> r = new ArrayList<>();
        for (Studente s : tabella.values()) if (s.classe().equals(classe)) r.add(s);
        return r;
    }

    public boolean elimina(int id) { return tabella.remove(id) != null; }

    public double mediaClasse(String classe) {
        List<Studente> l = perClasse(classe);
        if (l.isEmpty()) return 0;
        double somma = 0;
        for (Studente s : l) somma += s.media();
        return somma / l.size();
    }
}

public class Main {
    public static void main(String[] args) {
        StudenteDAO dao = new StudenteDAOMemoria();
        dao.inserisci(new Studente(1, "Anna", "4A", 8.2));
        dao.inserisci(new Studente(2, "Marco", "4B", 6.5));
        dao.inserisci(new Studente(3, "Sara", "4A", 7.0));
        System.out.printf("%.1f%n", dao.mediaClasse("4A"));
    }
}
```
:::

## Implementazione JDBC
La stessa interfaccia, con il database:

```java run noverify
import java.sql.*;
import java.util.*;

record Studente(int id, String nome, String classe, double media) { }

interface StudenteDAO {
    void inserisci(Studente s);
    Optional<Studente> trova(int id);
    List<Studente> perClasse(String classe);
    boolean elimina(int id);
}

class StudenteDAOJdbc implements StudenteDAO {
    private final Connection con;

    StudenteDAOJdbc(Connection con) { this.con = con; }

    private static Studente leggi(ResultSet rs) throws SQLException {
        return new Studente(rs.getInt("id"), rs.getString("nome"), rs.getString("classe"), rs.getDouble("media"));
    }

    public void inserisci(Studente s) {
        try (PreparedStatement ps = con.prepareStatement("INSERT INTO studenti VALUES (?, ?, ?, ?)")) {
            ps.setInt(1, s.id());
            ps.setString(2, s.nome());
            ps.setString(3, s.classe());
            ps.setDouble(4, s.media());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException("inserimento fallito: " + e.getMessage(), e);   // il chiamante non vede SQL
        }
    }

    public Optional<Studente> trova(int id) {
        try (PreparedStatement ps = con.prepareStatement("SELECT * FROM studenti WHERE id = ?")) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(leggi(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    public List<Studente> perClasse(String classe) {
        List<Studente> r = new ArrayList<>();
        try (PreparedStatement ps = con.prepareStatement("SELECT * FROM studenti WHERE classe = ? ORDER BY id")) {
            ps.setString(1, classe);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) r.add(leggi(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
        return r;
    }

    public boolean elimina(int id) {
        try (PreparedStatement ps = con.prepareStatement("DELETE FROM studenti WHERE id = ?")) {
            ps.setInt(1, id);
            return ps.executeUpdate() == 1;
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        try (Connection con = DriverManager.getConnection("jdbc:sqlite:scuola.db")) {
            StudenteDAO dao = new StudenteDAOJdbc(con);
            System.out.println(dao.perClasse("4A"));
        } catch (SQLException e) {
            System.out.println("Errore del database: " + e.getMessage());
        }
    }
}
```

:::run
Premi **▶ Prova nell'editor** e aggiungi l'operazione che manca, `boolean aggiorna(Studente s)`, all'interfaccia e alla classe: un `UPDATE studenti SET nome = ?, classe = ?, media = ? WHERE id = ?` che restituisce `true` se ha modificato una riga. Esegui per controllare che si compili.
compila: UPDATE studenti SET

```java solution
import java.sql.*;
import java.util.*;

record Studente(int id, String nome, String classe, double media) { }

interface StudenteDAO {
    void inserisci(Studente s);
    Optional<Studente> trova(int id);
    List<Studente> perClasse(String classe);
    boolean aggiorna(Studente s);
    boolean elimina(int id);
}

class StudenteDAOJdbc implements StudenteDAO {
    private final Connection con;

    StudenteDAOJdbc(Connection con) { this.con = con; }

    private static Studente leggi(ResultSet rs) throws SQLException {
        return new Studente(rs.getInt("id"), rs.getString("nome"), rs.getString("classe"), rs.getDouble("media"));
    }

    public void inserisci(Studente s) {
        try (PreparedStatement ps = con.prepareStatement("INSERT INTO studenti VALUES (?, ?, ?, ?)")) {
            ps.setInt(1, s.id());
            ps.setString(2, s.nome());
            ps.setString(3, s.classe());
            ps.setDouble(4, s.media());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException("inserimento fallito: " + e.getMessage(), e);   // il chiamante non vede SQL
        }
    }

    public Optional<Studente> trova(int id) {
        try (PreparedStatement ps = con.prepareStatement("SELECT * FROM studenti WHERE id = ?")) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(leggi(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    public List<Studente> perClasse(String classe) {
        List<Studente> r = new ArrayList<>();
        try (PreparedStatement ps = con.prepareStatement("SELECT * FROM studenti WHERE classe = ? ORDER BY id")) {
            ps.setString(1, classe);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) r.add(leggi(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
        return r;
    }

    public boolean aggiorna(Studente s) {
        String sql = "UPDATE studenti SET nome = ?, classe = ?, media = ? WHERE id = ?";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, s.nome());
            ps.setString(2, s.classe());
            ps.setDouble(3, s.media());
            ps.setInt(4, s.id());
            return ps.executeUpdate() == 1;
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    public boolean elimina(int id) {
        try (PreparedStatement ps = con.prepareStatement("DELETE FROM studenti WHERE id = ?")) {
            ps.setInt(1, id);
            return ps.executeUpdate() == 1;
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        try (Connection con = DriverManager.getConnection("jdbc:sqlite:scuola.db")) {
            StudenteDAO dao = new StudenteDAOJdbc(con);
            System.out.println(dao.perClasse("4A"));
        } catch (SQLException e) {
            System.out.println("Errore del database: " + e.getMessage());
        }
    }
}
```
:::

:::lessico
- **Oggetto di accesso ai dati** (DAO, Data Access Object): la classe che nasconde come i dati vengono letti e salvati, offrendo metodi semplici.
- **Implementazione intercambiabile** (pluggable implementation): la possibilità di sostituire una classe con un'altra che rispetta la stessa interfaccia.
- **Operazioni CRUD** (Create, Read, Update, Delete): le quattro operazioni di base sui dati: creare, leggere, aggiornare, cancellare.
- **Livello di persistenza** (persistence layer): la parte dell'applicazione che si occupa di salvare e recuperare i dati.
:::

## Sfida
:::sfida
Un DAO per i libri di una biblioteca, in memoria, usato da un piccolo interprete di comandi (come farebbe una pagina web). Completa `LibroDAOMemoria`: l'**id** viene assegnato automaticamente (1, 2, 3…, come `AUTOINCREMENT`). Comandi, uno per riga, fino a `fine`:

- `aggiungi autore;titolo;anno` → `Inserito con id N` (anno non numerico: `Errore: anno non valido`)
- `cerca testo` → i libri il cui titolo contiene il testo (senza distinguere maiuscole), ordinati per anno, come `[id] titolo (autore, anno)`, oppure `Nessun libro`
- `elimina id` → `Eliminato` oppure `Errore: id N inesistente`

```java starter
import java.util.*;

record Libro(int id, String autore, String titolo, int anno) { }

interface LibroDAO {
    Libro inserisci(String autore, String titolo, int anno);
    List<Libro> cercaTitolo(String testo);
    boolean elimina(int id);
}

class LibroDAOMemoria implements LibroDAO {
    // scrivi qui
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        LibroDAO dao = new LibroDAOMemoria();
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            String[] p = riga.split(" ", 2);
            String arg = p.length > 1 ? p[1] : "";
            // esegui il comando
            riga = in.nextLine();
        }
    }
}
```

```test
aggiungi Calvino;Il barone rampante;1957
aggiungi Morante;L'isola di Arturo;1957
aggiungi Calvino;Le città invisibili;1972
aggiungi Eco;Il nome della rosa;mille
aggiungi Calvino;Il visconte dimezzato;1952
cerca IL
elimina 2
elimina 2
cerca isola
fine
>>>
Inserito con id 1
Inserito con id 2
Inserito con id 3
Errore: anno non valido
Inserito con id 4
[4] Il visconte dimezzato (Calvino, 1952)
[1] Il barone rampante (Calvino, 1957)
[3] Le città invisibili (Calvino, 1972)
Eliminato
Errore: id 2 inesistente
Nessun libro
```

```test
cerca a
fine
>>>
Nessun libro
```

hint: Nella classe: `private final Map<Integer, Libro> tabella = new TreeMap<>(); private int prossimoId = 1;`
hint: Per `aggiungi`: `String[] c = arg.split(";");` e `Integer.parseInt(c[2].trim())` in un try. Il test con `IL` trova anche «Le città invisibili» (contiene «il» dentro «invisibili»): serve `toLowerCase()` sia sul titolo sia sul testo cercato.

```java solution
import java.util.*;

record Libro(int id, String autore, String titolo, int anno) { }

interface LibroDAO {
    Libro inserisci(String autore, String titolo, int anno);
    List<Libro> cercaTitolo(String testo);
    boolean elimina(int id);
}

class LibroDAOMemoria implements LibroDAO {
    private final Map<Integer, Libro> tabella = new TreeMap<>();
    private int prossimoId = 1;

    public Libro inserisci(String autore, String titolo, int anno) {
        Libro l = new Libro(prossimoId++, autore, titolo, anno);
        tabella.put(l.id(), l);
        return l;
    }

    public List<Libro> cercaTitolo(String testo) {
        List<Libro> r = new ArrayList<>();
        for (Libro l : tabella.values()) {
            if (l.titolo().toLowerCase().contains(testo.toLowerCase())) r.add(l);
        }
        r.sort(Comparator.comparingInt(Libro::anno).thenComparingInt(Libro::id));
        return r;
    }

    public boolean elimina(int id) { return tabella.remove(id) != null; }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        LibroDAO dao = new LibroDAOMemoria();
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            String[] p = riga.split(" ", 2);
            String arg = p.length > 1 ? p[1] : "";
            switch (p[0]) {
                case "aggiungi" -> {
                    String[] c = arg.split(";");
                    try {
                        int anno = Integer.parseInt(c[2].trim());
                        Libro l = dao.inserisci(c[0].trim(), c[1].trim(), anno);
                        System.out.println("Inserito con id " + l.id());
                    } catch (NumberFormatException | ArrayIndexOutOfBoundsException e) {
                        System.out.println("Errore: anno non valido");
                    }
                }
                case "cerca" -> {
                    List<Libro> r = dao.cercaTitolo(arg);
                    if (r.isEmpty()) System.out.println("Nessun libro");
                    for (Libro l : r) {
                        System.out.println("[" + l.id() + "] " + l.titolo() + " (" + l.autore() + ", " + l.anno() + ")");
                    }
                }
                case "elimina" -> {
                    try {
                        int id = Integer.parseInt(arg.trim());
                        System.out.println(dao.elimina(id) ? "Eliminato" : "Errore: id " + id + " inesistente");
                    } catch (NumberFormatException e) {
                        System.out.println("Errore: id non valido");
                    }
                }
                default -> System.out.println("Comando sconosciuto");
            }
            riga = in.nextLine();
        }
    }
}
```
:::

:::recap
- DAO: un'interfaccia con le operazioni sui dati di un'entità (inserisci, trova, elimina…).
- Implementazioni intercambiabili: in memoria per test e demo, JDBC per il database.
- Optional<T> al posto di null per i risultati che possono mancare.
- Il DAO traduce SQLException in eccezioni del programma: chi lo usa non vede SQL.
:::
