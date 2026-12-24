---
id: c3-01
title: Pensare a oggetti
goal: Capire che cosa sono oggetti e classi e perché Java è un linguaggio orientato agli oggetti.
minutes: 20
---

## Il mondo è fatto di oggetti
Fino a ora i tuoi programmi erano una sequenza di istruzioni e metodi che lavorano su variabili sparse. Quando un programma cresce, conviene organizzarlo come è organizzata la realtà: in **oggetti**, che hanno delle **caratteristiche** e sanno fare delle **azioni**. È l'idea della **programmazione orientata agli oggetti**.

Pensa a un'automobile:

- **attributi** (lo stato): marca, colore, velocità, livello del carburante;
- **metodi** (il comportamento): accelera, frena, fai rifornimento.

La **classe** è il progetto, lo stampo: descrive quali attributi e metodi avrà ogni automobile. Gli **oggetti** (o **istanze**) sono le automobili concrete costruite con quel progetto, ognuna con i suoi valori: la Panda rossa a 50 km/h, la Tesla bianca ferma.

| Concetto | Esempio |
|---|---|
| classe | `Automobile` (il progetto) |
| oggetto, istanza | la mia auto, la tua auto |
| attributo | `colore`, `velocita` |
| metodo | `accelera()`, `frena()` |

:::quiz
? Studente è una classe. Quale di questi è un oggetto?
- Il nome
  ! Il nome è un attributo, una caratteristica di ogni studente.
+ Lo studente Mario Rossi, 16 anni, classe 3B
- Il metodo calcolaMedia
> Un oggetto è un esemplare concreto della classe, con i suoi valori.
:::

## Il primo oggetto
Lo hai già fatto senza saperlo: `String`, `Scanner`, `ArrayList` sono classi, e con `new` hai creato oggetti. Ora scrivi una classe tua. Può stare nello stesso file di `Main`, **fuori** dalle sue graffe e senza `public`:

```java run
class Cane {
    String nome;          // attributi
    int eta;

    void abbaia() {       // metodo
        System.out.println(nome + " dice: Bau!");
    }
}

public class Main {
    public static void main(String[] args) {
        Cane a = new Cane();      // creo un oggetto
        a.nome = "Fido";
        a.eta = 3;
        Cane b = new Cane();      // un secondo oggetto, indipendente
        b.nome = "Rex";
        a.abbaia();
        b.abbaia();
        System.out.println(a.nome + " ha " + a.eta + " anni");
    }
}
```

```output
Fido dice: Bau!
Rex dice: Bau!
Fido ha 3 anni
```

- `new Cane()` costruisce un oggetto nuovo in memoria;
- con il **punto** si accede ai suoi attributi e metodi: `a.nome`, `a.abbaia()`;
- dentro il metodo `abbaia`, `nome` è il nome **di quell'oggetto**: per questo i due cani abbaiano con nomi diversi.

> Nota: i metodi della classe `Cane` **non** sono `static`. Un metodo static appartiene alla classe; un metodo normale appartiene a ogni oggetto e lavora sui suoi attributi.

:::run
Premi **▶ Prova nell'editor** e aggiungi un terzo cane, `Luna`, che abbaia dopo Rex.
expect: Luna dice: Bau!

```java solution
class Cane {
    String nome;
    int eta;

    void abbaia() {
        System.out.println(nome + " dice: Bau!");
    }
}

public class Main {
    public static void main(String[] args) {
        Cane a = new Cane();
        a.nome = "Fido";
        a.eta = 3;
        Cane b = new Cane();
        b.nome = "Rex";
        a.abbaia();
        b.abbaia();
        Cane c = new Cane();
        c.nome = "Luna";
        c.abbaia();
        System.out.println(a.nome + " ha " + a.eta + " anni");
    }
}
```
:::

## Incapsulamento
Mettere insieme in un'unica classe i dati e le operazioni che li riguardano si chiama **incapsulamento**. Vantaggi:

- il codice è organizzato come il problema reale, quindi è più facile da capire;
- una classe ben fatta si **riusa** in altri programmi;
- chi usa l'oggetto non deve sapere come è fatto dentro: gli basta conoscere i suoi metodi (lo approfondirai nella lezione sull'information hiding).

:::quiz
? In un programma c'è la classe `Auto`, con l'attributo `litri`. Dove scrivi il metodo `rifornisci`, che aumenta i litri?
- In `Main`, così lo trovi subito
  ! Funzionerebbe, ma i dati e chi li modifica finirebbero in posti diversi.
+ Dentro `Auto`, insieme all'attributo che modifica
- In una classe `Metodi`, con tutti gli altri metodi del programma
> È l'incapsulamento: chi legge la classe `Auto` trova in un posto solo i dati e tutto quello che ci si può fare.
:::

:::lessico
- **Programmazione orientata agli oggetti** (object-oriented programming, OOP): il modo di programmare che organizza il codice in oggetti con dati e comportamenti.
- **Classe** (class): il modello che descrive attributi e metodi comuni a tutti gli oggetti di un tipo.
- **Oggetto** (object, instance): un esemplare concreto creato a partire da una classe.
- **Attributo** (attribute, field): un dato che descrive lo stato di un oggetto.
- **Incapsulamento** (encapsulation): il principio per cui dati e metodi che li usano stanno insieme nell'oggetto.
:::

## Sfida
:::sfida
Completa la classe `Lampadina` con l'attributo `boolean accesa` e i metodi `accendi()`, `spegni()` e `stato()` (che stampa `Accesa` o `Spenta`). Il `main` è già scritto.

```java starter
class Lampadina {
    // attributo e metodi
}

public class Main {
    public static void main(String[] args) {
        Lampadina cucina = new Lampadina();
        Lampadina sala = new Lampadina();
        cucina.accendi();
        cucina.stato();
        sala.stato();
        sala.accendi();
        cucina.spegni();
        cucina.stato();
        sala.stato();
    }
}
```

```test
Accesa
Spenta
Spenta
Accesa
```

hint: Un attributo boolean vale false finché non lo cambi: `boolean accesa;`
hint: `void accendi() { accesa = true; }` e `void stato() { System.out.println(accesa ? "Accesa" : "Spenta"); }`

```java solution
class Lampadina {
    boolean accesa;

    void accendi() {
        accesa = true;
    }

    void spegni() {
        accesa = false;
    }

    void stato() {
        System.out.println(accesa ? "Accesa" : "Spenta");
    }
}

public class Main {
    public static void main(String[] args) {
        Lampadina cucina = new Lampadina();
        Lampadina sala = new Lampadina();
        cucina.accendi();
        cucina.stato();
        sala.stato();
        sala.accendi();
        cucina.spegni();
        cucina.stato();
        sala.stato();
    }
}
```
:::

:::recap
- Una classe è il progetto; gli oggetti (istanze) sono gli esemplari costruiti con new.
- Attributi = stato dell'oggetto, metodi = comportamento.
- Con il punto si accede ad attributi e metodi di un oggetto: a.nome, a.abbaia().
- I metodi senza static lavorano sugli attributi dell'oggetto su cui sono chiamati.
:::
