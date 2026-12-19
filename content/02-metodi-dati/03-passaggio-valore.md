---
id: c2-03
title: Il passaggio per valore
goal: Capire che Java passa sempre una copia, e come un metodo può comunque produrre risultati.
minutes: 20
---

## Il parametro è una copia
In Java un parametro riceve sempre una **copia** del valore dell'argomento: si chiama **passaggio per valore**. Se il metodo la modifica, la variabile del chiamante non cambia:

```java run
public class Main {
    static void raddoppia(int x) {
        x = x * 2;
        System.out.println("dentro: " + x);
    }

    public static void main(String[] args) {
        int n = 5;
        raddoppia(n);
        System.out.println("fuori: " + n);
    }
}
```

```output
dentro: 10
fuori: 5
```

È come fotocopiare un documento e scrivere sulla fotocopia: l'originale resta intatto. Questo è un bene, perché un metodo non può rovinare per sbaglio le tue variabili. Anche se il parametro si chiamasse `n`, sarebbe comunque una variabile **diversa** da quella di `main`.

:::quiz
? Dopo `int a = 3; cambia(a);` con `static void cambia(int a) { a = 100; }`, quanto vale `a` in main?
+ 3
- 100
  ! Il parametro è una copia, anche se ha lo stesso nome.
- Non si compila
> Il metodo ha modificato la sua copia; la variabile di main non è mai stata toccata.
:::

## Come si «restituisce» una modifica
Un metodo che cambia qualcosa fuori da sé, oltre a restituire un risultato, produce un **effetto collaterale**: con i tipi primitivi non può farlo. Se vuoi che il chiamante riceva il nuovo valore, il modo giusto in Java è **restituirlo** e assegnarlo:

```java run
public class Main {
    static int raddoppia(int x) {
        return x * 2;
    }

    public static void main(String[] args) {
        int n = 5;
        n = raddoppia(n);
        System.out.println(n);
    }
}
```

```output
10
```

>! In C++ esistono i parametri «per riferimento» (`int&`) che modificano la variabile originale. In Java **non esistono**: tutto passa per valore. Quando un metodo deve produrre più risultati si usano altri strumenti, come gli array (lezione 6) o gli oggetti (Corso 3).

## Le String non cambiano mai
Una `String` passata a un metodo è anch'essa una copia (di un riferimento, lo capirai nel Corso 4), ma c'è di più: le `String` in Java sono **immutabili**: ogni String è un **oggetto immutabile**. Nessun metodo può modificarne le lettere. `toUpperCase()` non cambia il testo: ne crea uno **nuovo**.

```java run
public class Main {
    static String urla(String s) {
        return s.toUpperCase() + "!";
    }

    public static void main(String[] args) {
        String saluto = "ciao";
        saluto.toUpperCase();              // risultato buttato via
        System.out.println(saluto);
        saluto = urla(saluto);             // risultato salvato
        System.out.println(saluto);
    }
}
```

```output
ciao
CIAO!
```

:::quiz
? Perché la prima stampa dell'esempio è ancora «ciao»?
- Perché toUpperCase funziona solo dentro un metodo
+ Perché toUpperCase crea una nuova String e il risultato non è stato salvato
- Perché le String non si possono stampare in maiuscolo
> Le String sono immutabili: per «cambiare» una variabile String devi assegnarle il nuovo testo.
:::

:::run
Premi **▶ Prova nell'editor** sul secondo esempio e cambia la riga `n = raddoppia(n);` in `raddoppia(n);`. Esegui: stampa 5, perché il risultato è stato buttato via. Rimetti l'assegnazione e riesegui.
expect: 10
:::

:::lessico
- **Passaggio per valore** (pass by value): il meccanismo per cui il metodo riceve una copia del valore, non la variabile originale.
- **Oggetto immutabile** (immutable object): un oggetto il cui contenuto non può cambiare dopo la creazione, come una String.
- **Effetto collaterale** (side effect): una modifica che un metodo fa fuori da sé, oltre a restituire un risultato.
:::

## Sfida
:::sfida
Scrivi un metodo `static int scontato(int prezzo, int percentuale)` che **restituisce** il prezzo scontato (con la divisione intera). Il `main` legge prezzo e percentuale, aggiorna la variabile `prezzo` con il valore restituito e stampa `Prezzo finale: …`.

```java starter
import java.util.Scanner;

public class Main {
    static void scontato(int prezzo, int percentuale) {
        prezzo = prezzo - prezzo * percentuale / 100;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int prezzo = in.nextInt();
        int percentuale = in.nextInt();
        scontato(prezzo, percentuale);
        System.out.println("Prezzo finale: " + prezzo);
    }
}
```

```test
200
25
>>>
Prezzo finale: 150
```

```test
80
10
>>>
Prezzo finale: 72
```

hint: Il metodo di partenza modifica solo la sua copia. Cambia `void` in `int` e restituisci il risultato con `return`.
hint: In `main`: `prezzo = scontato(prezzo, percentuale);`

```java solution
import java.util.Scanner;

public class Main {
    static int scontato(int prezzo, int percentuale) {
        return prezzo - prezzo * percentuale / 100;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int prezzo = in.nextInt();
        int percentuale = in.nextInt();
        prezzo = scontato(prezzo, percentuale);
        System.out.println("Prezzo finale: " + prezzo);
    }
}
```
:::

:::recap
- In Java i parametri ricevono sempre una copia del valore: il metodo non può cambiare le variabili del chiamante.
- Per restituire un risultato si usa return e lo si assegna: `n = raddoppia(n);`
- Le String sono immutabili: i loro metodi creano testi nuovi, da salvare.
:::
