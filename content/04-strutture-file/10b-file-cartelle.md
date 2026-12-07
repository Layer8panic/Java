---
id: c4-cartelle
title: File e cartelle: le classi File e Files
goal: Creare, elencare, copiare, rinominare e cancellare file e cartelle da un programma Java.
minutes: 20
---

## La classe File
Finora hai letto e scritto il **contenuto** dei file. Per lavorare sui file come **oggetti del file system** (sapere se esistono, quanto sono grandi, creare cartelle, rinominare, cancellare) c'è la classe `java.io.File`.

Un oggetto `File` rappresenta un **percorso** (*path*): creare l'oggetto non crea il file sul disco.

| Metodo | Che cosa fa |
|---|---|
| `exists()` | il file o la cartella esiste? |
| `isFile()`, `isDirectory()` | è un file normale? è una cartella? |
| `getName()`, `getPath()`, `getParent()` | nome, percorso, cartella che lo contiene |
| `length()` | dimensione in byte |
| `createNewFile()` | crea un file vuoto (false se esisteva già) |
| `mkdir()`, `mkdirs()` | crea una cartella (`mkdirs` anche quelle intermedie) |
| `list()`, `listFiles()` | i nomi o gli oggetti `File` contenuti in una cartella |
| `renameTo(altro)` | rinomina o sposta |
| `delete()` | cancella (una cartella solo se è vuota) |

I metodi che modificano il disco restituiscono `true` se l'operazione è riuscita: va **controllato**, perché un file può essere bloccato, la cartella può non esistere o mancare il permesso di scrittura.

```java run
import java.io.*;
import java.util.Arrays;

public class Main {
    public static void main(String[] args) throws IOException {
        File cartella = new File("archivio/2026");
        System.out.println("esiste? " + cartella.exists());
        System.out.println("creata? " + cartella.mkdirs());

        for (String nome : new String[] { "voti.txt", "assenze.txt", "note.txt" }) {
            try (PrintWriter out = new PrintWriter(new FileWriter(new File(cartella, nome)))) {
                out.print(nome.toUpperCase());           // un po' di contenuto
            }
        }
        String[] nomi = cartella.list();
        Arrays.sort(nomi);                                // l'ordine di list() non è garantito
        for (String n : nomi) {
            File f = new File(cartella, n);
            System.out.println(n + " " + f.length() + " byte");
        }

        File vecchio = new File(cartella, "note.txt");
        System.out.println("rinominato? " + vecchio.renameTo(new File(cartella, "osservazioni.txt")));
        System.out.println("cancellato? " + new File(cartella, "assenze.txt").delete());
        String[] rimasti = cartella.list();
        Arrays.sort(rimasti);
        System.out.println(Arrays.toString(rimasti) + " in " + cartella.getPath() + " (padre: " + cartella.getParent() + ")");
        System.out.println("cartella cancellata? " + cartella.delete());   // non è vuota: false
    }
}
```

```output
esiste? false
creata? true
assenze.txt 11 byte
note.txt 8 byte
voti.txt 8 byte
rinominato? true
cancellato? true
[osservazioni.txt, voti.txt] in archivio/2026 (padre: archivio)
cartella cancellata? false
```

> I percorsi relativi come `archivio/2026` partono dalla **cartella di lavoro**, quella da cui hai avviato il programma. Il separatore `/` funziona su tutti i sistemi (Windows usa anche `\\`); per costruire percorsi portabili usa il costruttore `new File(cartella, nome)`.

:::quiz
? `new File("dati.txt")` crea il file sul disco?
- Sì, vuoto
+ No: crea solo l'oggetto che rappresenta il percorso
- Sì, ma solo se la cartella esiste
> Il file nasce quando ci scrivi o chiami createNewFile().
:::

:::lessico
- **File system** (file system): il modo in cui il sistema operativo organizza file e cartelle sul disco.
- **Percorso** (path): l'indirizzo di un file a partire da una cartella, come `archivio/2026/voti.txt`.
- **Percorso relativo e assoluto** (relative/absolute path): relativo alla cartella di lavoro, oppure completo a partire dalla radice del disco.
- **Cartella di lavoro** (working directory): la cartella da cui parte il programma, punto di partenza dei percorsi relativi.
- **Directory** (directory): il nome tecnico della cartella, un contenitore di file e di altre cartelle.
:::

## La classe Files e la copia di backup
Dal Java 7 esiste anche `java.nio.file.Files`, con metodi statici più comodi e messaggi d'errore più chiari (lanciano eccezioni invece di restituire `false`). Lavora con oggetti `Path`, creati con `Path.of("percorso")`.

| Metodo | Che cosa fa |
|---|---|
| `Files.exists(p)`, `Files.isDirectory(p)` | controlli |
| `Files.size(p)` | dimensione in byte |
| `Files.createDirectories(p)` | crea la cartella e quelle intermedie |
| `Files.copy(da, a)` | copia un file (con `StandardCopyOption.REPLACE_EXISTING` sovrascrive) |
| `Files.move(da, a)` | sposta o rinomina |
| `Files.delete(p)`, `Files.deleteIfExists(p)` | cancella |
| `Files.list(cartella)` | il contenuto di una cartella |
| `Files.readString(p)`, `Files.writeString(p, testo)` | legge o scrive tutto il testo in un colpo |

Un uso tipico è la **copia di backup**: prima di modificare un file importante se ne fa una copia.

```java run
import java.io.IOException;
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Path dati = Path.of("rubrica.txt");
        Files.writeString(dati, "Ada;333\nBob;347\n");

        Path backup = Path.of("backup", "rubrica.bak");
        Files.createDirectories(backup.getParent());
        Files.copy(dati, backup, StandardCopyOption.REPLACE_EXISTING);

        Files.writeString(dati, "Cleo;320\n", StandardOpenOption.APPEND);   // modifico l'originale
        System.out.println("originale: " + Files.size(dati) + " byte");
        System.out.println("backup:    " + Files.size(backup) + " byte");
        System.out.print(Files.readString(backup));

        try {
            Files.delete(Path.of("non-esiste.txt"));
        } catch (NoSuchFileException e) {
            System.out.println("Impossibile cancellare: " + e.getMessage());
        }
    }
}
```

```output
originale: 25 byte
backup:    16 byte
Ada;333
Bob;347
Impossibile cancellare: non-esiste.txt
```

:::run
Premi **▶ Prova nell'editor** sull'esempio del backup e, alla fine, sposta il backup in `backup/vecchio.bak` con `Files.move` e stampa se `backup/rubrica.bak` esiste ancora.
expect: esiste ancora? false

```java solution
import java.io.IOException;
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Path dati = Path.of("rubrica.txt");
        Files.writeString(dati, "Ada;333\nBob;347\n");
        Path backup = Path.of("backup", "rubrica.bak");
        Files.createDirectories(backup.getParent());
        Files.copy(dati, backup, StandardCopyOption.REPLACE_EXISTING);
        Files.move(backup, Path.of("backup", "vecchio.bak"));
        System.out.println("esiste ancora? " + Files.exists(backup));
    }
}
```
:::

:::lessico
- **Copia di backup** (backup): una copia di sicurezza di un file, da cui ripartire se l'originale si rovina.
- **Sovrascrivere un file** (overwrite): sostituire il contenuto di un file esistente con un contenuto nuovo.
- **Accodare** (append): aggiungere dati alla fine di un file senza cancellare quelli che c'erano.
:::

## Sfida
:::sfida
Un piccolo **terminale** che lavora davvero sul disco. Esegui i comandi letti riga per riga fino a `fine`:

- `mkdir percorso` → crea la cartella (anche intermedie) e stampa `ok`, oppure `esiste già`
- `scrivi percorso testo…` → scrive il testo (il resto della riga) nel file e stampa `ok`; se la cartella non esiste stampa `errore: cartella mancante`
- `ls percorso` → stampa i nomi contenuti in ordine alfabetico, le cartelle con `/` finale, separati da spazio; `vuota` se non c'è niente; `errore: non è una cartella` se non lo è
- `size percorso` → la dimensione in byte del file, oppure `errore: non esiste`
- `rm percorso` → cancella e stampa `ok`, oppure `errore: impossibile cancellare`

Usa la classe `File`.

```java starter
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            String[] p = riga.split(" ", 3);
            File f = new File(p[1]);
            // esegui il comando p[0]
            riga = in.nextLine();
        }
    }
}
```

```test
mkdir scuola/3B
mkdir scuola/3B
scrivi scuola/3B/voti.txt 7 8 9
scrivi scuola/4A/voti.txt 6
ls scuola
ls scuola/3B
size scuola/3B/voti.txt
size scuola/3B/nulla.txt
rm scuola/3B
rm scuola/3B/voti.txt
ls scuola/3B
ls scuola/3B/x
rm scuola/3B
fine
>>>
ok
esiste già
ok
errore: cartella mancante
3B/
voti.txt
5
errore: non esiste
errore: impossibile cancellare
ok
vuota
errore: non è una cartella
ok
```

```test
ls nuova
mkdir nuova
ls nuova
fine
>>>
errore: non è una cartella
ok
vuota
```

hint: `mkdir`: `if (f.exists()) … else if (f.mkdirs()) …`. `scrivi`: controlla `f.getParentFile() != null && !f.getParentFile().exists()`, poi `try (PrintWriter out = new PrintWriter(new FileWriter(f))) { out.print(p[2]); }`.
hint: `ls`: `File[] figli = f.listFiles();` è `null` se non è una cartella. Metti i nomi (con `/` per le cartelle) in una lista, ordinala e uniscila con `String.join(" ", …)`.

```java solution
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        String riga = in.nextLine();
        while (!riga.equals("fine")) {
            String[] p = riga.split(" ", 3);
            File f = new File(p[1]);
            switch (p[0]) {
                case "mkdir" -> {
                    if (f.exists()) System.out.println("esiste già");
                    else System.out.println(f.mkdirs() ? "ok" : "errore");
                }
                case "scrivi" -> {
                    File padre = f.getParentFile();
                    if (padre != null && !padre.exists()) {
                        System.out.println("errore: cartella mancante");
                    } else {
                        try (PrintWriter out = new PrintWriter(new FileWriter(f))) {
                            out.print(p.length > 2 ? p[2] : "");
                        }
                        System.out.println("ok");
                    }
                }
                case "ls" -> {
                    File[] figli = f.listFiles();
                    if (figli == null) {
                        System.out.println("errore: non è una cartella");
                    } else if (figli.length == 0) {
                        System.out.println("vuota");
                    } else {
                        List<String> nomi = new ArrayList<>();
                        for (File x : figli) nomi.add(x.getName() + (x.isDirectory() ? "/" : ""));
                        Collections.sort(nomi);
                        System.out.println(String.join(" ", nomi));
                    }
                }
                case "size" -> System.out.println(f.isFile() ? String.valueOf(f.length()) : "errore: non esiste");
                case "rm" -> System.out.println(f.delete() ? "ok" : "errore: impossibile cancellare");
                default -> System.out.println("comando sconosciuto");
            }
            riga = in.nextLine();
        }
    }
}
```
:::

:::recap
- `File` rappresenta un percorso: exists, isFile, isDirectory, length, mkdir/mkdirs, list/listFiles, renameTo, delete.
- I metodi di `File` che modificano il disco restituiscono true/false: controlla sempre il risultato.
- `Files` e `Path` (java.nio.file) offrono copy, move, delete, createDirectories, size, readString, writeString con eccezioni chiare.
- Prima di modificare un file importante, fai una copia di backup.
:::
