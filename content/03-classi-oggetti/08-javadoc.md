---
id: c3-08
title: Documentare il codice con javadoc
goal: Scrivere commenti di documentazione e generare le pagine HTML con javadoc.
minutes: 20
---

## Commenti per chi userà la classe
I commenti `//` spiegano il codice a chi lo legge. I **commenti di documentazione** `/** … */` invece descrivono **come si usa** una classe o un metodo, e lo strumento `javadoc` del JDK li trasforma in pagine web come quelle della **documentazione delle API** di Java. Ogni informazione si scrive con un'**etichetta javadoc**, come `@param` o `@return`. Nel commento si scrive anche la **precondizione**, cioè che cosa deve essere vero prima della chiamata (per esempio «il divisore non è zero»).

```java run
/**
 * Un conto corrente semplice, con versamenti e prelievi controllati.
 *
 * @author Ada Lovelace
 * @version 1.0
 */
class Conto {
    private double saldo;

    /**
     * Versa del denaro sul conto.
     *
     * @param importo la somma da versare, deve essere positiva
     * @return true se il versamento è stato accettato
     */
    public boolean versa(double importo) {
        if (importo <= 0) {
            return false;
        }
        saldo += importo;
        return true;
    }

    /**
     * Restituisce il saldo attuale.
     *
     * @return il saldo in euro
     */
    public double getSaldo() {
        return saldo;
    }
}

public class Main {
    public static void main(String[] args) {
        Conto c = new Conto();
        c.versa(50);
        System.out.println(c.getSaldo());
    }
}
```

```output
50.0
```

I tag più usati:

| Tag | Significato |
|---|---|
| `@param nome descrizione` | un parametro |
| `@return descrizione` | il valore restituito |
| `@throws Eccezione quando` | un'eccezione che il metodo può lanciare |
| `@author`, `@version` | autore e versione della classe |
| `@see` | un riferimento a un'altra classe o metodo |

> La prima frase del commento è il riassunto che compare negli elenchi: falla breve e chiara.

:::quiz
? Quale commento viene usato da javadoc?
- `// commento`
- `/* commento */`
+ `/** commento */`
> Solo i commenti che iniziano con /** sono documentazione.
:::

## Generare la documentazione
Sul tuo computer, dalla cartella dei sorgenti:

```text
javadoc -d doc Conto.java
```

crea la cartella `doc` con `index.html`: aprila nel browser e troverai la pagina della classe con i metodi pubblici descritti. Gli IDE (IntelliJ IDEA, NetBeans, Eclipse) mostrano questi commenti anche come suggerimenti mentre scrivi.

> Documenta ciò che serve a **usare** la classe (cosa fa, cosa riceve, cosa restituisce, quando fallisce), non come è fatta dentro: quello lo dicono il codice e i commenti normali.

:::run
Premi **▶ Prova nell'editor** e aggiungi un metodo documentato `preleva` con `@param` e `@return` che preleva solo se c'è abbastanza saldo; in `main` preleva 20 e stampa il saldo.
expect: 30.0

```java solution
/**
 * Un conto corrente semplice, con versamenti e prelievi controllati.
 *
 * @author Ada Lovelace
 * @version 1.1
 */
class Conto {
    private double saldo;

    /**
     * Versa del denaro sul conto.
     *
     * @param importo la somma da versare, deve essere positiva
     * @return true se il versamento è stato accettato
     */
    public boolean versa(double importo) {
        if (importo <= 0) {
            return false;
        }
        saldo += importo;
        return true;
    }

    /**
     * Preleva del denaro, se il saldo è sufficiente.
     *
     * @param importo la somma da prelevare
     * @return true se il prelievo è stato eseguito
     */
    public boolean preleva(double importo) {
        if (importo <= 0 || importo > saldo) {
            return false;
        }
        saldo -= importo;
        return true;
    }

    /**
     * Restituisce il saldo attuale.
     *
     * @return il saldo in euro
     */
    public double getSaldo() {
        return saldo;
    }
}

public class Main {
    public static void main(String[] args) {
        Conto c = new Conto();
        c.versa(50);
        c.preleva(20);
        System.out.println(c.getSaldo());
    }
}
```
:::

:::lessico
- **Commento di documentazione** (doc comment): il commento /** ... */ scritto prima di classi e metodi per descriverne l'uso.
- **Etichetta javadoc** (javadoc tag): una parola come @param o @return che descrive una parte precisa del metodo.
- **Documentazione delle API** (API documentation): le pagine HTML generate da javadoc che spiegano come usare le classi.
- **Precondizione** (precondition): la condizione che deve essere vera prima di chiamare un metodo.
:::

## Sfida
:::sfida
Scrivi e **documenta con javadoc** (almeno un commento `/** … */` con `@param` e `@return`) un metodo `static int contaVocali(String testo)` che conta le vocali (maiuscole e minuscole) di una frase, e un metodo `static int contaSpazi(String testo)`. Il `main` legge una riga e stampa i due valori.

```java starter
import java.util.Scanner;

public class Main {
    // scrivi e documenta qui i due metodi

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String frase = in.nextLine();
        System.out.println("Vocali: " + contaVocali(frase));
        System.out.println("Spazi: " + contaSpazi(frase));
    }
}
```

```test
Ciao a Tutti
>>>
Vocali: 6
Spazi: 2
```

```test
JAVA
>>>
Vocali: 2
Spazi: 0
```

hint: `"aeiouAEIOU".indexOf(c) >= 0` controlla se c è una vocale.
hint: Il commento va subito sopra il metodo: `/** Conta le vocali. @param testo la frase @return il numero di vocali */`

```java solution
import java.util.Scanner;

public class Main {
    /**
     * Conta le vocali di un testo, maiuscole e minuscole.
     *
     * @param testo la frase da esaminare
     * @return il numero di vocali
     */
    static int contaVocali(String testo) {
        int n = 0;
        for (int i = 0; i < testo.length(); i++) {
            if ("aeiouAEIOU".indexOf(testo.charAt(i)) >= 0) {
                n++;
            }
        }
        return n;
    }

    /**
     * Conta gli spazi di un testo.
     *
     * @param testo la frase da esaminare
     * @return il numero di spazi
     */
    static int contaSpazi(String testo) {
        int n = 0;
        for (int i = 0; i < testo.length(); i++) {
            if (testo.charAt(i) == ' ') {
                n++;
            }
        }
        return n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String frase = in.nextLine();
        System.out.println("Vocali: " + contaVocali(frase));
        System.out.println("Spazi: " + contaSpazi(frase));
    }
}
```
:::

:::recap
- I commenti /** … */ documentano classi e metodi; javadoc li trasforma in pagine HTML.
- Tag principali: @param, @return, @throws, @author, @version, @see.
- Si documenta come usare la classe; la prima frase è il riassunto.
:::
