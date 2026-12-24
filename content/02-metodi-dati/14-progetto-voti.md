---
id: c2-14
title: Progetto: il registro di classe
goal: Costruire un programma completo con metodi, array, ArrayList e String.
minutes: 20
---

## Il progetto
Costruirai un **registro di classe** che legge i dati degli studenti e produce un resoconto. Ogni riga dell'input ha il formato:

```text
Nome;voto1,voto2,voto3,...
```

Questa è la **specifica**, cioè la descrizione precisa di che cosa deve fare il programma. Il programma deve:

1. leggere le righe fino a una riga con scritto `FINE`;
2. per ogni studente calcolare la **media**;
3. stampare per ognuno nome, media con due decimali ed esito (**promosso** se la media è almeno 6);
4. alla fine stampare il **migliore** e la **media della classe**.

Si parte dal problema intero e lo si divide in pezzi sempre più piccoli (la **progettazione dall'alto**): lo divideremo in **metodi**. Ogni metodo si prova da solo, con dati scelti apposta: è il **collaudo**, fatto soprattutto sui **casi limite** come uno studente con un solo voto o una media esattamente 6. È così che si lavora nei progetti veri.

:::quiz
?* Hai scritto il programma e vuoi collaudarlo. Quale prova è un caso limite?
- Tre studenti con voti 7, 8 e 9
+ La riga `FINE` subito, senza nessuno studente
- Uno studente con dieci voti diversi
> Con zero studenti non c'è né un migliore né una media: se non ci hai pensato, il programma si ferma o divide per zero.
:::

## I mattoni
Prima i metodi che lavorano su un singolo dato:

```java run
public class Main {
    static double media(int[] voti) {
        int s = 0;
        for (int v : voti) {
            s += v;
        }
        return (double) s / voti.length;
    }

    static int[] leggiVoti(String testo) {
        String[] pezzi = testo.split(",");
        int[] voti = new int[pezzi.length];
        for (int i = 0; i < pezzi.length; i++) {
            voti[i] = Integer.parseInt(pezzi[i].trim());
        }
        return voti;
    }

    static String esito(double media) {
        return media >= 6 ? "promosso" : "da recuperare";
    }

    public static void main(String[] args) {
        int[] v = leggiVoti("7, 8,6");
        double m = media(v);
        System.out.printf("%.2f %s%n", m, esito(m));
    }
}
```

```output
7.00 promosso
```

> `esito` usa l'operatore ternario: con una media di almeno 6 vale `"promosso"`, altrimenti `"da recuperare"`.

Poi si mettono insieme: `main` legge le righe, separa nome e voti con `split(";")` e conserva nomi e medie in due `ArrayList` parallele (stesso indice, stesso studente). Nel Corso 3 imparerai un modo più elegante: una classe `Studente` con nome e voti insieme.

:::quiz
?* Perché `leggiVoti` usa `trim()` su ogni pezzo?
+ Perché nell'input potrebbero esserci spazi dopo le virgole, e Integer.parseInt(" 8") fallisce
- Perché split lascia sempre uno spazio
- Non serve, è solo per ordine
> parseInt accetta solo cifre: con uno spazio lancia NumberFormatException.
:::

:::run
Prima della sfida, premi **▶ Prova nell'editor** e collauda i tre metodi con `leggiVoti("10,9,10,8")`: la media deve essere 9.25.
expect: 9.25 promosso

```java solution
public class Main {
    static double media(int[] voti) {
        int s = 0;
        for (int v : voti) {
            s += v;
        }
        return (double) s / voti.length;
    }

    static int[] leggiVoti(String testo) {
        String[] pezzi = testo.split(",");
        int[] voti = new int[pezzi.length];
        for (int i = 0; i < pezzi.length; i++) {
            voti[i] = Integer.parseInt(pezzi[i].trim());
        }
        return voti;
    }

    static String esito(double media) {
        return media >= 6 ? "promosso" : "da recuperare";
    }

    public static void main(String[] args) {
        int[] v = leggiVoti("10,9,10,8");
        double m = media(v);
        System.out.printf("%.2f %s%n", m, esito(m));
    }
}
```
:::

:::lessico
- **Specifica** (specification): la descrizione precisa di che cosa deve fare il programma, prima di scriverlo.
- **Progettazione dall'alto** (top-down design): il metodo che parte dal problema intero e lo divide in sottoproblemi sempre più semplici.
- **Collaudo** (testing): la verifica del programma con dati preparati per controllare che dia i risultati attesi.
- **Caso limite** (edge case): un dato al confine dei valori ammessi, dove gli errori sono più probabili.
:::

## Sfida
:::sfida
Completa il registro. Per ogni studente stampa `Nome: media esito` (media con 2 decimali), poi `Migliore: Nome` e `Media classe: …` (media delle medie, 2 decimali). Se non c'è nessuno studente stampa solo `Registro vuoto`.

```java starter
import java.util.ArrayList;
import java.util.Scanner;

public class Main {
    static double media(int[] voti) {
        int s = 0;
        for (int v : voti) {
            s += v;
        }
        return (double) s / voti.length;
    }

    static int[] leggiVoti(String testo) {
        String[] pezzi = testo.split(",");
        int[] voti = new int[pezzi.length];
        for (int i = 0; i < pezzi.length; i++) {
            voti[i] = Integer.parseInt(pezzi[i].trim());
        }
        return voti;
    }

    static String esito(double media) {
        return media >= 6 ? "promosso" : "da recuperare";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<String> nomi = new ArrayList<>();
        ArrayList<Double> medie = new ArrayList<>();
        String riga = in.nextLine();
        while (!riga.equals("FINE")) {
            // separa nome e voti, calcola e stampa la media, salva nome e media
            riga = in.nextLine();
        }
        // stampa il migliore e la media della classe
    }
}
```

```test
Ada;8,9,10
Bob;5,6,4
Cleo;7,7,8
FINE
>>>
Ada: 9.00 promosso
Bob: 5.00 da recuperare
Cleo: 7.33 promosso
Migliore: Ada
Media classe: 7.11
```

```test
Zoe;6
FINE
>>>
Zoe: 6.00 promosso
Migliore: Zoe
Media classe: 6.00
```

```test
FINE
>>>
Registro vuoto
```

hint: Nel ciclo: `String[] parti = riga.split(";");` poi `double m = media(leggiVoti(parti[1]));` e `System.out.printf("%s: %.2f %s%n", parti[0], m, esito(m));`
hint: Dopo il ciclo, se `nomi.isEmpty()` stampa «Registro vuoto»; altrimenti cerca l'indice della media più alta e somma le medie.

```java solution
import java.util.ArrayList;
import java.util.Scanner;

public class Main {
    static double media(int[] voti) {
        int s = 0;
        for (int v : voti) {
            s += v;
        }
        return (double) s / voti.length;
    }

    static int[] leggiVoti(String testo) {
        String[] pezzi = testo.split(",");
        int[] voti = new int[pezzi.length];
        for (int i = 0; i < pezzi.length; i++) {
            voti[i] = Integer.parseInt(pezzi[i].trim());
        }
        return voti;
    }

    static String esito(double media) {
        return media >= 6 ? "promosso" : "da recuperare";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        ArrayList<String> nomi = new ArrayList<>();
        ArrayList<Double> medie = new ArrayList<>();
        String riga = in.nextLine();
        while (!riga.equals("FINE")) {
            String[] parti = riga.split(";");
            double m = media(leggiVoti(parti[1]));
            System.out.printf("%s: %.2f %s%n", parti[0], m, esito(m));
            nomi.add(parti[0]);
            medie.add(m);
            riga = in.nextLine();
        }
        if (nomi.isEmpty()) {
            System.out.println("Registro vuoto");
            return;
        }
        int best = 0;
        double totale = 0;
        for (int i = 0; i < medie.size(); i++) {
            if (medie.get(i) > medie.get(best)) {
                best = i;
            }
            totale += medie.get(i);
        }
        System.out.println("Migliore: " + nomi.get(best));
        System.out.printf("Media classe: %.2f%n", totale / medie.size());
    }
}
```
:::

:::recap
- Un progetto si divide in metodi piccoli, ognuno con un compito chiaro e verificabile.
- split, trim e Integer.parseInt trasformano righe di testo in dati.
- Due ArrayList parallele tengono insieme nomi e medie (nel Corso 3 userai una classe).
- L'operatore ternario `c ? a : b` è un if … else che produce un valore.
- Sei pronto per il Corso 3: la programmazione a oggetti.
:::
