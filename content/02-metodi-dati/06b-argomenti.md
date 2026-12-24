---
id: c2-args
title: Argomenti: da riga di comando e variabili
goal: Passare dati al programma quando lo si avvia, con args, e scrivere metodi che accettano quanti argomenti vuoi.
minutes: 20
---

## Finalmente: che cos'è String[] args
Da sempre scrivi `public static void main(String[] args)`. Ora che conosci gli array puoi capirlo: `args` è un **array di String** che contiene gli **argomenti** scritti dopo il nome del programma quando lo si avvia dal terminale:

```text
java Saluto Ada 16
```

Qui `args[0]` vale `"Ada"` e `args[1]` vale `"16"`. Gli argomenti sono sempre **testi**: per usarli come numeri si convertono con `Integer.parseInt`.

```java run
public class Main {
    public static void main(String[] args) {
        System.out.println("Argomenti ricevuti: " + args.length);
        for (int i = 0; i < args.length; i++) {
            System.out.println("args[" + i + "] = " + args[i]);
        }
    }
}
```

```output
Argomenti ricevuti: 0
```

Avviato senza argomenti, `args` è un array **vuoto** (lunghezza 0, non `null`).

> Nell'app trovi la casella **Argomenti da riga di comando** sotto l'input del programma: quello che scrivi lì arriva in `args`, separato dagli spazi. Le parole tra virgolette restano unite: `"Reggio Emilia"` è un solo argomento.

:::run
Premi **▶ Prova nell'editor**, apri il riquadro dell'input e nella casella degli argomenti scrivi `Ada 16 "Reggio Emilia"`. Esegui: devono arrivare 3 argomenti.
args: Ada 16 "Reggio Emilia"
expect: Argomenti ricevuti: 3
:::

## Controllare gli argomenti
Un programma serio controlla sempre quanti argomenti ha ricevuto e li converte gestendo gli errori. Se mancano, stampa un **messaggio di utilizzo** che spiega come avviarlo, e si ferma. Può farlo con `return`, come qui sotto, oppure con `System.exit(1)`: quel numero è il **codice di uscita**, che dice al sistema operativo com'è andata (0 tutto bene, un altro numero se c'è stato un errore).

```java run
public class Main {
    public static void main(String[] args) {
        if (args.length < 2) {
            System.out.println("Uso: java Main <base> <altezza>");
            return;
        }
        try {
            double b = Double.parseDouble(args[0]);
            double h = Double.parseDouble(args[1]);
            System.out.println("Area: " + b * h);
        } catch (NumberFormatException e) {
            System.out.println("Gli argomenti devono essere numeri");
        }
    }
}
```

```output
Uso: java Main <base> <altezza>
```

>! Leggere `args[0]` quando l'array è vuoto provoca `ArrayIndexOutOfBoundsException`. Controlla prima `args.length`.

:::quiz
? Avviando `java Main 3 4`, che cosa vale `args[1]`?
- Il numero 4
  ! Gli argomenti sono sempre testi: è la String "4".
+ La String "4"
- La String "3"
> args[0] è "3", args[1] è "4". Per usarli come numeri servono Integer.parseInt o Double.parseDouble.
:::

## Un metodo con quanti argomenti vuoi
Anche un metodo tuo può ricevere un numero qualsiasi di valori: basta scrivere tre puntini dopo il tipo. Si chiamano **argomenti variabili**, in inglese *varargs*, e dentro il metodo arrivano proprio come `args`, cioè come un array:

```java run
public class Main {
    static int sommaTutti(int... numeri) {
        int s = 0;
        for (int x : numeri) {
            s += x;
        }
        return s;
    }

    public static void main(String[] args) {
        System.out.println(sommaTutti(1, 2));
        System.out.println(sommaTutti(5, 5, 5, 5));
        System.out.println(sommaTutti());
    }
}
```

```output
3
20
0
```

Li usi da tempo senza saperlo: `printf` accetta quanti valori vuoi dopo il testo perché il suo ultimo parametro è `Object...`.

:::run
Premi **▶ Prova nell'editor** e aggiungi un metodo `media(int... numeri)` che restituisce un `double` e usa `sommaTutti`. In `main` stampa `media(7, 8, 9, 6)`.
expect: 7.5

```java solution
public class Main {
    static int sommaTutti(int... numeri) {
        int s = 0;
        for (int x : numeri) {
            s += x;
        }
        return s;
    }

    static double media(int... numeri) {
        return (double) sommaTutti(numeri) / numeri.length;
    }

    public static void main(String[] args) {
        System.out.println(media(7, 8, 9, 6));
    }
}
```
:::

:::lessico
- **Argomenti da riga di comando** (command-line arguments): i valori scritti dopo il nome del programma quando lo si avvia, ricevuti in args.
- **Riga di comando** (command line): l'interfaccia testuale in cui si scrivono i comandi per avviare i programmi.
- **Messaggio di utilizzo** (usage message): il testo che spiega come avviare correttamente il programma quando gli argomenti sono sbagliati.
- **Codice di uscita** (exit code): il numero che il programma restituisce al sistema operativo terminando, 0 se tutto è andato bene.
- **Argomenti variabili** (varargs): un parametro, scritto con tre puntini, che accetta zero o più valori dello stesso tipo e li riceve come array.
:::

## Sfida
:::sfida
Scrivi un programma che **somma** tutti gli argomenti numerici ricevuti e ignora quelli che non sono numeri interi, contandoli. Siccome i test non passano argomenti, il `main` chiama un metodo `static void elabora(String[] valori)` con un array preparato: scrivi tu il metodo.

```java starter
public class Main {
    static void elabora(String[] valori) {
        // somma i numeri interi, conta gli scarti
    }

    public static void main(String[] args) {
        if (args.length > 0) {
            elabora(args);
        } else {
            elabora(new String[]{"4", "dieci", "6", "-2", "3.5"});
        }
    }
}
```

```test
Somma: 8
Scartati: 2
```

hint: Per ogni valore: `try { somma += Integer.parseInt(v); } catch (NumberFormatException e) { scartati++; }`
hint: Alla fine stampa le due righe `Somma: …` e `Scartati: …`.

```java solution
public class Main {
    static void elabora(String[] valori) {
        int somma = 0, scartati = 0;
        for (String v : valori) {
            try {
                somma += Integer.parseInt(v);
            } catch (NumberFormatException e) {
                scartati++;
            }
        }
        System.out.println("Somma: " + somma);
        System.out.println("Scartati: " + scartati);
    }

    public static void main(String[] args) {
        if (args.length > 0) {
            elabora(args);
        } else {
            elabora(new String[]{"4", "dieci", "6", "-2", "3.5"});
        }
    }
}
```
:::

:::recap
- `args` contiene gli argomenti scritti dopo il nome del programma: `java Main a b c`.
- Sono sempre String; senza argomenti l'array è vuoto (length 0).
- Controlla `args.length` prima di leggere gli elementi e gestisci NumberFormatException quando li converti.
- `tipo... nome` accetta un numero variabile di argomenti, che dentro il metodo sono un array.
:::
