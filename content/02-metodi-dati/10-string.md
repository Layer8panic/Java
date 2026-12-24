---
id: c2-10
title: Le String in profondità
goal: Usare i metodi delle String per cercare, tagliare, confrontare e spezzare i testi.
minutes: 20
---

## Un testo è una fila di caratteri
Una **stringa**, in Java `String`, è una sequenza di caratteri, ognuno con la sua **posizione** (da 0, come negli array). Un pezzo di testo, preso con `substring`, si chiama **sottostringa**. Ecco i metodi più usati:

```java run
public class Main {
    public static void main(String[] args) {
        String s = "Programmare in Java";
        System.out.println(s.length());              // 19
        System.out.println(s.charAt(0));             // P
        System.out.println(s.substring(15));         // dalla posizione 15 alla fine
        System.out.println(s.substring(0, 11));      // da 0 (compreso) a 11 (escluso)
        System.out.println(s.indexOf("in"));         // posizione della prima occorrenza
        System.out.println(s.indexOf("C++"));        // -1: non c'è
        System.out.println(s.toUpperCase());
        System.out.println(s.replace("Java", "Python"));
        System.out.println(s.contains("Java") + " " + s.startsWith("Pro") + " " + s.endsWith("!"));
    }
}
```

```output
19
P
Java
Programmare
12
-1
PROGRAMMARE IN JAVA
Programmare in Python
true true false
```

> Ricorda: le String sono **immutabili**. `toUpperCase`, `replace`, `substring` restituiscono testi **nuovi** e lasciano intatto l'originale.

:::quiz
? Quanto vale `"ciao".substring(1, 3)`?
- `cia`
- `iao`
+ `ia`
> substring(1, 3) prende le posizioni 1 e 2: la fine è esclusa.
:::

## Confrontare i testi
Lo sai dal Corso 1: i testi si confrontano con `equals`, mai con `==`, perché `equals` controlla l'**uguaglianza di contenuto**, lettera per lettera. Ci sono altre varianti utili:

```java run
public class Main {
    public static void main(String[] args) {
        String a = "Roma", b = "roma", c = "Milano";
        System.out.println(a.equals(b));               // false: maiuscole diverse
        System.out.println(a.equalsIgnoreCase(b));     // true
        System.out.println(a.compareTo(c) > 0);        // Roma viene dopo Milano
        System.out.println("  spazi  ".trim() + "|");
        System.out.println("".isEmpty() + " " + "   ".isBlank());
    }
}
```

```output
false
true
true
spazi|
true true
```

`compareTo` fa un **confronto lessicografico**, cioè in ordine alfabetico: restituisce un numero **negativo** se il primo testo viene prima in ordine alfabetico, **zero** se sono uguali, **positivo** se viene dopo. Attenzione: l'ordine è quello dei codici dei caratteri, e le maiuscole vengono tutte prima delle minuscole.

:::quiz
? Ordini un elenco con `compareTo`. Chi viene prima tra `"Zara"` e `"anna"`?
- `anna`, perché la A viene prima della Z
  ! Vale solo se le iniziali sono tutte maiuscole o tutte minuscole.
+ `Zara`, perché le maiuscole hanno codici più bassi
- Dipende dalla lunghezza
> Per un vero ordine alfabetico si usa `compareToIgnoreCase`.
:::

## Spezzare e unire
`split` divide un testo in un **array** di pezzi, usando un **separatore**; `String.join` fa il contrario:

```java run
public class Main {
    public static void main(String[] args) {
        String riga = "quaderno;2.50;4";
        String[] campi = riga.split(";");
        double totale = Double.parseDouble(campi[1]) * Integer.parseInt(campi[2]);
        System.out.println(campi.length + " campi");
        System.out.println(campi[0] + ": " + totale + " euro");

        String frase = "il   gatto  dorme";
        String[] parole = frase.trim().split("\\s+");   // uno o più spazi
        System.out.println(parole.length + " parole");
        System.out.println(String.join("-", parole));
    }
}
```

```output
3 campi
quaderno: 10.0 euro
3 parole
il-gatto-dorme
```

>! L'argomento di `split` è un'**espressione regolare**: `"\\s+"` vuol dire «uno o più spazi». Alcuni caratteri come `.` e `|` hanno un significato speciale: per spezzare sul punto si scrive `split("\\.")`.

:::run
Premi **▶ Prova nell'editor**. Ora la riga arriva da un altro programma e usa la virgola come separatore: cambiala in `"penna,1.50,6"` e correggi `split` perché il totale sia ancora giusto.
expect: penna: 9.0 euro

```java solution
public class Main {
    public static void main(String[] args) {
        String riga = "penna,1.50,6";
        String[] campi = riga.split(",");
        double totale = Double.parseDouble(campi[1]) * Integer.parseInt(campi[2]);
        System.out.println(campi.length + " campi");
        System.out.println(campi[0] + ": " + totale + " euro");

        String frase = "il   gatto  dorme";
        String[] parole = frase.trim().split("\\s+");
        System.out.println(parole.length + " parole");
        System.out.println(String.join("-", parole));
    }
}
```
:::

:::lessico
- **Stringa** (string): una sequenza di caratteri, rappresentata in Java dalla classe String.
- **Sottostringa** (substring): una parte di una stringa compresa tra due posizioni.
- **Confronto lessicografico** (lexicographic comparison): il confronto tra testi in ordine alfabetico, carattere per carattere, fatto da compareTo.
- **Separatore** (delimiter): il carattere o il testo che divide le parti di una stringa, usato da split.
- **Uguaglianza di contenuto** (content equality): il confronto tra i caratteri di due stringhe, fatto con equals e non con ==.
:::

## Sfida
:::sfida
Leggi una riga con nome e cognome separati da uno o più spazi (anche con spazi in più all'inizio e alla fine). Stampa le **iniziali** in maiuscolo con il punto e il **cognome in maiuscolo**.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String riga = in.nextLine();
        // spezza la riga e stampa iniziali e cognome
    }
}
```

```test
ada lovelace
>>>
Iniziali: A.L.
Cognome: LOVELACE
```

```test
   alan    turing  
>>>
Iniziali: A.T.
Cognome: TURING
```

hint: `String[] p = riga.trim().split("\\s+");`
hint: L'iniziale è `p[0].substring(0, 1).toUpperCase()` (oppure `Character.toUpperCase(p[0].charAt(0))`).

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String riga = in.nextLine();
        String[] p = riga.trim().split("\\s+");
        String iniziali = p[0].substring(0, 1).toUpperCase() + "." + p[1].substring(0, 1).toUpperCase() + ".";
        System.out.println("Iniziali: " + iniziali);
        System.out.println("Cognome: " + p[1].toUpperCase());
    }
}
```
:::

:::recap
- length(), charAt(i), substring(da, a), indexOf, contains, startsWith, replace, toUpperCase.
- substring esclude la posizione finale; indexOf restituisce -1 se non trova.
- Confronti: equals, equalsIgnoreCase, compareTo (negativo, zero, positivo).
- split divide in un array (con espressioni regolari), String.join unisce.
:::
