---
id: c3-04
title: Riferimenti, null e uguaglianza
goal: Capire che le variabili oggetto contengono riferimenti, gestire null e confrontare oggetti.
minutes: 20
---

## La variabile non è l'oggetto
Una variabile di tipo classe **non contiene** l'oggetto: contiene un **riferimento**, cioè l'indirizzo dell'oggetto in memoria. Assegnare un riferimento a un'altra variabile **non copia** l'oggetto: crea un secondo nome per lo stesso oggetto, un **alias**.

```java run
class Scatola {
    int valore;
}

public class Main {
    public static void main(String[] args) {
        Scatola a = new Scatola();
        a.valore = 5;
        Scatola b = a;           // stesso oggetto, due nomi
        b.valore = 99;
        System.out.println(a.valore);
        Scatola c = new Scatola();
        c.valore = 99;
        System.out.println(a == b);   // stesso oggetto?
        System.out.println(a == c);   // valori uguali, ma oggetti diversi
    }
}
```

```output
99
true
false
```

> I tipi primitivi (`int`, `double`…) contengono direttamente il valore; tutti gli altri (classi, array, String) contengono un riferimento. È la stessa cosa che hai visto con gli array passati ai metodi.

:::quiz
? Dopo `Scatola b = a;` quanti oggetti Scatola esistono?
+ Uno, con due variabili che lo indicano
- Due, uno copia dell'altro
- Nessuno, finché non si usa new
> L'assegnazione copia il riferimento, non l'oggetto: solo new crea un oggetto.
:::

## Il riferimento nullo
Una variabile oggetto che non indica nessun oggetto vale **`null`**. Usare un metodo o un attributo attraverso `null` provoca la famosa `NullPointerException`, l'**eccezione di puntatore nullo**:

```java run
class Persona {
    String nome;
    Persona(String nome) { this.nome = nome; }
}

public class Main {
    public static void main(String[] args) {
        Persona p = null;
        if (p == null) {
            System.out.println("Nessuna persona");
        }
        p = new Persona("Grace");
        System.out.println(p.nome.length());
        Persona q = new Persona(null);
        System.out.println(q.nome == null ? "nome mancante" : q.nome);
    }
}
```

```output
Nessuna persona
5
nome mancante
```

>! Prima di usare un riferimento che potrebbe essere `null`, controllalo con `if (x != null)`. Gli attributi di tipo oggetto partono da `null`: un errore frequente è dimenticare di crearli nel costruttore.

## Uguaglianza tra oggetti
`==` tra due oggetti risponde alla domanda «sono **lo stesso** oggetto?». Per chiedere «hanno lo **stesso contenuto**?» si usa il metodo `equals`, come per le String. Per le tue classi `equals` va scritto da te: per ora definisci un metodo che confronta gli attributi; nella lezione sulla classe Object vedrai come sovrascrivere il vero `equals`.

```java run
class Punto {
    int x, y;
    Punto(int x, int y) { this.x = x; this.y = y; }

    boolean uguale(Punto altro) {
        return altro != null && x == altro.x && y == altro.y;
    }
}

public class Main {
    public static void main(String[] args) {
        Punto p = new Punto(2, 3), q = new Punto(2, 3);
        System.out.println(p == q);
        System.out.println(p.uguale(q));
        System.out.println(p.uguale(null));
    }
}
```

```output
false
true
false
```

:::run
Premi **▶ Prova nell'editor** sul primo esempio e cambia `Scatola b = a;` in `Scatola b = new Scatola();`. Esegui: ora `a.valore` resta 5.
expect: 5

```java solution
class Scatola {
    int valore;
}

public class Main {
    public static void main(String[] args) {
        Scatola a = new Scatola();
        a.valore = 5;
        Scatola b = new Scatola();
        b.valore = 99;
        System.out.println(a.valore);
        Scatola c = new Scatola();
        c.valore = 99;
        System.out.println(a == b);
        System.out.println(a == c);
    }
}
```
:::

:::lessico
- **Riferimento** (reference): il valore di una variabile di tipo classe, che indica dove si trova l'oggetto in memoria.
- **Riferimento nullo** (null reference): il valore null, che indica che la variabile non punta a nessun oggetto.
- **Alias** (aliasing): la situazione in cui due variabili si riferiscono allo stesso oggetto.
- **Uguaglianza tra oggetti** (object equality): il confronto del contenuto di due oggetti con equals, diverso dal confronto dei riferimenti con ==.
- **Eccezione di puntatore nullo** (NullPointerException): l'errore causato dall'uso di un metodo o di un attributo su un riferimento null.
:::

## Sfida
:::sfida
Completa il metodo `static Libro cerca(Libro[] scaffale, String titolo)` che restituisce il libro con quel titolo (confronto con `equals`) oppure `null` se non c'è. Il `main` legge un titolo e stampa `Trovato: titolo (anno)` o `Non presente`.

```java starter
import java.util.Scanner;

class Libro {
    String titolo;
    int anno;
    Libro(String titolo, int anno) { this.titolo = titolo; this.anno = anno; }
}

public class Main {
    static Libro cerca(Libro[] scaffale, String titolo) {
        // scrivi qui
        return null;
    }

    public static void main(String[] args) {
        Libro[] scaffale = { new Libro("Dune", 1965), new Libro("Neuromante", 1984), new Libro("Fondazione", 1951) };
        Scanner in = new Scanner(System.in);
        Libro l = cerca(scaffale, in.nextLine());
        // stampa il risultato gestendo il caso null
    }
}
```

```test
Neuromante
>>>
Trovato: Neuromante (1984)
```

```test
Il Signore degli Anelli
>>>
Non presente
```

hint: Ciclo for-each sullo scaffale: `if (b.titolo.equals(titolo)) return b;`
hint: In main: `if (l == null) … else …`

```java solution
import java.util.Scanner;

class Libro {
    String titolo;
    int anno;
    Libro(String titolo, int anno) { this.titolo = titolo; this.anno = anno; }
}

public class Main {
    static Libro cerca(Libro[] scaffale, String titolo) {
        for (Libro b : scaffale) {
            if (b.titolo.equals(titolo)) {
                return b;
            }
        }
        return null;
    }

    public static void main(String[] args) {
        Libro[] scaffale = { new Libro("Dune", 1965), new Libro("Neuromante", 1984), new Libro("Fondazione", 1951) };
        Scanner in = new Scanner(System.in);
        Libro l = cerca(scaffale, in.nextLine());
        if (l == null) {
            System.out.println("Non presente");
        } else {
            System.out.println("Trovato: " + l.titolo + " (" + l.anno + ")");
        }
    }
}
```
:::

:::recap
- Una variabile oggetto contiene un riferimento: assegnarla non copia l'oggetto.
- null indica nessun oggetto; usarlo provoca NullPointerException: controlla con != null.
- == confronta i riferimenti (stesso oggetto?), equals il contenuto.
:::
