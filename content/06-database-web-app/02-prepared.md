---
id: c6-02
title: PreparedStatement e SQL injection
goal: Passare i dati alle query in modo sicuro con PreparedStatement e usare le transazioni.
minutes: 20
---

## Il pericolo: SQL injection
Immagina un login che costruisce la query **unendo stringhe** con quello che scrive l'utente:

```java
String sql = "SELECT * FROM utenti WHERE nome = '" + nome + "' AND password = '" + pw + "'";
```

Se nel campo password qualcuno scrive `' OR '1'='1`, la query diventa:

```sql
SELECT * FROM utenti WHERE nome = 'admin' AND password = '' OR '1'='1'
```

La condizione è sempre vera: entra senza conoscere la password. È la **SQL injection**, in italiano **iniezione SQL**, uno degli attacchi più comuni al mondo. Il programma seguente costruisce la query come farebbe quel login:

```java run
public class Main {
    static String query(String nome, String pw) {
        return "SELECT * FROM utenti WHERE nome = '" + nome + "' AND password = '" + pw + "'";
    }

    public static void main(String[] args) {
        System.out.println(query("ada", "segreta"));
        System.out.println(query("admin", "' OR '1'='1"));
        System.out.println(query("x'; DROP TABLE utenti; --", "a"));
    }
}
```

```output
SELECT * FROM utenti WHERE nome = 'ada' AND password = 'segreta'
SELECT * FROM utenti WHERE nome = 'admin' AND password = '' OR '1'='1'
SELECT * FROM utenti WHERE nome = 'x'; DROP TABLE utenti; --' AND password = 'a'
```

:::run
Premi **▶ Prova nell'editor** e mettiti nei panni di chi attacca: chiama `query` con un nome utente che entra come `admin` e trasforma in un commento, con `--`, tutto il controllo della password.
expect: --' AND password

```java solution
public class Main {
    static String query(String nome, String pw) {
        return "SELECT * FROM utenti WHERE nome = '" + nome + "' AND password = '" + pw + "'";
    }

    public static void main(String[] args) {
        System.out.println(query("admin'--", "qualsiasi"));
    }
}
```
:::

## La soluzione: PreparedStatement
Con un **PreparedStatement**, un'**istruzione preparata**, la query si scrive con dei segnaposto `?`; i valori si passano a parte con `setString`, `setInt`, `setDouble`… Il driver li tratta sempre come **dati**, mai come codice SQL: l'iniezione diventa impossibile. In più la query viene preparata una volta e si può eseguire più volte, più velocemente.

```java run noverify
import java.sql.*;

public class Main {
    static boolean login(Connection con, String nome, String pw) throws SQLException {
        String sql = "SELECT COUNT(*) FROM utenti WHERE nome = ? AND password = ?";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, nome);                   // i segnaposto si contano da 1
            ps.setString(2, pw);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() && rs.getInt(1) == 1;
            }
        }
    }

    public static void main(String[] args) {
        try (Connection con = DriverManager.getConnection("jdbc:sqlite:utenti.db")) {
            System.out.println(login(con, "admin", "' OR '1'='1"));   // false: è solo una password strana
        } catch (SQLException e) {
            System.out.println("Errore del database: " + e.getMessage());
        }
    }
}
```

>! Regola senza eccezioni: **i dati dell'utente non si concatenano mai in una query**. Sempre `?` e `set…`. (E le password vere non si salvano in chiaro: si salva una loro *impronta* calcolata con un algoritmo apposito, come bcrypt.)

:::quiz
? Con un PreparedStatement l'utente scrive `' OR '1'='1` come password. Che cosa succede?
- Entra comunque
+ Il testo viene cercato come password letterale e il login fallisce
- Il programma lancia un'eccezione
> Il valore passato con setString non fa mai parte del codice SQL.
:::

## Le transazioni
Un bonifico sono due UPDATE: togliere da un conto e aggiungere all'altro. Se il secondo fallisce, il primo non deve restare. Una **transazione** raggruppa più comandi in un'unità «tutto o niente»: alla fine si fa `commit()` per confermare o `rollback()` per annullare tutto. **Conferma e annullamento** sono le due sole uscite possibili.

```java
con.setAutoCommit(false);                  // da qui i comandi restano in sospeso
try (PreparedStatement togli = con.prepareStatement("UPDATE conti SET saldo = saldo - ? WHERE id = ?");
     PreparedStatement metti = con.prepareStatement("UPDATE conti SET saldo = saldo + ? WHERE id = ?")) {
    togli.setDouble(1, 100); togli.setInt(2, 1); togli.executeUpdate();
    metti.setDouble(1, 100); metti.setInt(2, 2); metti.executeUpdate();
    con.commit();                          // conferma tutto insieme
} catch (SQLException e) {
    con.rollback();                        // annulla tutto
    throw e;
}
```

:::quiz
? Nel bonifico il primo UPDATE riesce, il secondo lancia un'eccezione. Che cosa fa `rollback()`?
- Riprova il secondo UPDATE
- Annulla solo il secondo
  ! Quello è già fallito da solo. Il problema è il primo, che era riuscito.
+ Annulla anche il primo: i soldi tornano sul conto di partenza
> Senza transazione i 100 euro sarebbero spariti: tolti da un conto e mai arrivati sull'altro.
:::

:::lessico
- **Iniezione SQL** (SQL injection): l'attacco che inserisce comandi SQL dentro i dati scritti dall'utente.
- **Istruzione preparata** (prepared statement): una query precompilata con segnaposto ? a cui i valori vengono passati separatamente.
- **Segnaposto** (placeholder, bind parameter): il punto interrogativo che nella query indica dove andrà un valore.
- **Transazione** (transaction): un gruppo di operazioni sul database che vengono confermate tutte insieme o annullate tutte.
- **Conferma e annullamento** (commit and rollback): le operazioni che rendono definitive o cancellano le modifiche di una transazione.
:::

## Sfida
:::sfida
Che cosa fa un PreparedStatement con i valori? Scrivi `static String prepara(String sql, List<String> valori)` che sostituisce ogni `?` con il valore corrispondente **messo tra apici e con gli apici interni raddoppiati** (`l'ape` → `'l''ape'`), così nessun valore può uscire dalla stringa SQL. Se il numero di `?` e di valori è diverso lancia `IllegalArgumentException("attesi N valori, ricevuti M")`. Il main legge la query (prima riga) e i valori (una riga ciascuno) fino a `fine`.

```java starter
import java.util.*;

public class Main {
    static String prepara(String sql, List<String> valori) {
        return sql;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String sql = in.nextLine();
        List<String> valori = new ArrayList<>();
        String v = in.nextLine();
        while (!v.equals("fine")) {
            valori.add(v);
            v = in.nextLine();
        }
        try {
            System.out.println(prepara(sql, valori));
        } catch (IllegalArgumentException e) {
            System.out.println("Errore: " + e.getMessage());
        }
    }
}
```

```test
SELECT * FROM utenti WHERE nome = ? AND password = ?
admin
' OR '1'='1
fine
>>>
SELECT * FROM utenti WHERE nome = 'admin' AND password = ''' OR ''1''=''1'
```

```test
INSERT INTO libri (titolo) VALUES (?)
L'isola di Arturo
fine
>>>
INSERT INTO libri (titolo) VALUES ('L''isola di Arturo')
```

```test
DELETE FROM utenti WHERE id = ?
fine
>>>
Errore: attesi 1 valori, ricevuti 0
```

hint: Conta prima i `?` con un ciclo sui caratteri; poi costruisci il risultato con uno `StringBuilder`, usando un indice per il prossimo valore.
hint: `"'" + valore.replace("'", "''") + "'"`

```java solution
import java.util.*;

public class Main {
    static String prepara(String sql, List<String> valori) {
        int segnaposto = 0;
        for (char c : sql.toCharArray()) if (c == '?') segnaposto++;
        if (segnaposto != valori.size()) {
            throw new IllegalArgumentException("attesi " + segnaposto + " valori, ricevuti " + valori.size());
        }
        StringBuilder sb = new StringBuilder();
        int k = 0;
        for (char c : sql.toCharArray()) {
            if (c == '?') {
                sb.append('\'').append(valori.get(k++).replace("'", "''")).append('\'');
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String sql = in.nextLine();
        List<String> valori = new ArrayList<>();
        String v = in.nextLine();
        while (!v.equals("fine")) {
            valori.add(v);
            v = in.nextLine();
        }
        try {
            System.out.println(prepara(sql, valori));
        } catch (IllegalArgumentException e) {
            System.out.println("Errore: " + e.getMessage());
        }
    }
}
```
:::

:::recap
- Concatenare i dati dell'utente in una query apre alla SQL injection.
- PreparedStatement: segnaposto ?, valori con setString/setInt/setDouble (da 1), poi executeQuery o executeUpdate.
- Le transazioni (setAutoCommit(false), commit, rollback) rendono un gruppo di comandi «tutto o niente».
- Le password non si salvano in chiaro.
:::
