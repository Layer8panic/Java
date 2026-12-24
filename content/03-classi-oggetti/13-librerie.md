---
id: c3-13
title: Le librerie di Java e le API
goal: Orientarsi nei package, importare classi e leggere la documentazione delle API.
minutes: 20
---

## Package e import
Le migliaia di classi della libreria standard sono organizzate in **package** (pacchetti), come cartelle. Per usare una classe di un altro package si scrive in cima al file un'**importazione**, `import java.util.Scanner;`. L'alternativa è usare ogni volta il **nome completo**, `java.util.Scanner`:

| Package | Contiene |
|---|---|
| `java.lang` | String, Math, Integer, System… (importato in automatico) |
| `java.util` | Scanner, ArrayList, HashMap, Random, Arrays… |
| `java.io` | file e flussi: BufferedReader, FileWriter… |
| `java.nio.file` | file moderni: Files, Path |
| `java.time` | date e orari: LocalDate, LocalTime, Duration |
| `java.sql` | accesso ai database (JDBC) |
| `javax.swing`, `java.awt` | interfacce grafiche |

Con `import java.util.*;` si importano in un colpo solo tutte le classi di un package. L'insieme dei metodi pubblici delle classi di una **libreria** si chiama **API** (*Application Programming Interface*): è la loro «interfaccia», nel senso che hai visto con l'information hiding.

:::quiz
? Quale import serve per usare la classe `LocalDate`?
- `import java.util.LocalDate;`
+ `import java.time.LocalDate;`
- Nessuno, è in java.lang
> Le date e gli orari stanno nel package java.time.
:::

## Qualche classe utile
Tre classi che userai spesso: `LocalDate` per le date, `ChronoUnit` per misurare il tempo tra due date, `Random` per i numeri casuali.

```java run
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Random;

public class Main {
    public static void main(String[] args) {
        LocalDate nascita = LocalDate.of(2009, 3, 14);
        LocalDate oggi = LocalDate.of(2026, 12, 7);
        System.out.println("Giorni vissuti: " + ChronoUnit.DAYS.between(nascita, oggi));
        System.out.println("Anni: " + ChronoUnit.YEARS.between(nascita, oggi));
        System.out.println("Tra 100 giorni: " + oggi.plusDays(100));
        System.out.println("È domenica? " + (oggi.getDayOfWeek() == DayOfWeek.SUNDAY));

        Random r = new Random(42);          // seme fisso: stessi numeri a ogni esecuzione
        int dado = r.nextInt(6) + 1;        // da 1 a 6
        System.out.println("Dado: " + dado);

        System.out.println(Integer.MAX_VALUE + " " + Double.compare(2.5, 3.0) + " " + Character.isDigit('7'));
    }
}
```

```output
Giorni vissuti: 6477
Anni: 17
Tra 100 giorni: 2027-03-17
È domenica? false
Dado: 3
2147483647 -1 true
```

> In un programma vero si usa `LocalDate.now()` per la data di oggi e `new Random()` senza seme per numeri sempre diversi. Qui li fissiamo, così l'output non cambia.

:::run
Premi **▶ Prova nell'editor** e stampa anche il giorno della settimana della data di nascita con `nascita.getDayOfWeek()`.
expect: SATURDAY

```java solution
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Random;

public class Main {
    public static void main(String[] args) {
        LocalDate nascita = LocalDate.of(2009, 3, 14);
        LocalDate oggi = LocalDate.of(2026, 12, 7);
        System.out.println("Giorni vissuti: " + ChronoUnit.DAYS.between(nascita, oggi));
        System.out.println("Anni: " + ChronoUnit.YEARS.between(nascita, oggi));
        System.out.println("Tra 100 giorni: " + oggi.plusDays(100));
        System.out.println("È domenica? " + (oggi.getDayOfWeek() == DayOfWeek.SUNDAY));
        System.out.println(nascita.getDayOfWeek());

        Random r = new Random(42);
        int dado = r.nextInt(6) + 1;
        System.out.println("Dado: " + dado);

        System.out.println(Integer.MAX_VALUE + " " + Double.compare(2.5, 3.0) + " " + Character.isDigit('7'));
    }
}
```
:::

## Leggere la documentazione
La documentazione ufficiale delle API (cerca «Java SE 25 API») è generata con javadoc, proprio come hai imparato. Per ogni classe trovi la descrizione, i costruttori e i metodi con parametri, valore restituito ed eccezioni. Tienila sempre a portata di mano: nessuno conosce a memoria tutte le classi, nemmeno chi programma da vent'anni.

:::quiz
? Nella documentazione di `LocalDate` trovi `LocalDate plusWeeks(long weeksToAdd)`. Che cosa ti dice questa riga?
- Che il metodo modifica la data e non restituisce niente
  ! Il tipo scritto prima del nome è quello restituito: qui è `LocalDate`, non `void`.
+ Che riceve un numero di settimane e restituisce una data
- Che bisogna passargli un'altra data
> Tipo restituito, nome, parametri: la firma dice già quasi tutto quello che serve per usare il metodo.
:::

:::lessico
- **Libreria** (library): un insieme di classi già scritte e pronte da usare nei propri programmi.
- **Pacchetto** (package): un gruppo di classi correlate con un nome comune, come java.util.
- **Importazione** (import): l'istruzione che permette di usare una classe di un altro pacchetto con il suo nome breve.
- **API** (Application Programming Interface): l'insieme delle classi e dei metodi che una libreria mette a disposizione dei programmatori.
- **Nome completo** (fully qualified name): il nome della classe preceduto da quello del pacchetto, come java.util.ArrayList.
:::

## Sfida
:::sfida
Leggi due date nel formato `AAAA-MM-GG` (per esempio `2026-12-25`) con `LocalDate.parse` e stampa quanti giorni passano dalla prima alla seconda e il giorno della settimana della seconda **in italiano** (usa un array con i nomi, indicizzato con `getDayOfWeek().getValue()`, che va da 1 = lunedì a 7 = domenica).

```java starter
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        LocalDate a = LocalDate.parse(in.next());
        LocalDate b = LocalDate.parse(in.next());
        String[] giorni = {"lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"};
        // stampa i giorni di distanza e il giorno della settimana di b
    }
}
```

```test
2026-12-07
2026-12-25
>>>
Giorni: 18
Giorno: venerdì
```

```test
2027-01-01
2027-03-01
>>>
Giorni: 59
Giorno: lunedì
```

hint: `ChronoUnit.DAYS.between(a, b)`
hint: `giorni[b.getDayOfWeek().getValue() - 1]`

```java solution
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        LocalDate a = LocalDate.parse(in.next());
        LocalDate b = LocalDate.parse(in.next());
        String[] giorni = {"lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"};
        System.out.println("Giorni: " + ChronoUnit.DAYS.between(a, b));
        System.out.println("Giorno: " + giorni[b.getDayOfWeek().getValue() - 1]);
    }
}
```
:::

:::recap
- Le classi sono organizzate in package; java.lang è importato in automatico.
- import java.util.Random; oppure import java.util.*;
- API = i metodi pubblici di una libreria; si consultano nella documentazione javadoc ufficiale.
- Classi utili: LocalDate e ChronoUnit (java.time), Random, Arrays, Collections (java.util).
:::
