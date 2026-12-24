---
id: c6-01
title: Database e JDBC
goal: Capire come un programma Java si collega a un database relazionale con JDBC ed esegue query SQL.
minutes: 25
---

## Perché un database
I file vanno bene per pochi dati. Quando i dati sono tanti, condivisi da più utenti e collegati tra loro, si usa un **DBMS** (*DataBase Management System*) relazionale: MySQL, MariaDB, PostgreSQL, SQLite, Oracle. I dati stanno in **tabelle** e si interrogano con il linguaggio **SQL**.

```text
 studenti
┌────┬────────┬────────┬───────┐
│ id │ nome   │ classe │ media │
├────┼────────┼────────┼───────┤
│ 1  │ Anna   │ 4A     │ 8.2   │
│ 2  │ Marco  │ 4B     │ 6.5   │
│ 3  │ Sara   │ 4A     │ 7.0   │
└────┴────────┴────────┴───────┘
```

I comandi SQL si dividono in due famiglie. Quelli che cambiano i dati: `INSERT` aggiunge una riga, `UPDATE` la modifica, `DELETE` la cancella. E l'**interrogazione**, `SELECT`, che li legge:

```sql
SELECT nome, media FROM studenti WHERE classe = '4A' ORDER BY media DESC;
```

### Richiami di SQL
Un database relazionale è fatto di più tabelle **collegate**. Ogni riga ha una **chiave primaria** (*primary key*) che la identifica; una **chiave esterna** (*foreign key*) in un'altra tabella punta a quella riga. Per leggere insieme i dati di due tabelle collegate si usa la **congiunzione**, `JOIN`; per fare conti su gruppi di righe, le funzioni come `COUNT` e `AVG` con `GROUP BY`.

```sql
CREATE TABLE studenti (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    nome    VARCHAR(40) NOT NULL,
    classe  VARCHAR(5) REFERENCES classi(sigla),   -- chiave esterna
    media   REAL
);

SELECT s.nome, c.aula FROM studenti s JOIN classi c ON s.classe = c.sigla;

SELECT classe, COUNT(*) AS quanti, AVG(media) AS media_classe
FROM studenti GROUP BY classe ORDER BY media_classe DESC;
```

:::quiz
? Vuoi i nomi degli studenti della 4A, a partire dalla media più alta. Quale comando scrivi?
- `SELECT nome FROM studenti WHERE classe = '4A' ORDER BY media;`
  ! Senza `DESC` l'ordine è crescente: verrebbe prima la media più bassa.
+ `SELECT nome FROM studenti WHERE classe = '4A' ORDER BY media DESC;`
- `UPDATE studenti SET classe = '4A' ORDER BY media DESC;`
  ! `UPDATE` modifica i dati, non li legge.
> `SELECT` sceglie le colonne, `WHERE` le righe, `ORDER BY … DESC` l'ordine decrescente.
:::

:::lessico
- **DBMS** (Database Management System): il programma che conserva i dati, ne garantisce la coerenza e risponde alle interrogazioni SQL.
- **Chiave primaria** (primary key): il campo (o i campi) che identifica in modo unico ogni riga di una tabella.
- **Chiave esterna** (foreign key): un campo che contiene la chiave primaria di un'altra tabella e crea il collegamento tra le due.
- **Congiunzione** (join): l'operazione che unisce le righe di due tabelle collegate.
- **Interrogazione** (query): un comando SELECT che chiede dati al database.
:::

## JDBC
**JDBC** (*Java DataBase Connectivity*, package `java.sql`) è l'API standard per parlare con qualunque database. Il codice resta uguale; cambia solo il **driver**, una libreria (un file `.jar`) fornita da chi produce il DBMS.

```text
 programma Java ──▶ API JDBC (java.sql) ──▶ driver MySQL / SQLite / … ──▶ database
```

Le quattro classi principali:

| Classe | Ruolo |
|---|---|
| `DriverManager` | apre la connessione a partire da un URL (`jdbc:mysql://host/db`, `jdbc:sqlite:scuola.db`) |
| `Connection` | la connessione aperta; crea gli statement, gestisce le transazioni |
| `Statement` / `PreparedStatement` | esegue un comando SQL |
| `ResultSet` | il risultato di una SELECT, da scorrere riga per riga con `next()` |

```java run noverify
import java.sql.*;

public class Main {
    public static void main(String[] args) {
        String url = "jdbc:sqlite:scuola.db";            // per MySQL: jdbc:mysql://localhost:3306/scuola
        try (Connection con = DriverManager.getConnection(url);
             Statement st = con.createStatement()) {

            st.executeUpdate("CREATE TABLE IF NOT EXISTS studenti ("
                    + "id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT, classe TEXT, media REAL)");
            int n = st.executeUpdate("INSERT INTO studenti (nome, classe, media) VALUES "
                    + "('Anna', '4A', 8.2), ('Marco', '4B', 6.5), ('Sara', '4A', 7.0)");
            System.out.println("Inserite " + n + " righe");

            try (ResultSet rs = st.executeQuery(
                    "SELECT nome, media FROM studenti WHERE classe = '4A' ORDER BY media DESC")) {
                while (rs.next()) {                       // false quando le righe sono finite
                    System.out.println(rs.getString("nome") + " " + rs.getDouble("media"));
                }
            }
        } catch (SQLException e) {
            System.out.println("Errore del database: " + e.getMessage());
        }
    }
}
```

- `executeUpdate` per INSERT, UPDATE, DELETE, CREATE: restituisce il numero di righe toccate;
- `executeQuery` per SELECT: restituisce un `ResultSet`;
- `rs.getString("colonna")`, `rs.getInt(…)`, `rs.getDouble(…)` leggono i campi della riga corrente;
- connessione, statement e result set vanno **chiusi**: il try-with-resources lo fa per te.

> Qui online non c'è nessun database né driver: il programma si compila, ma all'esecuzione `DriverManager` risponde *No suitable driver found*, e il `catch` lo mostra. Sul tuo computer scarica il driver di SQLite (`sqlite-jdbc`, un solo file `.jar`, il database è un file) e lancia `java -cp sqlite-jdbc.jar Main.java`.

:::run
Premi **▶ Prova nell'editor**, esegui e leggi il messaggio d'errore gestito dal catch. Poi aggiungi una query che stampa la media della classe 4A con `SELECT AVG(media) FROM studenti WHERE classe = '4A'` (leggila con `rs.getDouble(1)`, la prima colonna) ed esegui di nuovo.
compila: AVG(media)

```java solution
import java.sql.*;

public class Main {
    public static void main(String[] args) {
        String url = "jdbc:sqlite:scuola.db";
        try (Connection con = DriverManager.getConnection(url);
             Statement st = con.createStatement()) {
            try (ResultSet rs = st.executeQuery("SELECT AVG(media) FROM studenti WHERE classe = '4A'")) {
                if (rs.next()) {
                    System.out.println("Media 4A: " + rs.getDouble(1));
                }
            }
        } catch (SQLException e) {
            System.out.println("Errore del database: " + e.getMessage());
        }
    }
}
```
:::

## Driver e connessione
Ogni DBMS ha il suo **driver JDBC**, un file `.jar` da aggiungere al progetto (in NetBeans: *Libraries → Add JAR*; da terminale con `-cp`). L'**URL di connessione** dice quale driver usare e dove si trova il database:

| Database | URL di connessione | Driver |
|---|---|---|
| SQLite | `jdbc:sqlite:scuola.db` (un file) | `sqlite-jdbc.jar` |
| MySQL / MariaDB | `jdbc:mysql://localhost:3306/scuola` | `mysql-connector-j.jar` |
| PostgreSQL | `jdbc:postgresql://localhost:5432/scuola` | `postgresql.jar` |
| Microsoft Access | `jdbc:ucanaccess://C:/dati/scuola.accdb` | UCanAccess (più jar) |

Per i server si passano anche utente e password: `DriverManager.getConnection(url, "utente", "password")`. Nei programmi vecchi trovi anche la riga `Class.forName("com.mysql.cj.jdbc.Driver");`, che carica il driver a mano: dal Java 6 non serve più, i driver si registrano da soli.

Microsoft **Access** salva tutto il database in un unico file `.accdb`, comodo per la scuola. Java non ha un driver incluso: si usa la libreria libera **UCanAccess**, che legge e scrive i file Access anche senza avere Access installato.

:::quiz
? Il database `biblioteca` sta su un server MySQL installato sul tuo computer. Quale URL di connessione scrivi?
- `jdbc:sqlite:biblioteca.db`
  ! Questo apre un file SQLite, non un server MySQL.
+ `jdbc:mysql://localhost:3306/biblioteca`
- `http://localhost/biblioteca`
> Dopo `jdbc:` viene il tipo di database, poi il computer con la sua porta e infine il nome del database.
:::

## Sfida
:::sfida
Per capire che cosa fa il DBMS, eseguilo tu. Leggi una tabella di studenti (`nome classe media`) fino a `---`, poi una query nella forma `SELECT classe ORDER media` oppure `SELECT classe ORDER nome` (classe può essere `*` per tutte), ed eventualmente `LIMIT n`. Stampa le righe risultanti come `nome (classe) media` con un decimale: per media in ordine **decrescente**, per nome in ordine **alfabetico**. Se non ci sono risultati stampa `Nessuna riga`.

```java starter
import java.util.*;

record Studente(String nome, String classe, double media) { }

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Studente> tabella = new ArrayList<>();
        String t = in.next();
        while (!t.equals("---")) {
            tabella.add(new Studente(t, in.next(), in.nextDouble()));
            t = in.next();
        }
        in.next();                       // SELECT
        String classe = in.next();
        in.next();                       // ORDER
        String ordine = in.next();
        int limite = Integer.MAX_VALUE;
        if (in.hasNext() && in.next().equals("LIMIT")) limite = in.nextInt();
        // filtra (WHERE), ordina (ORDER BY), limita (LIMIT) e stampa
    }
}
```

```test
Anna 4A 8.2
Marco 4B 6.5
Sara 4A 7.0
Luca 4A 9.1
Bea 4B 7.8
---
SELECT 4A ORDER media LIMIT 2
>>>
Luca (4A) 9.1
Anna (4A) 8.2
```

```test
Anna 4A 8.2
Marco 4B 6.5
Bea 4B 7.8
---
SELECT * ORDER nome
>>>
Anna (4A) 8.2
Bea (4B) 7.8
Marco (4B) 6.5
```

```test
Anna 4A 8.2
---
SELECT 5C ORDER nome
>>>
Nessuna riga
```

hint: Filtra con un ciclo (o `removeIf`) tenendo le righe con `classe.equals("*") || s.classe().equals(classe)`.
hint: `risultato.sort(ordine.equals("media") ? Comparator.comparingDouble(Studente::media).reversed() : Comparator.comparing(Studente::nome));`

```java solution
import java.util.*;

record Studente(String nome, String classe, double media) { }

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Studente> tabella = new ArrayList<>();
        String t = in.next();
        while (!t.equals("---")) {
            tabella.add(new Studente(t, in.next(), in.nextDouble()));
            t = in.next();
        }
        in.next();
        String classe = in.next();
        in.next();
        String ordine = in.next();
        int limite = Integer.MAX_VALUE;
        if (in.hasNext() && in.next().equals("LIMIT")) limite = in.nextInt();

        List<Studente> risultato = new ArrayList<>();
        for (Studente s : tabella) {
            if (classe.equals("*") || s.classe().equals(classe)) risultato.add(s);
        }
        risultato.sort(ordine.equals("media")
                ? Comparator.comparingDouble(Studente::media).reversed()
                : Comparator.comparing(Studente::nome));
        if (risultato.isEmpty()) {
            System.out.println("Nessuna riga");
            return;
        }
        for (int i = 0; i < risultato.size() && i < limite; i++) {
            Studente s = risultato.get(i);
            System.out.printf("%s (%s) %.1f%n", s.nome(), s.classe(), s.media());
        }
    }
}
```
:::

:::recap
- I dati in tabelle si gestiscono con un DBMS e si interrogano in SQL.
- JDBC (java.sql) è uguale per tutti i database; cambia il driver e l'URL jdbc:….
- DriverManager.getConnection → Connection → Statement → executeQuery (ResultSet) o executeUpdate (righe).
- Si scorre il ResultSet con while (rs.next()) e si leggono i campi con getString, getInt, getDouble.
- Errori: SQLException; chiusura con try-with-resources.
:::
