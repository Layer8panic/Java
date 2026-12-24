---
id: c4-11
title: File di testo, CSV e StringTokenizer
goal: Elaborare file di testo con dati separati da delimitatori, usare StringTokenizer, split e la classe Files.
minutes: 25
---

## I file CSV
Un modo comune di salvare una tabella è il **file CSV** (*Comma Separated Values*), un file di testo semplice: una riga per record, campi separati da un delimitatore (virgola o punto e virgola). Excel e i fogli di calcolo li aprono direttamente.

```text
nome;classe;media
Anna;4A;8.25
Marco;4B;6.5
```

Leggere un testo per ricostruire i dati che contiene si chiama **analisi del testo** (*parsing*); dividere una riga nei suoi pezzi è la **suddivisione in token**. Ci sono due strumenti: `StringTokenizer`, la classe storica di `java.util` che scorre i **token** uno alla volta, e `split`, che conosci già.

```java run
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) {
        StringTokenizer st = new StringTokenizer("Anna;4A;8.25", ";");
        System.out.println("token: " + st.countTokens());
        while (st.hasMoreTokens()) {
            System.out.println("[" + st.nextToken() + "]");
        }

        String[] campi = "Marco;;6.5".split(";");      // la soluzione moderna
        System.out.println(campi.length + " campi, il secondo è vuoto: " + campi[1].isEmpty());
        StringTokenizer st2 = new StringTokenizer("Marco;;6.5", ";");
        System.out.println(st2.countTokens() + " token: StringTokenizer salta i campi vuoti");
    }
}
```

```output
token: 3
[Anna]
[4A]
[8.25]
3 campi, il secondo è vuoto: true
2 token: StringTokenizer salta i campi vuoti
```

> La documentazione ufficiale considera StringTokenizer una classe di compatibilità e consiglia `split`. Con i CSV `split` è anche più sicuro, perché un campo vuoto resta al suo posto invece di spostare tutti gli altri.

:::quiz
? `"a,,b".split(",")` quanti elementi restituisce?
- 2
+ 3
- 1
> ["a", "", "b"]: il campo vuoto viene mantenuto.
:::

## Leggere un CSV in oggetti
Lo schema tipico: si legge riga per riga, si divide, si convertono i campi e si crea un oggetto. Le righe sbagliate si **scartano con un messaggio**, senza bloccare tutto. La classe `Files` (`java.nio.file`) offre scorciatoie comode per file piccoli.

```java run
import java.io.IOException;
import java.nio.file.*;
import java.util.*;

record Studente(String nome, String classe, double media) { }

public class Main {
    public static void main(String[] args) throws IOException {
        Path p = Path.of("classe.csv");
        Files.write(p, List.of("nome;classe;media", "Anna;4A;8.25", "Marco;4B;6.5", "Riga rotta", "Luca;4A;sette", "Sara;4A;7"));

        List<Studente> elenco = new ArrayList<>();
        List<String> righe = Files.readAllLines(p);
        for (int i = 1; i < righe.size(); i++) {                // salta l'intestazione
            String[] c = righe.get(i).split(";");
            try {
                elenco.add(new Studente(c[0], c[1], Double.parseDouble(c[2])));
            } catch (ArrayIndexOutOfBoundsException | NumberFormatException e) {
                System.out.println("riga " + (i + 1) + " scartata: " + righe.get(i));
            }
        }
        double somma = 0;
        for (Studente s : elenco) {
            if (s.classe().equals("4A")) somma += s.media();
        }
        System.out.println(elenco.size() + " studenti letti");
        System.out.printf("somma medie 4A: %.2f%n", somma);
    }
}
```

```output
riga 4 scartata: Riga rotta
riga 5 scartata: Luca;4A;sette
3 studenti letti
somma medie 4A: 15.25
```

> `record` (Java 16+) crea in una riga una classe immutabile con costruttore, getter (`nome()`), `equals`, `hashCode` e `toString`. È perfetta per i dati letti da un file.

:::run
Premi **▶ Prova nell'editor** e, alla fine, scrivi in `promossi.csv` i nomi degli studenti con media ≥ 7 (uno per riga, con `Files.write`), poi stampa il contenuto del file con `Files.readAllLines`.
expect: [Anna, Sara]

```java solution
import java.io.IOException;
import java.nio.file.*;
import java.util.*;

record Studente(String nome, String classe, double media) { }

public class Main {
    public static void main(String[] args) throws IOException {
        Path p = Path.of("classe.csv");
        Files.write(p, List.of("nome;classe;media", "Anna;4A;8.25", "Marco;4B;6.5", "Riga rotta", "Luca;4A;sette", "Sara;4A;7"));

        List<Studente> elenco = new ArrayList<>();
        List<String> righe = Files.readAllLines(p);
        for (int i = 1; i < righe.size(); i++) {
            String[] c = righe.get(i).split(";");
            try {
                elenco.add(new Studente(c[0], c[1], Double.parseDouble(c[2])));
            } catch (ArrayIndexOutOfBoundsException | NumberFormatException e) {
                System.out.println("riga " + (i + 1) + " scartata: " + righe.get(i));
            }
        }
        List<String> promossi = new ArrayList<>();
        for (Studente s : elenco) {
            if (s.media() >= 7) promossi.add(s.nome());
        }
        Path out = Path.of("promossi.csv");
        Files.write(out, promossi);
        System.out.println(Files.readAllLines(out));
    }
}
```
:::

:::lessico
- **File CSV** (Comma-Separated Values): un file di testo in cui ogni riga è un record e i campi sono separati da un carattere.
- **Record** (record): l'insieme dei campi che descrivono un elemento, come una riga di una tabella.
- **Campo** (field): un singolo dato di un record.
- **Suddivisione in token** (tokenizing): la divisione di un testo in parti separate da delimitatori, come fa StringTokenizer.
- **Analisi del testo** (parsing): la lettura di un testo per ricostruire i dati che contiene.
:::

## Sfida
:::sfida
Magazzino su CSV. Il programma riceve da tastiera righe `codice,descrizione,quantità,prezzo` fino a `fine` e le salva in `magazzino.csv`. Poi rilegge il file e per ogni riga valida stampa `codice: valore` (quantità · prezzo, 2 decimali); le righe con campi mancanti o numeri non validi danno `Riga N non valida` (N è la riga nel file, da 1). Alla fine stampa il valore totale e il codice del prodotto con la quantità minore.

```java starter
import java.io.*;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        // 1) salva le righe in magazzino.csv
        // 2) rileggi ed elabora
    }
}
```

```test
A1,viti,100,0.05
B7,martello,3,12.5
C2,colla,,4
D4,pinze,8,9.90
fine
>>>
A1: 5.00
B7: 37.50
Riga 3 non valida
D4: 79.20
Totale: 121.70
Scorta minima: B7
```

```test
fine
>>>
Totale: 0.00
Scorta minima: nessuna
```

hint: In lettura: `String[] c = riga.split(",");` poi `Integer.parseInt(c[2])` e `Double.parseDouble(c[3])` dentro un try che cattura `NumberFormatException | ArrayIndexOutOfBoundsException`.
hint: Per la scorta minima tieni `int minQ = Integer.MAX_VALUE; String minCod = "nessuna";`.

```java solution
import java.io.*;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        try (PrintWriter out = new PrintWriter(new FileWriter("magazzino.csv"))) {
            String r = in.nextLine();
            while (!r.equals("fine")) {
                out.println(r);
                r = in.nextLine();
            }
        }
        double totale = 0;
        int minQ = Integer.MAX_VALUE;
        String minCod = "nessuna";
        int n = 0;
        try (BufferedReader f = new BufferedReader(new FileReader("magazzino.csv"))) {
            String riga;
            while ((riga = f.readLine()) != null) {
                n++;
                String[] c = riga.split(",");
                try {
                    int q = Integer.parseInt(c[2].trim());
                    double prezzo = Double.parseDouble(c[3].trim());
                    double valore = q * prezzo;
                    System.out.printf("%s: %.2f%n", c[0], valore);
                    totale += valore;
                    if (q < minQ) {
                        minQ = q;
                        minCod = c[0];
                    }
                } catch (NumberFormatException | ArrayIndexOutOfBoundsException e) {
                    System.out.println("Riga " + n + " non valida");
                }
            }
        }
        System.out.printf("Totale: %.2f%n", totale);
        System.out.println("Scorta minima: " + minCod);
    }
}
```
:::

:::recap
- CSV: una riga per record, campi separati da un delimitatore.
- split(";") mantiene i campi vuoti; StringTokenizer (storico) li salta.
- Schema: leggi riga → dividi → converti in un try → crea l'oggetto, scartando le righe sbagliate.
- Files.readAllLines e Files.write sono comodi per file piccoli; record crea classi di dati in una riga.
:::
