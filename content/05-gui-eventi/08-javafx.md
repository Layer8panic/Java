---
id: c5-08
title: JavaFX e gli editor visuali
goal: Conoscere la struttura di un'applicazione JavaFX, l'FXML e gli strumenti per disegnare le interfacce.
minutes: 15
---

## JavaFX in breve
**JavaFX** è la libreria grafica più moderna per Java: grafica accelerata, animazioni, stile con **CSS**, interfacce descritte in un file **FXML**. Dal JDK 11 non è più inclusa: si scarica a parte (OpenJFX) e si aggiunge al progetto, di solito con Maven o Gradle.

La metafora è il teatro: la finestra è lo **Stage** (palcoscenico), il contenuto è una **Scene** (scena), e la scena contiene un albero di **nodi** (controlli e contenitori).

| Swing | JavaFX |
|---|---|
| `JFrame` | `Stage` |
| contenuto del frame | `Scene` |
| `JPanel` + layout | pannelli: `VBox`, `HBox`, `BorderPane`, `GridPane` |
| `JButton`, `JLabel`, `JTextField` | `Button`, `Label`, `TextField` |
| `addActionListener` | `setOnAction` |
| `main` + `invokeLater` | classe che estende `Application`, metodo `start` |

```java
import javafx.application.Application;
import javafx.scene.Scene;
import javafx.scene.control.*;
import javafx.scene.layout.VBox;
import javafx.stage.Stage;

public class Saluto extends Application {
    @Override
    public void start(Stage stage) {
        TextField nome = new TextField();
        Label risposta = new Label();
        Button saluta = new Button("Saluta");
        saluta.setOnAction(e -> risposta.setText("Ciao " + nome.getText() + "!"));

        VBox radice = new VBox(10, new Label("Come ti chiami?"), nome, saluta, risposta);
        radice.setStyle("-fx-padding: 15; -fx-font-size: 14px;");    // stile CSS

        stage.setScene(new Scene(radice, 300, 180));
        stage.setTitle("JavaFX");
        stage.show();
    }

    public static void main(String[] args) {
        launch(args);                    // avvia JavaFX, che chiamerà start
    }
}
```

> Questo codice non si può compilare qui: le classi `javafx.*` non fanno parte del JDK. Per provarlo crea un progetto JavaFX nel tuo IDE (NetBeans, IntelliJ IDEA ed Eclipse hanno modelli pronti).

## FXML e Scene Builder
Invece di costruire i nodi nel codice, la disposizione si può descrivere in un file **FXML** (XML), separato dalla logica: è MVC applicato per davvero. Il file si disegna trascinando i componenti con **Scene Builder**, un editor visuale gratuito.

```xml
<VBox spacing="10" xmlns:fx="http://javafx.com/fxml" fx:controller="SalutoController">
    <Label text="Come ti chiami?"/>
    <TextField fx:id="nome"/>
    <Button text="Saluta" onAction="#saluta"/>
    <Label fx:id="risposta"/>
</VBox>
```

```java
public class SalutoController {
    @FXML private TextField nome;        // collegato a fx:id="nome"
    @FXML private Label risposta;

    @FXML
    private void saluta() {              // chiamato da onAction="#saluta"
        risposta.setText("Ciao " + nome.getText() + "!");
    }
}
```

## Gli editor visuali
Gli IDE permettono di costruire le interfacce **trascinando** i componenti:

- **NetBeans**, con il GUI Builder (Matisse) per Swing: genera il codice dentro un blocco protetto e tu scrivi solo i gestori degli eventi (doppio clic su un pulsante crea il suo `actionPerformed`);
- **Scene Builder** per JavaFX (si integra con NetBeans, IntelliJ ed Eclipse);
- **WindowBuilder** per Eclipse.

Sono comodi per i prototipi. Saper scrivere il codice a mano resta però indispensabile: devi capire che cosa generano, correggerlo e collegare gli eventi.

:::quiz
? In JavaFX, a che cosa corrisponde un JFrame di Swing?
- Scene
+ Stage
- Pane
> Lo Stage è la finestra; la Scene è il suo contenuto.
:::

## Le proprietà osservabili
Una caratteristica di JavaFX sono le **proprietà**: valori che avvisano dei loro cambiamenti, e che si possono **collegare** (*binding*). Per esempio `risposta.textProperty().bind(nome.textProperty())` fa sì che l'etichetta copi da sola il testo del campo, a ogni tasto premuto. Dietro c'è lo stesso modello a eventi che conosci:

```java run
import java.util.ArrayList;
import java.util.List;
import java.util.function.BiConsumer;

class Proprieta<T> {
    private T valore;
    private final List<BiConsumer<T, T>> ascoltatori = new ArrayList<>();

    Proprieta(T iniziale) { valore = iniziale; }

    T get() { return valore; }

    void set(T nuovo) {
        T vecchio = valore;
        valore = nuovo;
        if (vecchio == null ? nuovo != null : !vecchio.equals(nuovo)) {   // avvisa solo se cambia davvero
            for (BiConsumer<T, T> a : ascoltatori) a.accept(vecchio, nuovo);
        }
    }

    void addListener(BiConsumer<T, T> a) { ascoltatori.add(a); }
}

public class Main {
    public static void main(String[] args) {
        Proprieta<String> testo = new Proprieta<>("");
        testo.addListener((vecchio, nuovo) -> System.out.println("«" + vecchio + "» → «" + nuovo + "»"));
        testo.set("C");
        testo.set("Ci");
        testo.set("Ci");
        testo.set("Ciao");
    }
}
```

```output
«» → «C»
«C» → «Ci»
«Ci» → «Ciao»
```

:::run
Premi **▶ Prova nell'editor** e crea una seconda proprietà `Proprieta<Integer> lunghezza`; aggiungi a `testo` un ascoltatore che aggiorna `lunghezza` con la lunghezza del nuovo testo, e a `lunghezza` uno che stampa `Lunghezza: N`.
expect: Lunghezza: 4

```java solution
import java.util.ArrayList;
import java.util.List;
import java.util.function.BiConsumer;

class Proprieta<T> {
    private T valore;
    private final List<BiConsumer<T, T>> ascoltatori = new ArrayList<>();

    Proprieta(T iniziale) { valore = iniziale; }

    T get() { return valore; }

    void set(T nuovo) {
        T vecchio = valore;
        valore = nuovo;
        if (vecchio == null ? nuovo != null : !vecchio.equals(nuovo)) {
            for (BiConsumer<T, T> a : ascoltatori) a.accept(vecchio, nuovo);
        }
    }

    void addListener(BiConsumer<T, T> a) { ascoltatori.add(a); }
}

public class Main {
    public static void main(String[] args) {
        Proprieta<String> testo = new Proprieta<>("");
        Proprieta<Integer> lunghezza = new Proprieta<>(0);
        testo.addListener((v, n) -> lunghezza.set(n.length()));
        lunghezza.addListener((v, n) -> System.out.println("Lunghezza: " + n));
        testo.set("C");
        testo.set("Ciao");
    }
}
```
:::

:::lessico
- **JavaFX** (JavaFX): la libreria grafica moderna di Java, con scene, nodi e fogli di stile.
- **Scena** (scene): il contenitore di tutti i nodi grafici mostrati in una finestra JavaFX.
- **FXML** (FXML): il formato XML che descrive l'interfaccia JavaFX separata dal codice.
- **Editor visuale** (GUI builder): lo strumento che permette di disegnare l'interfaccia trascinando i componenti, come Scene Builder.
- **Proprietà osservabile** (observable property): un valore che avvisa automaticamente chi lo osserva quando cambia.
- **Collegamento** (binding): il legame automatico tra due proprietà, per cui una si aggiorna quando cambia l'altra.
:::

## Sfida
:::sfida
Aggiungi a `Proprieta<T>` il metodo `bind(Proprieta<T> sorgente)`: da quel momento la proprietà copia il valore della sorgente subito e a ogni suo cambiamento (come in JavaFX). Il main crea le proprietà `nome`, `etichetta` (collegata a `nome`) e `titolo` (collegata a `etichetta`, a catena); `titolo` ha un ascoltatore che stampa `Titolo: …`. Poi legge parole fino a `fine` e le assegna a `nome`. Stampa infine il valore di `etichetta`.

```java starter
import java.util.*;
import java.util.function.BiConsumer;

class Proprieta<T> {
    private T valore;
    private final List<BiConsumer<T, T>> ascoltatori = new ArrayList<>();

    Proprieta(T iniziale) { valore = iniziale; }

    T get() { return valore; }

    void set(T nuovo) {
        T vecchio = valore;
        valore = nuovo;
        if (!Objects.equals(vecchio, nuovo)) {
            for (BiConsumer<T, T> a : ascoltatori) a.accept(vecchio, nuovo);
        }
    }

    void addListener(BiConsumer<T, T> a) { ascoltatori.add(a); }

    // scrivi qui bind
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Proprieta<String> nome = new Proprieta<>("?");
        Proprieta<String> etichetta = new Proprieta<>("");
        Proprieta<String> titolo = new Proprieta<>("");
        titolo.addListener((v, n) -> System.out.println("Titolo: " + n));
        etichetta.bind(nome);
        titolo.bind(etichetta);
        String p = in.next();
        while (!p.equals("fine")) {
            nome.set(p);
            p = in.next();
        }
        System.out.println("Etichetta: " + etichetta.get());
    }
}
```

```test
Ada Ada Bob
fine
>>>
Titolo: ?
Titolo: Ada
Titolo: Bob
Etichetta: Bob
```

```test
fine
>>>
Titolo: ?
Etichetta: ?
```

hint: `void bind(Proprieta<T> sorgente) { set(sorgente.get()); sorgente.addListener((v, n) -> set(n)); }`
hint: Il primo `Titolo: ?` nasce quando colleghi titolo a etichetta, che vale già `?`.

```java solution
import java.util.*;
import java.util.function.BiConsumer;

class Proprieta<T> {
    private T valore;
    private final List<BiConsumer<T, T>> ascoltatori = new ArrayList<>();

    Proprieta(T iniziale) { valore = iniziale; }

    T get() { return valore; }

    void set(T nuovo) {
        T vecchio = valore;
        valore = nuovo;
        if (!Objects.equals(vecchio, nuovo)) {
            for (BiConsumer<T, T> a : ascoltatori) a.accept(vecchio, nuovo);
        }
    }

    void addListener(BiConsumer<T, T> a) { ascoltatori.add(a); }

    void bind(Proprieta<T> sorgente) {
        set(sorgente.get());
        sorgente.addListener((v, n) -> set(n));
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Proprieta<String> nome = new Proprieta<>("?");
        Proprieta<String> etichetta = new Proprieta<>("");
        Proprieta<String> titolo = new Proprieta<>("");
        titolo.addListener((v, n) -> System.out.println("Titolo: " + n));
        etichetta.bind(nome);
        titolo.bind(etichetta);
        String p = in.next();
        while (!p.equals("fine")) {
            nome.set(p);
            p = in.next();
        }
        System.out.println("Etichetta: " + etichetta.get());
    }
}
```
:::

:::recap
- JavaFX: Stage (finestra), Scene (contenuto), nodi; si avvia con Application e launch.
- È una libreria separata dal JDK 11: si aggiunge al progetto (OpenJFX).
- FXML descrive l'interfaccia, un controller con @FXML gestisce gli eventi; Scene Builder la disegna.
- Gli IDE hanno editor visuali (NetBeans GUI Builder, Scene Builder, WindowBuilder).
- Le proprietà osservabili e il binding si basano sul modello a eventi.
:::
