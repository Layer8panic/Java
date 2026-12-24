---
id: c4-04
title: La pila e i generics
goal: Implementare una pila (stack) generica con push e pop e usarla per risolvere problemi.
minutes: 20
---

## LIFO: l'ultimo che entra è il primo che esce
Una **pila** (*stack*) è come una pila di piatti: si appoggia sopra (**push**) e si toglie da sopra (**pop**). **Inserimento e prelievo** avvengono quindi sempre in cima. Si guarda la cima senza toglierla con **peek** (o *top*). È una struttura **LIFO**: *Last In, First Out*.

Le pile sono ovunque: il tasto Annulla di un editor, il pulsante Indietro del browser, lo stack delle chiamate di metodo che hai visto nella lezione precedente.

:::quiz
? Fai push(1), push(2), pop(), push(3), pop(). Che cosa resta nella pila?
- 3
- 2
+ 1
> push 1, push 2 → [1,2]; pop toglie 2; push 3 → [1,3]; pop toglie 3. Resta [1].
:::

## Una pila generica
Vogliamo una pila che funzioni con qualunque tipo: `Pila<Integer>`, `Pila<String>`… Si ottiene con i **generics**: `T` è un *parametro di tipo* che verrà sostituito dal tipo reale.

```java run
import java.util.ArrayList;
import java.util.NoSuchElementException;

class Pila<T> {
    private final ArrayList<T> elementi = new ArrayList<>();

    void push(T x) { elementi.add(x); }

    T pop() {
        if (isEmpty()) throw new NoSuchElementException("pila vuota");
        return elementi.remove(elementi.size() - 1);
    }

    T peek() {
        if (isEmpty()) throw new NoSuchElementException("pila vuota");
        return elementi.get(elementi.size() - 1);
    }

    boolean isEmpty() { return elementi.isEmpty(); }
    int size() { return elementi.size(); }
}

public class Main {
    public static void main(String[] args) {
        Pila<String> p = new Pila<>();
        p.push("A");
        p.push("B");
        p.push("C");
        System.out.println("cima: " + p.peek());
        while (!p.isEmpty()) {
            System.out.print(p.pop() + " ");
        }
        System.out.println();
        try {
            p.pop();
        } catch (NoSuchElementException e) {
            System.out.println("Errore: " + e.getMessage());
        }
    }
}
```

```output
cima: C
C B A 
Errore: pila vuota
```

> I generics funzionano solo con le classi, non con i tipi primitivi: si scrive `Pila<Integer>`, non `Pila<int>`. Java converte da solo `int` ↔ `Integer` (*autoboxing*).

:::run
Premi **▶ Prova nell'editor** e usa la tua `Pila<Integer>` per stampare al contrario i numeri da 1 a 5.
expect: 5 4 3 2 1

```java solution
import java.util.ArrayList;
import java.util.NoSuchElementException;

class Pila<T> {
    private final ArrayList<T> elementi = new ArrayList<>();

    void push(T x) { elementi.add(x); }

    T pop() {
        if (isEmpty()) throw new NoSuchElementException("pila vuota");
        return elementi.remove(elementi.size() - 1);
    }

    T peek() {
        if (isEmpty()) throw new NoSuchElementException("pila vuota");
        return elementi.get(elementi.size() - 1);
    }

    boolean isEmpty() { return elementi.isEmpty(); }
    int size() { return elementi.size(); }
}

public class Main {
    public static void main(String[] args) {
        Pila<Integer> p = new Pila<>();
        for (int i = 1; i <= 5; i++) p.push(i);
        while (!p.isEmpty()) System.out.print(p.pop() + " ");
        System.out.println();
    }
}
```
:::

## Un uso classico: le parentesi bilanciate
Per controllare che le parentesi di un'espressione siano chiuse bene: ogni aperta va sulla pila, ogni chiusa deve corrispondere alla cima.

```java run
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    static boolean bilanciate(String s) {
        Deque<Character> pila = new ArrayDeque<>();     // la pila pronta della libreria
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                pila.push(c);
            } else if (c == ')' || c == ']' || c == '}') {
                if (pila.isEmpty()) return false;
                char aperta = pila.pop();
                if ((c == ')' && aperta != '(') || (c == ']' && aperta != '[') || (c == '}' && aperta != '{')) {
                    return false;
                }
            }
        }
        return pila.isEmpty();
    }

    public static void main(String[] args) {
        String[] prove = { "(a+b)*[c-d]", "{[()]}", "(]", "((x)", "a)" };
        for (String s : prove) {
            System.out.println(s + " → " + bilanciate(s));
        }
    }
}
```

```output
(a+b)*[c-d] → true
{[()]} → true
(] → false
((x) → false
a) → false
```

:::quiz
?* Controlli la stringa `(]`. Quando arriva `]`, che cosa c'è in cima alla pila?
- Niente, la pila è vuota
+ La parentesi `(`: non corrisponde, quindi il metodo restituisce false
- La parentesi `]`
  ! Sulla pila si mettono solo le parentesi aperte.
> Una parentesi chiusa va sempre confrontata con l'ultima aperta, che è proprio quella in cima.
:::

## Le pile già pronte

Nel package `java.util` c'è la classe **`Stack`**, con i metodi della pila e i loro nomi classici. Deriva da `Vector`, quindi è storica anche lei: nei programmi nuovi si usa `ArrayDeque`, come hai visto con le parentesi.

```java run
import java.util.Stack;

public class Main {
    public static void main(String[] args) {
        Stack<String> pila = new Stack<>();
        pila.push("primo");
        pila.push("secondo");
        pila.push("terzo");
        System.out.println(pila.peek() + " " + pila.search("primo") + " " + pila.empty());
        while (!pila.empty()) System.out.print(pila.pop() + " ");
        System.out.println();
    }
}
```

```output
terzo 3 false
terzo secondo primo 
```

`search(x)` dice a che distanza dalla cima si trova x (1 = in cima), oppure -1.

:::run
Premi **▶ Prova nell'editor** e passa alla versione moderna: `Deque<String> pila = new ArrayDeque<>();` (con i due `import`). `push`, `pop` e `peek` restano uguali, `empty()` diventa `isEmpty()`, e `search` va tolto perché non c'è.
expect: terzo false

```java solution
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    public static void main(String[] args) {
        Deque<String> pila = new ArrayDeque<>();
        pila.push("primo");
        pila.push("secondo");
        pila.push("terzo");
        System.out.println(pila.peek() + " " + pila.isEmpty());
        while (!pila.isEmpty()) System.out.print(pila.pop() + " ");
        System.out.println();
    }
}
```
:::

:::lessico
- **Pila** (stack): una struttura dati in cui si inserisce e si toglie sempre dalla cima.
- **LIFO** (Last In, First Out): la regola per cui l'ultimo elemento inserito è il primo a uscire.
- **Inserimento e prelievo** (push and pop): le due operazioni principali della pila: mettere in cima e togliere dalla cima.
- **Generics** (generics): il meccanismo che permette di scrivere classi valide per qualunque tipo, indicato tra parentesi angolari.
- **Parametro di tipo** (type parameter): la lettera, come T, che rappresenta il tipo scelto da chi usa la classe generica.
:::

## Sfida
:::sfida
Calcola espressioni in **notazione polacca inversa** (RPN), dove l'operatore segue i due operandi: `3 4 + 2 *` vale (3 + 4) · 2 = 14. Leggi una riga, dividila in parti: ogni numero va sulla pila; per un operatore (`+ - * /`) togli due numeri (prima il secondo operando, poi il primo), calcola e rimetti il risultato. Alla fine stampa il risultato (intero). Se mancano operandi o ne avanzano, stampa `Espressione non valida`; per divisione per zero `Divisione per zero`.

```java starter
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String[] parti = in.nextLine().trim().split("\\s+");
        Deque<Integer> pila = new ArrayDeque<>();
        // scrivi qui
    }
}
```

```test
3 4 + 2 *
>>>
14
```

```test
10 2 8 * + 3 -
>>>
23
```

```test
5 +
>>>
Espressione non valida
```

```test
1 2 3 +
>>>
Espressione non valida
```

```test
7 0 /
>>>
Divisione per zero
```

hint: Con una pila vuota `pop()` di ArrayDeque lancia `NoSuchElementException`: catturala per «Espressione non valida».
hint: Alla fine la pila deve contenere esattamente un elemento.

```java solution
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.NoSuchElementException;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String[] parti = in.nextLine().trim().split("\\s+");
        Deque<Integer> pila = new ArrayDeque<>();
        try {
            for (String p : parti) {
                switch (p) {
                    case "+", "-", "*", "/" -> {
                        int b = pila.pop();
                        int a = pila.pop();
                        int r = switch (p) {
                            case "+" -> a + b;
                            case "-" -> a - b;
                            case "*" -> a * b;
                            default -> a / b;
                        };
                        pila.push(r);
                    }
                    default -> pila.push(Integer.parseInt(p));
                }
            }
            if (pila.size() != 1) {
                System.out.println("Espressione non valida");
            } else {
                System.out.println(pila.pop());
            }
        } catch (NoSuchElementException | NumberFormatException e) {
            System.out.println("Espressione non valida");
        } catch (ArithmeticException e) {
            System.out.println("Divisione per zero");
        }
    }
}
```
:::

:::recap
- Pila = LIFO: push mette in cima, pop toglie dalla cima, peek la guarda.
- class Pila<T> è generica: T diventa il tipo reale (Pila<Integer>, Pila<String>).
- Con i generics si usano le classi wrapper (Integer, Character…), non i primitivi.
- Nella libreria: ArrayDeque come pila; Stack è storica e sconsigliata.
:::
