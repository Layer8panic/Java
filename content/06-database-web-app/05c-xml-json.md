---
id: c6-xml
title: XML e JSON: dati che viaggiano sul web
goal: Scrivere documenti XML ben formati e validi, leggerli in Java con il DOM e riconoscere il formato JSON.
minutes: 25
---

## Il linguaggio XML
**XML** (*eXtensible Markup Language*) è un modo di scrivere dati in un file di testo usando **tag** inventati da chi scrive, come in HTML ma senza tag predefiniti. Serve a scambiare dati tra programmi diversi e a scrivere file di configurazione (il `web.xml` di Tomcat, i layout di Android).

```xml
<?xml version="1.0" encoding="UTF-8"?>
<biblioteca citta="Milano">
  <libro id="L1" disponibile="si">
    <titolo>Il nome della rosa</titolo>
    <autore>Umberto Eco</autore>
    <anno>1980</anno>
  </libro>
  <libro id="L2" disponibile="no">
    <titolo>Se questo è un uomo</titolo>
    <autore>Primo Levi</autore>
    <anno>1947</anno>
  </libro>
</biblioteca>
```

Un documento è **ben formato** se rispetta le regole di scrittura:

1. c'è un solo **elemento radice** che contiene tutti gli altri;
2. ogni tag aperto è chiuso (`<a></a>` oppure `<a/>`), e i tag si chiudono nell'ordine inverso a quello di apertura;
3. maiuscole e minuscole contano: `<Libro>` e `<libro>` sono diversi;
4. i valori degli **attributi** stanno tra virgolette;
5. i caratteri `<` e `&` nel testo si scrivono `&lt;` e `&amp;`.

Un documento è **valido** se, oltre a essere ben formato, rispetta una **grammatica** che dice quali elementi sono ammessi e in che ordine: una **DTD** o, più moderna, uno **XML Schema** (XSD).

```dtd
<!ELEMENT biblioteca (libro*)>
<!ATTLIST biblioteca citta CDATA #REQUIRED>
<!ELEMENT libro (titolo, autore, anno)>
<!ATTLIST libro id ID #REQUIRED disponibile (si|no) "si">
<!ELEMENT titolo (#PCDATA)>
<!ELEMENT autore (#PCDATA)>
<!ELEMENT anno (#PCDATA)>
```

:::quiz
? `<libro><titolo>Uno</libro></titolo>` è ben formato?
- Sì, i tag sono tutti chiusi
+ No, i tag sono chiusi nell'ordine sbagliato
- Dipende dalla DTD
> I tag devono essere annidati: chi si apre per ultimo si chiude per primo. La DTD entra in gioco solo per la validità.
:::

:::lessico
- **Elemento** (element): una parte del documento delimitata da un tag di apertura e uno di chiusura, con il suo contenuto.
- **Attributo** (attribute): una coppia nome-valore scritta dentro il tag di apertura, come `id="L1"`.
- **Elemento radice** (root element): l'unico elemento che contiene tutti gli altri.
- **Ben formato** (well-formed): scritto rispettando le regole sintattiche di XML.
- **Valido** (valid): ben formato e conforme alla grammatica dichiarata in una DTD o in uno schema.
:::

## Leggere XML in Java: il DOM
Il programma che legge un testo e ne ricostruisce la struttura si chiama **parser**. Il **DOM** (*Document Object Model*) carica tutto il documento in memoria come un **albero** di nodi: il documento, gli elementi, gli attributi, i testi. Le classi stanno già nel JDK (`javax.xml.parsers` e `org.w3c.dom`).

```java run
import javax.xml.parsers.*;
import org.w3c.dom.*;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) throws Exception {
        String xml = """
            <biblioteca>
              <libro id="L1" disponibile="si"><titolo>Il nome della rosa</titolo><anno>1980</anno></libro>
              <libro id="L2" disponibile="no"><titolo>Se questo è un uomo</titolo><anno>1947</anno></libro>
            </biblioteca>""";
        DocumentBuilder db = DocumentBuilderFactory.newInstance().newDocumentBuilder();
        Document doc = db.parse(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)));

        Element radice = doc.getDocumentElement();
        System.out.println("Radice: " + radice.getTagName());
        NodeList libri = doc.getElementsByTagName("libro");
        for (int i = 0; i < libri.getLength(); i++) {
            Element l = (Element) libri.item(i);
            String titolo = l.getElementsByTagName("titolo").item(0).getTextContent();
            System.out.println(l.getAttribute("id") + " " + titolo + " (" + l.getAttribute("disponibile") + ")");
        }
    }
}
```

```output
Radice: biblioteca
L1 Il nome della rosa (si)
L2 Se questo è un uomo (no)
```

Se il documento non è ben formato, `parse` lancia una `SAXParseException` con la riga e la colonna dell'errore: va gestita con `try/catch`, come ogni dato che arriva dall'esterno.

> Il DOM è comodo ma tiene tutto in memoria. Per file enormi si usa la **lettura a eventi**, con **SAX** o **StAX**, che leggono il documento un pezzo alla volta e avvisano il programma a ogni tag che incontrano.

:::run
Premi **▶ Prova nell'editor** e conta i libri usciti prima del 1960: l'elemento `anno` si legge come il titolo, poi serve `Integer.parseInt`. Alla fine stampa `Prima del 1960: ` e il numero.
expect: Prima del 1960: 1

```java solution
import javax.xml.parsers.*;
import org.w3c.dom.*;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) throws Exception {
        String xml = """
            <biblioteca>
              <libro id="L1" disponibile="si"><titolo>Il nome della rosa</titolo><anno>1980</anno></libro>
              <libro id="L2" disponibile="no"><titolo>Se questo è un uomo</titolo><anno>1947</anno></libro>
            </biblioteca>""";

        DocumentBuilder db = DocumentBuilderFactory.newInstance().newDocumentBuilder();
        Document doc = db.parse(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)));

        int prima = 0;
        NodeList libri = doc.getElementsByTagName("libro");
        for (int i = 0; i < libri.getLength(); i++) {
            Element l = (Element) libri.item(i);
            int anno = Integer.parseInt(l.getElementsByTagName("anno").item(0).getTextContent());
            if (anno < 1960) prima++;
        }
        System.out.println("Prima del 1960: " + prima);
    }
}
```
:::

:::lessico
- **Parser** (parser): il programma che legge un testo e ne ricostruisce la struttura, segnalando gli errori.
- **DOM** (Document Object Model): la rappresentazione di un documento XML come albero di oggetti in memoria.
- **Nodo** (node): ogni elemento, attributo o testo dell'albero DOM.
- **Lettura a eventi** (event-based parsing, SAX): un modo di leggere l'XML che avvisa il programma a ogni tag invece di costruire tutto l'albero.
:::

## JSON
**JSON** (*JavaScript Object Notation*) fa lo stesso lavoro di XML con una sintassi più corta. È il formato più usato dalle API web e dalle app.

```json
{
  "citta": "Milano",
  "libri": [
    { "id": "L1", "titolo": "Il nome della rosa", "anno": 1980, "disponibile": true },
    { "id": "L2", "titolo": "Se questo è un uomo", "anno": 1947, "disponibile": false }
  ]
}
```

| | XML | JSON |
|---|---|---|
| struttura | elementi annidati e attributi | oggetti `{ }` con coppie `"chiave": valore` e array `[ ]` |
| tipi | tutto è testo (i tipi li dà lo schema) | stringhe, numeri, `true`/`false`, `null` |
| grammatica | DTD, XML Schema | JSON Schema (meno usato) |
| uso tipico | configurazioni, documenti, scambi tra aziende | API REST, app, browser |

Trasformare un oggetto in testo da salvare o spedire si chiama **serializzazione**. Il JDK non ha un lettore JSON: si usano librerie come **Jackson** o **Gson**, che trasformano un oggetto Java in JSON e viceversa (`new Gson().toJson(libro)`).

:::quiz
? Quale di questi è un JSON corretto?
- `{ titolo: "Dune", anno: 1965 }`
  ! In JSON anche le chiavi vanno tra virgolette doppie.
+ `{ "titolo": "Dune", "anno": 1965 }`
- `<titolo anno="1965">Dune</titolo>`
  ! Questo è XML.
> Chiavi e testi tra virgolette doppie, numeri senza virgolette, coppie separate da virgole.
:::

:::lessico
- **JSON** (JavaScript Object Notation): un formato di testo per i dati, fatto di oggetti con chiavi e valori e di array.
- **Serializzazione** (serialization): la trasformazione di un oggetto in testo (o byte) da salvare o spedire; il contrario è la deserializzazione.
- **API web** (web API): un servizio raggiungibile via HTTP che risponde con dati, di solito in JSON, invece che con pagine.
:::

## Sfida
:::sfida
Leggi da tastiera un documento XML (tutte le righe fino alla fine dell'input) con un catalogo di prodotti, come questo:

```text
<catalogo><prodotto codice="A1"><nome>Penna</nome><prezzo>1.50</prezzo><qta>10</qta></prodotto>…</catalogo>
```

Con il DOM stampa per ogni prodotto `codice nome: totale` dove totale è `prezzo × qta` con due decimali, poi la riga `Valore magazzino: X` (somma, due decimali, punto come separatore). Gestisci gli errori:

- se il documento non è ben formato stampa solo `XML non ben formato`;
- se un prodotto non ha `prezzo` o `qta`, oppure non sono numeri, stampa `codice: dati mancanti` e non lo conti.

```java starter
import javax.xml.parsers.*;
import org.w3c.dom.*;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        StringBuilder sb = new StringBuilder();
        while (in.hasNextLine()) sb.append(in.nextLine()).append('\n');
        // leggi il documento con il DOM
    }
}
```

```test
<catalogo>
<prodotto codice="A1"><nome>Penna</nome><prezzo>1.50</prezzo><qta>10</qta></prodotto>
<prodotto codice="B2"><nome>Quaderno</nome><prezzo>2.25</prezzo><qta>4</qta></prodotto>
<prodotto codice="C3"><nome>Gomma</nome><prezzo>0.80</prezzo></prodotto>
<prodotto codice="D4"><nome>Righello</nome><prezzo>due</prezzo><qta>1</qta></prodotto>
</catalogo>
>>>
A1 Penna: 15.00
B2 Quaderno: 9.00
C3: dati mancanti
D4: dati mancanti
Valore magazzino: 24.00
```

```test
<catalogo><prodotto codice="A1"><nome>Penna</prodotto></catalogo>
>>>
XML non ben formato
```

hint: Racchiudi `db.parse(...)` in un `try/catch (Exception e)`: il parser lancia `SAXParseException` sui documenti non ben formati.
hint: Scrivi un metodo `static String testo(Element e, String tag)` che restituisce `null` se il tag manca; poi `Double.parseDouble` dentro un `try` per i valori non numerici. Stampa con `String.format(Locale.ROOT, "%.2f", x)`.

```java solution
import javax.xml.parsers.*;
import org.w3c.dom.*;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Scanner;

public class Main {
    static String testo(Element e, String tag) {
        NodeList l = e.getElementsByTagName(tag);
        return l.getLength() == 0 ? null : l.item(0).getTextContent().trim();
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        StringBuilder sb = new StringBuilder();
        while (in.hasNextLine()) sb.append(in.nextLine()).append('\n');
        Document doc;
        try {
            DocumentBuilder db = DocumentBuilderFactory.newInstance().newDocumentBuilder();
            doc = db.parse(new ByteArrayInputStream(sb.toString().getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            System.out.println("XML non ben formato");
            return;
        }
        NodeList prodotti = doc.getElementsByTagName("prodotto");
        double totale = 0;
        for (int i = 0; i < prodotti.getLength(); i++) {
            Element p = (Element) prodotti.item(i);
            String codice = p.getAttribute("codice");
            String prezzo = testo(p, "prezzo"), qta = testo(p, "qta");
            try {
                double t = Double.parseDouble(prezzo) * Double.parseDouble(qta);
                totale += t;
                System.out.println(codice + " " + testo(p, "nome") + ": " + String.format(Locale.ROOT, "%.2f", t));
            } catch (NullPointerException | NumberFormatException e) {
                System.out.println(codice + ": dati mancanti");
            }
        }
        System.out.println("Valore magazzino: " + String.format(Locale.ROOT, "%.2f", totale));
    }
}
```
:::

:::recap
- XML: tag inventati, un solo elemento radice, tag chiusi e annidati, attributi tra virgolette.
- Ben formato = sintassi corretta; valido = rispetta anche una DTD o uno schema XSD.
- Il DOM carica l'albero in memoria: getDocumentElement, getElementsByTagName, getAttribute, getTextContent.
- SAX e StAX leggono a pezzi i file grandi.
- JSON: oggetti e array, più compatto, usato dalle API web; in Java si legge con librerie come Gson o Jackson.
:::
