---
id: c3-06
title: Information hiding: private, getter e setter
goal: Proteggere i dati di un oggetto e decidere quali operazioni mostrare all'esterno.
minutes: 20
---

## Il problema dei dati scoperti
Se gli attributi sono accessibili a tutti, chiunque può metterci valori assurdi:

```java
Studente s = new Studente("Ada", 16);
s.eta = -40;          // nessuno lo impedisce
s.media = 47.5;
```

L'**information hiding**, in italiano **occultamento delle informazioni**, risolve il problema. Gli attributi si dichiarano `private`, cioè visibili **solo dentro la classe**, e si offrono dei metodi pubblici che li leggono e li modificano **controllando** i valori. Le parole che decidono chi vede che cosa si chiamano **modificatori di accesso**:

| Modificatore | Chi lo vede |
|---|---|
| `private` | solo la classe stessa |
| (nessuno) | le classi dello stesso package |
| `protected` | package e sottoclassi |
| `public` | tutti |

:::quiz
? L'attributo `eta` di `Studente` è `private`. Che cosa succede se in `main` scrivi `s.eta = -40;`?
- Il programma parte e si ferma su quella riga
+ Il programma non si compila: `eta` è visibile solo dentro `Studente`
- L'età diventa 0
> Il controllo lo fa javac, prima ancora di eseguire. Per cambiare l'età si passa da un metodo pubblico, che può rifiutare i valori assurdi.
:::

## Getter e setter
Per convenzione i metodi di lettura si chiamano `getNome()` (o `isAttivo()` per i boolean) e quelli di modifica `setNome(…)`. In inglese sono getter e setter; in italiano metodo di lettura e **metodo di modifica**:

```java run
class Conto {
    private String intestatario;
    private double saldo;

    public Conto(String intestatario) {
        this.intestatario = intestatario;
    }

    public String getIntestatario() { return intestatario; }
    public double getSaldo() { return saldo; }

    public boolean versa(double importo) {
        if (importo <= 0) {
            return false;            // operazione rifiutata
        }
        saldo += importo;
        return true;
    }

    public boolean preleva(double importo) {
        if (importo <= 0 || importo > saldo) {
            return false;
        }
        saldo -= importo;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        Conto c = new Conto("Ada");
        c.versa(100);
        System.out.println(c.preleva(30) + " " + c.getSaldo());
        System.out.println(c.preleva(500) + " " + c.getSaldo());
        System.out.println(c.versa(-20) + " " + c.getSaldo());
        // c.saldo = 1000000;   non si compila: saldo è private
    }
}
```

```output
true 70.0
false 70.0
false 70.0
```

Il saldo non ha un `setSaldo`: si può cambiare **solo** con versamenti e prelievi controllati. Questa è la forza dell'information hiding: la classe decide quali operazioni sono permesse.

:::run
Premi **▶ Prova nell'editor**, togli `//` davanti a `c.saldo = 1000000;` ed esegui: il compilatore rifiuta il programma. Rimetti il commento e, sotto, versa 50 euro nel modo giusto, stampando come nelle righe sopra l'esito e il saldo.
expect: true 120.0

```java solution
class Conto {
    private String intestatario;
    private double saldo;

    public Conto(String intestatario) {
        this.intestatario = intestatario;
    }

    public String getIntestatario() { return intestatario; }
    public double getSaldo() { return saldo; }

    public boolean versa(double importo) {
        if (importo <= 0) {
            return false;
        }
        saldo += importo;
        return true;
    }

    public boolean preleva(double importo) {
        if (importo <= 0 || importo > saldo) {
            return false;
        }
        saldo -= importo;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        Conto c = new Conto("Ada");
        c.versa(100);
        System.out.println(c.preleva(30) + " " + c.getSaldo());
        System.out.println(c.preleva(500) + " " + c.getSaldo());
        System.out.println(c.versa(-20) + " " + c.getSaldo());
        // c.saldo = 1000000;
        System.out.println(c.versa(50) + " " + c.getSaldo());
    }
}
```
:::

## L'interfaccia della classe
L'insieme dei metodi pubblici è l'**interfaccia pubblica** della classe: è tutto ciò che chi la usa deve conoscere. Il resto (attributi privati, metodi di supporto privati) è dettaglio interno che si può cambiare senza disturbare nessuno. Vantaggi:

- **dati sempre validi**, perché ogni modifica passa da un controllo;
- **manutenzione** più semplice: puoi cambiare l'implementazione mantenendo l'interfaccia;
- **meno errori**: chi usa la classe non può rovinarne lo stato.

:::quiz
? Dieci programmi usano la classe `Conto`. Cambi il nome dell'attributo privato `saldo` e aggiorni i suoi metodi. Quanti di quei programmi vanno modificati?
- Tutti e dieci
+ Nessuno: usano solo i metodi pubblici, che sono rimasti uguali
- Solo quelli che leggono il saldo
> Chi usa la classe vede solo la sua interfaccia pubblica. `getSaldo()` si chiama ancora così, quindi fuori non cambia niente.
:::

:::lessico
- **Occultamento delle informazioni** (information hiding): il principio che nasconde i dati interni di un oggetto e li rende accessibili solo con metodi controllati.
- **Modificatore di accesso** (access modifier): la parola chiave, come private o public, che stabilisce chi può usare un membro.
- **Metodo di modifica** (setter): il metodo che cambia il valore di un attributo privato controllando che sia valido.
- **Interfaccia pubblica** (public interface): l'insieme dei metodi pubblici con cui gli altri usano la classe.
:::

## Sfida
:::sfida
Completa la classe `Studente`: attributi privati `nome` ed `eta`; costruttore; `getNome()`, `getEta()`; `setEta(int eta)` che accetta solo età tra 0 e 120 e restituisce `true` se ha accettato. Il `main` legge un'età e prova a impostarla.

```java starter
import java.util.Scanner;

class Studente {
    // attributi privati, costruttore, getter e setter
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Studente s = new Studente("Ada", 16);
        int nuova = in.nextInt();
        if (s.setEta(nuova)) {
            System.out.println("Età aggiornata");
        } else {
            System.out.println("Età non valida");
        }
        System.out.println(s.getNome() + " ha " + s.getEta() + " anni");
    }
}
```

```test
17
>>>
Età aggiornata
Ada ha 17 anni
```

```test
-3
>>>
Età non valida
Ada ha 16 anni
```

```test
121
>>>
Età non valida
Ada ha 16 anni
```

hint: `private int eta;` e nel setter: `if (eta < 0 || eta > 120) return false; this.eta = eta; return true;`
hint: Il costruttore riceve nome ed età e li salva negli attributi.

```java solution
import java.util.Scanner;

class Studente {
    private String nome;
    private int eta;

    public Studente(String nome, int eta) {
        this.nome = nome;
        this.eta = eta;
    }

    public String getNome() { return nome; }
    public int getEta() { return eta; }

    public boolean setEta(int eta) {
        if (eta < 0 || eta > 120) {
            return false;
        }
        this.eta = eta;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Studente s = new Studente("Ada", 16);
        int nuova = in.nextInt();
        if (s.setEta(nuova)) {
            System.out.println("Età aggiornata");
        } else {
            System.out.println("Età non valida");
        }
        System.out.println(s.getNome() + " ha " + s.getEta() + " anni");
    }
}
```
:::

:::recap
- Attributi private, metodi public: l'oggetto controlla il proprio stato.
- Getter (getX, isX) per leggere, setter (setX) per modificare con controlli.
- I metodi pubblici formano l'interfaccia della classe; il resto è nascosto e si può cambiare.
:::
