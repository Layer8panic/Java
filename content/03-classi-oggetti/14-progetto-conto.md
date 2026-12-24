---
id: c3-14
title: Progetto: gestione dei conti correnti
goal: Progettare un piccolo sistema a oggetti con incapsulamento, ereditarietà e polimorfismo.
minutes: 20
---

## Il progetto
Costruirai la gestione dei conti di una piccola banca. Le classi che rappresentano gli oggetti del problema (conti, clienti) formano il **modello di dominio**. Ogni operazione registrata è un **movimento**, e il saldo deve rispettare un'**invariante**: una regola sempre vera, come «il conto deposito non va sotto zero». Un bonifico è un'**operazione atomica**: o va a buon fine tutto, o niente. Requisiti:

- ogni conto ha un **numero**, un **intestatario** e un **saldo** che si modifica solo con versamenti e prelievi controllati;
- esistono due tipi di conto: il **conto corrente**, che permette uno **scoperto** fino a un fido (il saldo può andare sotto zero fino a `-fido`), e il **conto deposito**, che non permette di andare sotto zero ma matura un **interesse**;
- ogni operazione rifiutata va segnalata.

:::quiz
?* Un conto deposito ha 100 euro e arriva un prelievo da 150. Che cosa deve fare il programma?
- Portare il saldo a -50
  ! Andare sotto zero è permesso solo al conto corrente, ed entro il fido.
- Prelevare i 100 euro che ci sono
+ Rifiutare il prelievo, segnalarlo e lasciare il saldo a 100
> L'invariante del conto deposito è «mai sotto zero», e un'operazione rifiutata non deve cambiare niente.
:::

## Il codice di partenza
Il progetto in classi (UML semplificato):

```text
        Conto (abstract)
   - numero, intestatario, saldo
   + versa(importo): boolean
   + preleva(importo): boolean
   # puoPrelevare(importo): boolean   (abstract)
        /                \
ContoCorrente          ContoDeposito
 - fido                 - tasso
                        + applicaInteressi()
```

La classe astratta raccoglie ciò che è comune; le sottoclassi decidono **quanto** si può prelevare. È il modello *template method*: `preleva` è scritto una volta e chiama un metodo che ogni sottoclasse definisce a modo suo.

```java run
abstract class Conto {
    private static int prossimoNumero = 1;
    private final int numero;
    private final String intestatario;
    protected double saldo;

    Conto(String intestatario) {
        this.numero = prossimoNumero++;
        this.intestatario = intestatario;
    }

    public boolean versa(double importo) {
        if (importo <= 0) return false;
        saldo += importo;
        return true;
    }

    public boolean preleva(double importo) {
        if (importo <= 0 || !puoPrelevare(importo)) return false;
        saldo -= importo;
        return true;
    }

    protected abstract boolean puoPrelevare(double importo);

    @Override
    public String toString() {
        return String.format("#%d %s: %.2f", numero, intestatario, saldo);
    }
}

class ContoCorrente extends Conto {
    private final double fido;
    ContoCorrente(String intestatario, double fido) { super(intestatario); this.fido = fido; }
    @Override protected boolean puoPrelevare(double importo) { return saldo - importo >= -fido; }
}

public class Main {
    public static void main(String[] args) {
        Conto c = new ContoCorrente("Ada", 200);
        c.versa(100);
        System.out.println(c.preleva(250) + " " + c);
        System.out.println(c.preleva(100) + " " + c);
    }
}
```

```output
true #1 Ada: -150.00
false #1 Ada: -150.00
```

:::quiz
?* Perché `saldo` è protected e non private?
+ Perché le sottoclassi devono leggerlo in puoPrelevare
- Perché così main può modificarlo
- Perché gli attributi abstract devono essere protected
> protected lo rende visibile alle sottoclassi ma non al resto del programma (fuori dal package).
:::

:::run
Premi **▶ Prova nell'editor** e prova un terzo prelievo da 50: deve riuscire, perché il saldo arriva esattamente al limite del fido (-200).
expect: true #1 Ada: -200.00

```java solution
abstract class Conto {
    private static int prossimoNumero = 1;
    private final int numero;
    private final String intestatario;
    protected double saldo;

    Conto(String intestatario) {
        this.numero = prossimoNumero++;
        this.intestatario = intestatario;
    }

    public boolean versa(double importo) {
        if (importo <= 0) return false;
        saldo += importo;
        return true;
    }

    public boolean preleva(double importo) {
        if (importo <= 0 || !puoPrelevare(importo)) return false;
        saldo -= importo;
        return true;
    }

    protected abstract boolean puoPrelevare(double importo);

    @Override
    public String toString() {
        return String.format("#%d %s: %.2f", numero, intestatario, saldo);
    }
}

class ContoCorrente extends Conto {
    private final double fido;
    ContoCorrente(String intestatario, double fido) { super(intestatario); this.fido = fido; }
    @Override protected boolean puoPrelevare(double importo) { return saldo - importo >= -fido; }
}

public class Main {
    public static void main(String[] args) {
        Conto c = new ContoCorrente("Ada", 200);
        c.versa(100);
        System.out.println(c.preleva(250) + " " + c);
        System.out.println(c.preleva(100) + " " + c);
        System.out.println(c.preleva(50) + " " + c);
    }
}
```
:::

:::lessico
- **Modello di dominio** (domain model): le classi che rappresentano gli oggetti del problema reale, come conto e cliente.
- **Invariante** (invariant): una condizione che deve restare sempre vera per un oggetto, come un saldo mai negativo.
- **Operazione atomica** (atomic operation): un'operazione che va completata del tutto o per niente, come un bonifico.
- **Movimento** (transaction record): la registrazione di una singola operazione su un conto, con data e importo.
:::

## Sfida
:::sfida
Aggiungi la classe `ContoDeposito` (non va mai sotto zero, ha un `tasso` in percentuale e il metodo `applicaInteressi()` che aggiunge `saldo * tasso / 100`). Poi esegui le operazioni lette: ogni riga è `V numeroConto importo`, `P numeroConto importo` oppure `I` (interessi su tutti i conti deposito), fino a `fine`. Per le operazioni rifiutate stampa `Rifiutata: P 2 500.0` (tipo, conto, importo). Alla fine stampa tutti i conti.

```java starter
import java.util.ArrayList;
import java.util.Scanner;

abstract class Conto {
    private static int prossimoNumero = 1;
    private final int numero;
    private final String intestatario;
    protected double saldo;

    Conto(String intestatario) {
        this.numero = prossimoNumero++;
        this.intestatario = intestatario;
    }

    public int getNumero() { return numero; }

    public boolean versa(double importo) {
        if (importo <= 0) return false;
        saldo += importo;
        return true;
    }

    public boolean preleva(double importo) {
        if (importo <= 0 || !puoPrelevare(importo)) return false;
        saldo -= importo;
        return true;
    }

    protected abstract boolean puoPrelevare(double importo);

    @Override
    public String toString() {
        return String.format("#%d %s: %.2f", numero, intestatario, saldo);
    }
}

class ContoCorrente extends Conto {
    private final double fido;
    ContoCorrente(String intestatario, double fido) { super(intestatario); this.fido = fido; }
    @Override protected boolean puoPrelevare(double importo) { return saldo - importo >= -fido; }
}

// scrivi qui ContoDeposito

public class Main {
    public static void main(String[] args) {
        ArrayList<Conto> conti = new ArrayList<>();
        conti.add(new ContoCorrente("Ada", 100));
        conti.add(new ContoDeposito("Bob", 2));
        Scanner in = new Scanner(System.in);
        String op = in.next();
        while (!op.equals("fine")) {
            // esegui l'operazione
            op = in.next();
        }
        for (Conto c : conti) {
            System.out.println(c);
        }
    }
}
```

```test
V 2 1000
P 2 1500
P 1 80
I
fine
>>>
Rifiutata: P 2 1500.0
#1 Ada: -80.00
#2 Bob: 1020.00
```

```test
P 1 150
V 1 0
fine
>>>
Rifiutata: P 1 150.0
Rifiutata: V 1 0.0
#1 Ada: 0.00
#2 Bob: 0.00
```

hint: Per trovare il conto: `Conto c = conti.get(numero - 1);` (i numeri partono da 1).
hint: Per gli interessi: `for (Conto c : conti) if (c instanceof ContoDeposito d) d.applicaInteressi();`

```java solution
import java.util.ArrayList;
import java.util.Scanner;

abstract class Conto {
    private static int prossimoNumero = 1;
    private final int numero;
    private final String intestatario;
    protected double saldo;

    Conto(String intestatario) {
        this.numero = prossimoNumero++;
        this.intestatario = intestatario;
    }

    public int getNumero() { return numero; }

    public boolean versa(double importo) {
        if (importo <= 0) return false;
        saldo += importo;
        return true;
    }

    public boolean preleva(double importo) {
        if (importo <= 0 || !puoPrelevare(importo)) return false;
        saldo -= importo;
        return true;
    }

    protected abstract boolean puoPrelevare(double importo);

    @Override
    public String toString() {
        return String.format("#%d %s: %.2f", numero, intestatario, saldo);
    }
}

class ContoCorrente extends Conto {
    private final double fido;
    ContoCorrente(String intestatario, double fido) { super(intestatario); this.fido = fido; }
    @Override protected boolean puoPrelevare(double importo) { return saldo - importo >= -fido; }
}

class ContoDeposito extends Conto {
    private final double tasso;
    ContoDeposito(String intestatario, double tasso) { super(intestatario); this.tasso = tasso; }
    @Override protected boolean puoPrelevare(double importo) { return importo <= saldo; }
    public void applicaInteressi() { saldo += saldo * tasso / 100; }
}

public class Main {
    public static void main(String[] args) {
        ArrayList<Conto> conti = new ArrayList<>();
        conti.add(new ContoCorrente("Ada", 100));
        conti.add(new ContoDeposito("Bob", 2));
        Scanner in = new Scanner(System.in);
        String op = in.next();
        while (!op.equals("fine")) {
            if (op.equals("I")) {
                for (Conto c : conti) {
                    if (c instanceof ContoDeposito d) {
                        d.applicaInteressi();
                    }
                }
            } else {
                int n = in.nextInt();
                double importo = in.nextDouble();
                Conto c = conti.get(n - 1);
                boolean ok = op.equals("V") ? c.versa(importo) : c.preleva(importo);
                if (!ok) {
                    System.out.println("Rifiutata: " + op + " " + n + " " + importo);
                }
            }
            op = in.next();
        }
        for (Conto c : conti) {
            System.out.println(c);
        }
    }
}
```
:::

:::recap
- Si parte dai requisiti e si disegnano le classi con le loro responsabilità (UML).
- La classe astratta raccoglie il comune; le sottoclassi personalizzano con l'override.
- Information hiding: lo stato cambia solo attraverso metodi che controllano.
- Il polimorfismo permette di trattare tutti i conti allo stesso modo.
- Sei pronto per il Corso 4: strutture di dati e file.
:::
