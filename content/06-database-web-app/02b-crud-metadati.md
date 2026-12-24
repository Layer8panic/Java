---
id: c6-crud
title: Inserire, modificare, interrogare e leggere i metadati
goal: Scrivere le operazioni complete su una tabella con JDBC, gestire gli errori del database e usare i metadati per programmi generici.
minutes: 25
---

## Inserimento, cancellazione e aggiornamento
Insieme alla lettura formano le quattro operazioni **CRUD** (*Create, Read, Update, Delete*). Le tre che **modificano** i dati usano `executeUpdate`, che restituisce il numero di **righe interessate**: è il modo per sapere se l'operazione ha avuto effetto (un `DELETE` con un id inesistente tocca 0 righe, senza errori).

```java run noverify
import java.sql.*;

public class Main {
    static final String URL = "jdbc:sqlite:anagrafe.db";

    public static void main(String[] args) {
        try (Connection con = DriverManager.getConnection(URL)) {
            try (Statement st = con.createStatement()) {
                st.executeUpdate("CREATE TABLE IF NOT EXISTS persone (id INTEGER PRIMARY KEY AUTOINCREMENT, "
                        + "nome TEXT NOT NULL, provincia TEXT, eta INTEGER)");
            }

            // INSERT: con RETURN_GENERATED_KEYS si legge l'id assegnato dal database
            String ins = "INSERT INTO persone (nome, provincia, eta) VALUES (?, ?, ?)";
            try (PreparedStatement ps = con.prepareStatement(ins, Statement.RETURN_GENERATED_KEYS)) {
                ps.setString(1, "Ada"); ps.setString(2, "MI"); ps.setInt(3, 36);
                ps.executeUpdate();
                try (ResultSet chiavi = ps.getGeneratedKeys()) {
                    if (chiavi.next()) System.out.println("Inserita con id " + chiavi.getInt(1));
                }
            }

            // UPDATE
            try (PreparedStatement ps = con.prepareStatement("UPDATE persone SET eta = eta + 1 WHERE provincia = ?")) {
                ps.setString(1, "MI");
                System.out.println("Aggiornate: " + ps.executeUpdate());
            }

            // DELETE
            try (PreparedStatement ps = con.prepareStatement("DELETE FROM persone WHERE id = ?")) {
                ps.setInt(1, 999);
                int n = ps.executeUpdate();
                System.out.println(n == 0 ? "Nessuna persona con quell'id" : "Cancellate: " + n);
            }
        } catch (SQLException e) {
            // il database spiega che cosa non va: messaggio, codice standard (SQLState) e codice del produttore
            System.out.println("Errore SQL: " + e.getMessage() + " [stato " + e.getSQLState() + ", codice " + e.getErrorCode() + "]");
        }
    }
}
```

Dopo un `INSERT` si può chiedere al database la **chiave generata**, cioè l'id che ha assegnato da solo alla nuova riga (con `RETURN_GENERATED_KEYS`). Gli errori del database arrivano come **`SQLException`**: tabella inesistente, chiave primaria duplicata, campo `NOT NULL` lasciato vuoto, database bloccato. Oltre al messaggio, `getSQLState()` restituisce il codice **SQLState**, uno standard di 5 caratteri (per esempio `23000` per la violazione di un vincolo) che permette di reagire in modo diverso a ogni tipo di errore.

:::quiz
? `executeUpdate` di un DELETE restituisce 0. Che cosa significa?
- C'è stato un errore
+ Nessuna riga corrispondeva alla condizione: non è stato cancellato niente
- Il database è vuoto
> Un errore lancerebbe una SQLException; 0 dice solo che la WHERE non ha trovato righe.
:::

:::lessico
- **CRUD** (Create, Read, Update, Delete): le quattro operazioni fondamentali sui dati: inserire, leggere, modificare, cancellare.
- **Righe interessate** (affected rows): il numero di righe modificate da un comando, restituito da `executeUpdate`.
- **Chiave generata** (generated key): il valore che il database assegna da solo a una nuova riga, come un id autoincrementale.
- **Vincolo** (constraint): una regola che il database fa rispettare, come `NOT NULL`, `PRIMARY KEY` o `REFERENCES`.
- **SQLState** (SQLState): il codice standard di 5 caratteri che classifica un errore del database.
:::

## Interrogazioni con parametri
Un'**interrogazione parametrica**, cioè una `SELECT` con parametri, si scrive con `PreparedStatement` come gli altri comandi; il risultato è un **`ResultSet`**, un **cursore** che parte *prima* della prima riga e avanza con `next()`. I campi si leggono per nome o per posizione (da 1), con il metodo del tipo giusto.

```java run noverify
import java.sql.*;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("Provincia: ");
        String prov = in.nextLine().trim().toUpperCase();
        String sql = "SELECT nome, eta FROM persone WHERE provincia = ? ORDER BY nome";
        try (Connection con = DriverManager.getConnection("jdbc:sqlite:anagrafe.db");
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, prov);
            try (ResultSet rs = ps.executeQuery()) {
                int n = 0;
                while (rs.next()) {
                    int eta = rs.getInt("eta");
                    String e = rs.wasNull() ? "età sconosciuta" : eta + " anni";   // getInt dà 0 se il campo è NULL
                    System.out.println(rs.getString(1) + " (" + e + ")");
                    n++;
                }
                System.out.println(n == 0 ? "Nessuna persona in " + prov : n + " persone in " + prov);
            }
        } catch (SQLException e) {
            System.out.println("Errore del database: " + e.getMessage());
        }
    }
}
```

> `getInt` restituisce 0 quando il campo contiene il **valore NULL**, cioè nessun valore: per distinguere «zero» da «sconosciuto» si chiama `wasNull()` subito dopo.

:::quiz
? Nella tabella l'età di Bob è `NULL`. Che cosa restituisce `rs.getInt("eta")`?
- `null`
  ! `getInt` restituisce un `int`, che non può valere `null`.
+ 0, e per accorgertene devi chiamare `wasNull()`
- Lancia una `SQLException`
> Senza quel controllo il programma direbbe che Bob ha zero anni.
:::

:::lessico
- **Cursore** (cursor): il segnaposto del ResultSet che indica la riga corrente; `next()` lo sposta avanti.
- **Valore NULL** (NULL): l'assenza di valore in un campo del database, diversa da zero o dalla stringa vuota.
- **Interrogazione parametrica** (parameterized query): una query con segnaposto `?` i cui valori arrivano dal programma, per esempio dalla tastiera.
:::

## I metadati
I **metadati** sono «dati sui dati»: quante colonne ha un risultato, come si chiamano, di che tipo sono; quali tabelle contiene il database (il **catalogo del database**). Servono per scrivere un **programma generico**, che funziona con qualunque tabella senza conoscerla in anticipo.

| Oggetto | Si ottiene con | Metodi utili |
|---|---|---|
| `ResultSetMetaData` | `rs.getMetaData()` | `getColumnCount()`, `getColumnName(i)`, `getColumnTypeName(i)`, `getColumnDisplaySize(i)` |
| `DatabaseMetaData` | `con.getMetaData()` | `getDatabaseProductName()`, `getDriverName()`, `getTables(…)`, `getColumns(…)` |

```java run noverify
import java.sql.*;

public class Main {
    // stampa QUALSIASI tabella: intestazioni e righe ricavate dai metadati
    static void stampa(Connection con, String tabella) throws SQLException {
        try (Statement st = con.createStatement();
             ResultSet rs = st.executeQuery("SELECT * FROM " + tabella)) {   // nome della tabella fidato, non dell'utente
            ResultSetMetaData md = rs.getMetaData();
            int n = md.getColumnCount();
            for (int i = 1; i <= n; i++) {
                System.out.printf("%-15s", md.getColumnName(i) + " (" + md.getColumnTypeName(i) + ")");
            }
            System.out.println();
            while (rs.next()) {
                for (int i = 1; i <= n; i++) System.out.printf("%-15s", rs.getString(i));
                System.out.println();
            }
        }
    }

    public static void main(String[] args) {
        try (Connection con = DriverManager.getConnection("jdbc:sqlite:anagrafe.db")) {
            DatabaseMetaData db = con.getMetaData();
            System.out.println(db.getDatabaseProductName() + " " + db.getDatabaseProductVersion());
            try (ResultSet t = db.getTables(null, null, "%", new String[] { "TABLE" })) {
                while (t.next()) {
                    String nome = t.getString("TABLE_NAME");
                    System.out.println("== " + nome);
                    stampa(con, nome);
                }
            }
        } catch (SQLException e) {
            System.out.println("Errore del database: " + e.getMessage());
        }
    }
}
```

:::run
Premi **▶ Prova nell'editor** e aggiungi, sotto il nome del database, il nome del driver con `db.getDriverName()`. Esegui per controllare che si compili (online non c'è un database, quindi vedrai il messaggio del `catch`).
compila: getDriverName()

```java solution
import java.sql.*;

public class Main {
    public static void main(String[] args) {
        try (Connection con = DriverManager.getConnection("jdbc:sqlite:anagrafe.db")) {
            DatabaseMetaData db = con.getMetaData();
            System.out.println(db.getDatabaseProductName() + " " + db.getDatabaseProductVersion());
            System.out.println("Driver: " + db.getDriverName());
        } catch (SQLException e) {
            System.out.println("Errore del database: " + e.getMessage());
        }
    }
}
```
:::

:::lessico
- **Metadati** (metadata): informazioni che descrivono i dati, come il nome e il tipo delle colonne di una tabella.
- **Programma generico** (generic program): un programma che funziona con strutture di dati diverse ricavandone la forma dai metadati.
- **Catalogo del database** (data dictionary, catalog): l'elenco delle tabelle e delle colonne di un database, letto con `DatabaseMetaData`.
:::

## Sfida
:::sfida
La stampa generica di una tabella, guidata dai metadati. La prima riga dell'input descrive le colonne come `nome:TIPO` separati da spazi (`TIPO` è `INTEGER`, `REAL` o `TEXT`); le righe successive sono i dati, campi separati da `;`, fino a `fine`. Un campo vuoto vale `NULL`. Stampa la tabella con le intestazioni e, per ogni colonna, una larghezza pari al testo più lungo tra intestazione e valori: i `TEXT` allineati a sinistra, i numeri a destra, colonne separate da ` | `. Poi una riga per colonna numerica con `media di nome: X` (2 decimali, `Locale.US`, ignorando i NULL; se sono tutti NULL scrivi `nessun valore`).

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String[] cols = in.nextLine().trim().split("\\s+");
        int n = cols.length;
        String[] nomi = new String[n], tipi = new String[n];
        for (int i = 0; i < n; i++) {
            String[] p = cols[i].split(":");
            nomi[i] = p[0];
            tipi[i] = p[1];
        }
        List<String[]> righe = new ArrayList<>();
        String r = in.nextLine();
        while (!r.equals("fine")) {
            righe.add(r.split(";", -1));
            r = in.nextLine();
        }
        // calcola le larghezze, stampa la tabella e le medie
    }
}
```

```test
nome:TEXT eta:INTEGER provincia:TEXT media:REAL
Ada;36;MI;8.5
Bartolomeo;;TO;6
Cleo;17;MI;
fine
>>>
nome       | eta  | provincia | media
Ada        |   36 | MI        |   8.5
Bartolomeo | NULL | TO        |     6
Cleo       |   17 | MI        |  NULL
media di eta: 26.50
media di media: 7.25
```

```test
x:INTEGER
;
fine
>>>
x   
NULL
media di x: nessun valore
```

hint: Le larghezze: parti da `nomi[i].length()` e prendi il massimo con la lunghezza di ogni valore, scritto come apparirà (`NULL` per i campi vuoti).
hint: Per allineare: `String.format("%-" + w + "s", v)` a sinistra, `String.format("%" + w + "s", v)` a destra; unisci le celle con `String.join(" | ", …)`. Stampa la riga senza togliere gli spazi finali.

```java solution
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String[] cols = in.nextLine().trim().split("\\s+");
        int n = cols.length;
        String[] nomi = new String[n], tipi = new String[n];
        for (int i = 0; i < n; i++) {
            String[] p = cols[i].split(":");
            nomi[i] = p[0];
            tipi[i] = p[1];
        }
        List<String[]> righe = new ArrayList<>();
        String r = in.nextLine();
        while (!r.equals("fine")) {
            righe.add(r.split(";", -1));
            r = in.nextLine();
        }
        int[] w = new int[n];
        for (int i = 0; i < n; i++) {
            w[i] = nomi[i].length();
            for (String[] riga : righe) {
                String v = i < riga.length ? riga[i] : "";
                w[i] = Math.max(w[i], v.isEmpty() ? 4 : v.length());
            }
        }
        List<String> cella = new ArrayList<>();
        for (int i = 0; i < n; i++) cella.add(String.format("%-" + w[i] + "s", nomi[i]));
        System.out.println(String.join(" | ", cella));
        for (String[] riga : righe) {
            cella.clear();
            for (int i = 0; i < n; i++) {
                String v = i < riga.length ? riga[i] : "";
                if (v.isEmpty()) v = "NULL";
                cella.add(tipi[i].equals("TEXT") ? String.format("%-" + w[i] + "s", v) : String.format("%" + w[i] + "s", v));
            }
            System.out.println(String.join(" | ", cella));
        }
        for (int i = 0; i < n; i++) {
            if (tipi[i].equals("TEXT")) continue;
            double somma = 0;
            int quanti = 0;
            for (String[] riga : righe) {
                String v = i < riga.length ? riga[i] : "";
                if (!v.isEmpty()) {
                    somma += Double.parseDouble(v);
                    quanti++;
                }
            }
            System.out.println("media di " + nomi[i] + ": " + (quanti == 0 ? "nessun valore" : String.format(Locale.US, "%.2f", somma / quanti)));
        }
    }
}
```
:::

:::recap
- INSERT, UPDATE, DELETE con executeUpdate, che restituisce le righe interessate; RETURN_GENERATED_KEYS per l'id nuovo.
- Gli errori arrivano come SQLException: getMessage, getSQLState, getErrorCode.
- SELECT parametriche con PreparedStatement; il ResultSet è un cursore che avanza con next(); wasNull distingue NULL da zero.
- I metadati (ResultSetMetaData, DatabaseMetaData) descrivono colonne e tabelle e permettono programmi generici.
:::
