---
id: c4-12
title: File strutturati e serializzazione
goal: Salvare dati in binario con DataOutputStream, accedere ai record con RandomAccessFile e salvare oggetti con la serializzazione.
minutes: 25
---

## File binari
In un file di testo il numero `1234567` occupa 7 caratteri; in un **file binario** un `int` occupa sempre **4 byte**. I file binari sono più compatti e veloci da leggere, ma non si aprono con un editor di testo: sono **file strutturati**, e chi li legge deve conoscere l'ordine e il tipo dei campi.

`DataOutputStream` e `DataInputStream` scrivono e leggono i tipi primitivi:

| Scrivi | Leggi | Byte |
|---|---|---|
| `writeInt(x)` | `readInt()` | 4 |
| `writeDouble(x)` | `readDouble()` | 8 |
| `writeBoolean(x)` | `readBoolean()` | 1 |
| `writeUTF(s)` | `readUTF()` | 2 + lunghezza |

```java run
import java.io.*;

public class Main {
    public static void main(String[] args) {
        try (DataOutputStream out = new DataOutputStream(new BufferedOutputStream(new FileOutputStream("temperature.dat")))) {
            double[] t = { 12.5, 14.0, 9.75, 16.25 };
            out.writeInt(t.length);                 // prima quanti sono
            for (double x : t) out.writeDouble(x);
        } catch (IOException e) {
            System.out.println("Errore: " + e.getMessage());
            return;
        }
        System.out.println("byte nel file: " + new File("temperature.dat").length());

        try (DataInputStream in = new DataInputStream(new BufferedInputStream(new FileInputStream("temperature.dat")))) {
            int n = in.readInt();                   // stesso ordine della scrittura
            double somma = 0;
            for (int i = 0; i < n; i++) somma += in.readDouble();
            System.out.println("media: " + somma / n);
            in.readDouble();                        // non c'è più niente
        } catch (EOFException e) {
            System.out.println("fine del file raggiunta");
        } catch (IOException e) {
            System.out.println("Errore: " + e.getMessage());
        }
    }
}
```

```output
byte nel file: 36
media: 13.125
fine del file raggiunta
```

> 4 byte per l'int più 4 × 8 per i double: 36. Leggere oltre la fine lancia `EOFException`.

:::quiz
? In un file binario scrivi un `int` e due `double`. Quanti byte occupa?
- 12
+ 20
- Dipende da quante cifre hanno i numeri
  ! È così nei file di testo. In binario ogni tipo occupa sempre lo stesso spazio.
> 4 per l'int più 8 per ognuno dei due double.
:::

## Record a lunghezza fissa e accesso diretto
Con i **record a lunghezza fissa**, tutti dello stesso numero di byte, il record numero *i* comincia al byte *i · lunghezza*. Con `RandomAccessFile` e `seek` si porta lì il **puntatore del file** e si legge subito, senza scorrere i record prima: è l'**accesso diretto** (o casuale), contrapposto all'accesso **sequenziale**.

```java run
import java.io.*;

public class Main {
    static final int LUNG = 4 + 8;                  // codice int + prezzo double

    public static void main(String[] args) throws IOException {
        try (RandomAccessFile f = new RandomAccessFile("listino.dat", "rw")) {
            f.setLength(0);                         // svuota il file
            int[] codici = { 101, 102, 103, 104 };
            double[] prezzi = { 2.5, 7.0, 1.2, 15.0 };
            for (int i = 0; i < codici.length; i++) {
                f.writeInt(codici[i]);
                f.writeDouble(prezzi[i]);
            }
            System.out.println("record: " + f.length() / LUNG);

            f.seek(2 * LUNG);                       // salta direttamente al terzo record
            System.out.println("terzo: " + f.readInt() + " " + f.readDouble());

            f.seek(1 * LUNG + 4);                   // modifica il prezzo del secondo
            f.writeDouble(6.5);
            f.seek(1 * LUNG);
            System.out.println("secondo: " + f.readInt() + " " + f.readDouble());
        }
    }
}
```

```output
record: 4
terzo: 103 1.2
secondo: 102 6.5
```

:::quiz
? Record da 12 byte: a quale posizione inizia il record numero 5 (contando da 0)?
- 5
- 17
+ 60
> 5 · 12 = 60.
:::

## La serializzazione
Salvare un oggetto campo per campo è noioso. Con la **serializzazione** `ObjectOutputStream` scrive **l'oggetto intero**, comprese le liste e gli oggetti a cui fa riferimento, e `ObjectInputStream` lo ricostruisce. Basta che la classe implementi l'interfaccia `Serializable`, che non ha metodi: è solo un «permesso».

```java run
import java.io.*;
import java.util.ArrayList;
import java.util.List;

class Contatto implements Serializable {
    private static final long serialVersionUID = 1L;  // versione del formato
    final String nome;
    final String telefono;
    transient int visualizzazioni;                     // transient: non viene salvato

    Contatto(String nome, String telefono) { this.nome = nome; this.telefono = telefono; }

    @Override
    public String toString() { return nome + " " + telefono + " (" + visualizzazioni + ")"; }
}

public class Main {
    public static void main(String[] args) throws IOException, ClassNotFoundException {
        List<Contatto> rubrica = new ArrayList<>();
        rubrica.add(new Contatto("Ada", "333 1234567"));
        rubrica.add(new Contatto("Bob", "347 7654321"));
        rubrica.get(0).visualizzazioni = 9;

        try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream("rubrica.ser"))) {
            out.writeObject(rubrica);                  // tutta la lista in un colpo
        }

        try (ObjectInputStream in = new ObjectInputStream(new FileInputStream("rubrica.ser"))) {
            @SuppressWarnings("unchecked")
            List<Contatto> letta = (List<Contatto>) in.readObject();
            System.out.println(letta);
        }
    }
}
```

```output
[Ada 333 1234567 (0), Bob 347 7654321 (0)]
```

>! Se una classe contenuta nell'oggetto non è `Serializable`, la scrittura lancia `NotSerializableException`. E se modifichi la classe dopo aver salvato, il file vecchio potrebbe non essere più leggibile: è il motivo di `serialVersionUID`.

:::run
Premi **▶ Prova nell'editor** e togli `implements Serializable` dalla classe: quale eccezione ottieni? Poi rimettilo e, prima del salvataggio, aggiungi alla rubrica anche `Cleo`.
expect: Cleo

```java solution
import java.io.*;
import java.util.ArrayList;
import java.util.List;

class Contatto implements Serializable {
    private static final long serialVersionUID = 1L;
    final String nome;
    final String telefono;
    transient int visualizzazioni;

    Contatto(String nome, String telefono) { this.nome = nome; this.telefono = telefono; }

    @Override
    public String toString() { return nome + " " + telefono + " (" + visualizzazioni + ")"; }
}

public class Main {
    public static void main(String[] args) throws IOException, ClassNotFoundException {
        List<Contatto> rubrica = new ArrayList<>();
        rubrica.add(new Contatto("Ada", "333 1234567"));
        rubrica.add(new Contatto("Bob", "347 7654321"));
        rubrica.add(new Contatto("Cleo", "320 1112223"));

        try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream("rubrica.ser"))) {
            out.writeObject(rubrica);
        }

        try (ObjectInputStream in = new ObjectInputStream(new FileInputStream("rubrica.ser"))) {
            @SuppressWarnings("unchecked")
            List<Contatto> letta = (List<Contatto>) in.readObject();
            System.out.println(letta);
        }
    }
}
```
:::

:::lessico
- **File binario** (binary file): un file che contiene dati in formato interno, non leggibile come testo.
- **Record a lunghezza fissa** (fixed-length record): un record che occupa sempre lo stesso numero di byte nel file.
- **Accesso diretto** (random access): la lettura o scrittura di un punto qualsiasi del file senza scorrere i precedenti.
- **Serializzazione** (serialization): la trasformazione di un oggetto in una sequenza di byte da salvare o trasmettere.
- **Puntatore del file** (file pointer): la posizione corrente di lettura e scrittura in un file ad accesso diretto.
:::

## Sfida
:::sfida
Archivio binario di misure. Leggi da tastiera coppie `giorno valore` (int e double) fino a `0`, e scrivile in `misure.dat` con DataOutputStream (record da 12 byte: int + double). Poi, con `RandomAccessFile` in sola lettura (`"r"`), stampa il numero di record e, per ogni indice letto dopo lo 0 (fino a `-1`), il record corrispondente nel formato `giorno G: V` (V con 1 decimale) oppure `Record N inesistente`.

```java starter
import java.io.*;
import java.util.Scanner;

public class Main {
    static final int LUNG = 12;

    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        // 1) scrivi le misure
        // 2) rileggi con accesso diretto
    }
}
```

```test
1 12.5
2 13.0
5 9.4
0
2 0 7 -1
>>>
Record: 3
giorno 5: 9.4
giorno 1: 12.5
Record 7 inesistente
```

```test
0
0 -1
>>>
Record: 0
Record 0 inesistente
```

hint: Scrittura: `try (DataOutputStream out = new DataOutputStream(new FileOutputStream("misure.dat"))) { … out.writeInt(g); out.writeDouble(v); }`
hint: Lettura: `int n = (int) (f.length() / LUNG);` e per un indice valido `f.seek((long) i * LUNG);` poi `readInt` e `readDouble`.

```java solution
import java.io.*;
import java.util.Scanner;

public class Main {
    static final int LUNG = 12;

    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        try (DataOutputStream out = new DataOutputStream(new FileOutputStream("misure.dat"))) {
            int g = in.nextInt();
            while (g != 0) {
                out.writeInt(g);
                out.writeDouble(in.nextDouble());
                g = in.nextInt();
            }
        }
        try (RandomAccessFile f = new RandomAccessFile("misure.dat", "r")) {
            int n = (int) (f.length() / LUNG);
            System.out.println("Record: " + n);
            int i = in.nextInt();
            while (i != -1) {
                if (i < 0 || i >= n) {
                    System.out.println("Record " + i + " inesistente");
                } else {
                    f.seek((long) i * LUNG);
                    int giorno = f.readInt();
                    double v = f.readDouble();
                    System.out.printf("giorno %d: %.1f%n", giorno, v);
                }
                i = in.nextInt();
            }
        }
    }
}
```
:::

:::recap
- File binari: DataOutputStream/DataInputStream scrivono e leggono int, double, UTF… nello stesso ordine.
- Leggere oltre la fine lancia EOFException.
- Con record a lunghezza fissa, RandomAccessFile e seek(i · lunghezza) danno l'accesso diretto.
- Serializable + ObjectOutputStream/ObjectInputStream salvano e ricaricano oggetti interi; transient esclude un campo.
:::
