---
id: c6-04
title: Il web e il protocollo HTTP
goal: Capire l'architettura client-server, le richieste e le risposte HTTP, gli URL e i parametri.
minutes: 20
---

## Client e server
Quando apri una pagina, il tuo browser (il **client**) manda una **richiesta** a un **server**, che risponde con una pagina HTML, un'immagine o dei dati: è l'**architettura client/server**. Le regole di questa conversazione formano un **protocollo**, **HTTP** (*HyperText Transfer Protocol*); HTTPS è la sua versione cifrata.

Un **URL** ha queste parti:

```text
https://www.scuola.it:443/registro/voti?classe=4A&materia=info#fine
└─┬─┘   └─────┬──────┘└┬┘└─────┬──────┘└──────────┬──────────┘└─┬┘
protocollo   host    porta   percorso         query string   frammento
```

:::quiz
? Nell'URL `https://negozio.it/prodotti?cat=libri&pagina=2`, qual è il percorso?
- `negozio.it`
  ! È l'host, cioè il server a cui ci si collega.
+ `/prodotti`
- `cat=libri&pagina=2`
  ! È la query string, con i parametri.
> Il percorso dice quale pagina si vuole, la query string aggiunge i dettagli.
:::

## Richiesta e risposta
Sono **testo**. Una richiesta:

```text
GET /registro/voti?classe=4A HTTP/1.1
Host: www.scuola.it
User-Agent: Mozilla/5.0
Accept: text/html
```

e una risposta:

```text
HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8
Content-Length: 46

<html><body><h1>Voti della 4A</h1></body></html>
```

La prima parola della richiesta è il **metodo HTTP**: `GET` per leggere (i parametri vanno nell'URL), `POST` per inviare dati come un modulo o un login (i parametri vanno nel corpo). La risposta comincia con un **codice di stato**: `200` tutto bene, `302` la pagina si è spostata, `404` non esiste, `500` il programma del server è andato in errore.

:::quiz
? Un modulo di login con la password deve usare GET o POST?
- GET, è più veloce
+ POST, così la password non finisce nell'URL, nella cronologia e nei log
- È indifferente
> I parametri di una GET restano visibili nell'indirizzo; quelli di una POST viaggiano nel corpo (e con HTTPS sono cifrati).
:::

:::lessico
- **Architettura client/server** (client-server architecture): l'organizzazione in cui un programma (il client) chiede servizi a un altro (il server) attraverso la rete.
- **Protocollo** (protocol): l'insieme di regole che due programmi seguono per comunicare, come HTTP.
- **Metodo HTTP** (HTTP method, verb): il tipo di richiesta, come GET per leggere e POST per inviare dati.
- **Codice di stato** (status code): il numero di tre cifre con cui il server dice com'è andata la richiesta, come 200 o 404.
:::

## Il server web e la sua estensione
Un **server web** (Apache HTTP Server, Nginx, Microsoft IIS) è un programma sempre in ascolto sulla rete, di solito sulla **porta** 80 (HTTP) o 443 (HTTPS). Da solo sa fare una cosa sola: ricevere una richiesta e restituire un **file** che ha sul disco, uguale per tutti. È una **pagina statica**.

Per avere una **pagina dinamica** (il registro con i *tuoi* voti, il carrello con i *tuoi* acquisti) il server va **esteso** con programmi che costruiscono la risposta al momento:

| Tecnologia | Come funziona |
|---|---|
| **CGI** (anni '90) | per ogni richiesta il server avvia un programma esterno: semplice ma lento |
| **PHP**, ASP.NET, Node.js | il server esegue codice dei rispettivi linguaggi |
| **Servlet e JSP** (Java) | un **servlet container** come Apache **Tomcat** tiene in memoria le classi Java e le usa per tutte le richieste |

I dati arrivano dal browser soprattutto attraverso i **moduli HTML** (*form*). L'attributo `action` dice a quale indirizzo inviarli, `method` se con GET o POST, e ogni campo ha un `name` che diventa il nome del parametro:

```html
<form action="/scuola/iscrizione" method="post">
  Nome: <input type="text" name="nome" required>
  Classe: <select name="classe"><option>4A</option><option>4B</option></select>
  <label><input type="checkbox" name="corsi" value="java"> Java</label>
  <label><input type="checkbox" name="corsi" value="web"> Web</label>
  <button type="submit">Iscriviti</button>
</form>
```

Premendo il pulsante, il browser manda `POST /scuola/iscrizione` con il corpo `nome=Ada&classe=4A&corsi=java&corsi=web`: lo stesso formato della query string.

Il codice Java gira sul server, **lato server**. Nel browser, **lato client**, gira invece **JavaScript**, il linguaggio delle pagine web (nonostante il nome, con Java ha in comune solo un po' di sintassi): serve per controllare i campi prima dell'invio, mostrare e nascondere parti della pagina, chiedere dati al server senza ricaricare (in formato JSON, come vedrai). I due lati collaborano, ma il server deve comunque ricontrollare tutto quello che riceve.

```html
<script>
  document.querySelector('form').addEventListener('submit', e => {
    if (document.querySelector('[name=nome]').value.trim() === '') {
      alert('Scrivi il nome');
      e.preventDefault();          // blocca l'invio del modulo
    }
  });
</script>
```

:::quiz
? Il controllo «scrivi il nome» è fatto in JavaScript, dentro la pagina. Basta?
- Sì, il browser blocca l'invio
- Sì, se il modulo usa POST
+ No: il controllo nel browser si può saltare, quindi il server deve rifarlo
> JavaScript serve ad aiutare chi compila il modulo. La sicurezza sta sul server, che non si fida di quello che riceve.
:::

:::lessico
- **Lato server** (server side): ciò che viene eseguito sul server, come le servlet.
- **Lato client** (client side): ciò che viene eseguito nel browser dell'utente, come JavaScript.
- **JavaScript** (JavaScript): il linguaggio di programmazione eseguito dai browser dentro le pagine web.
- **Server web** (web server): il programma che risponde alle richieste HTTP inviando pagine e file.
- **Pagina statica** (static page): un file HTML restituito sempre uguale, così com'è sul disco.
- **Pagina dinamica** (dynamic page): una pagina costruita da un programma al momento della richiesta.
- **Servlet container** (servlet container): il server, come Tomcat, che carica le classi servlet e passa loro le richieste.
- **Porta** (port): il numero che identifica un servizio su un computer, come 80 per HTTP e 443 per HTTPS.
:::

## URL e parametri in Java
Nei parametri della query string gli spazi e i caratteri speciali vengono **codificati** (*URL encoding*): lo spazio diventa `+` o `%20`, la è diventa `%C3%A8`. Java ha le classi per scomporre un URL e decodificare i parametri:

```java run
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) {
        URI u = URI.create("https://www.scuola.it:8443/cerca?q=perch%C3%A9+no&pagina=2");
        System.out.println("host: " + u.getHost() + ", porta: " + u.getPort());
        System.out.println("percorso: " + u.getPath());
        for (String coppia : u.getRawQuery().split("&")) {
            String[] kv = coppia.split("=", 2);
            System.out.println(kv[0] + " = " + URLDecoder.decode(kv[1], StandardCharsets.UTF_8));
        }
        System.out.println(URLEncoder.encode("caffè & cornetto", StandardCharsets.UTF_8));
    }
}
```

```output
host: www.scuola.it, porta: 8443
percorso: /cerca
q = perché no
pagina = 2
caff%C3%A8+%26+cornetto
```

> Per fare richieste vere a un server Java offre `java.net.http.HttpClient`. Qui online la rete non è raggiungibile, quindi lavoriamo sul testo di richieste e risposte, che è esattamente ciò che viaggia sulla rete.

:::run
Premi **▶ Prova nell'editor** e scomponi l'URL `http://localhost:8080/app/studenti?classe=4A&nome=Anna+Maria`: stampa il percorso e il parametro `nome` decodificato.
expect: Anna Maria

```java solution
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) {
        URI u = URI.create("http://localhost:8080/app/studenti?classe=4A&nome=Anna+Maria");
        System.out.println("percorso: " + u.getPath());
        for (String coppia : u.getRawQuery().split("&")) {
            String[] kv = coppia.split("=", 2);
            if (kv[0].equals("nome")) {
                System.out.println(URLDecoder.decode(kv[1], StandardCharsets.UTF_8));
            }
        }
    }
}
```
:::

## Sfida
:::sfida
Un mini server, senza rete: leggi una richiesta HTTP (la riga iniziale e le intestazioni, fino alla riga vuota) e scrivi la **riga di stato** della risposta più un'intestazione e il corpo. Regole:

- riga iniziale non valida (non 3 parti, o protocollo che non inizia per `HTTP/`) → `HTTP/1.1 400 Bad Request`;
- metodo diverso da GET → `HTTP/1.1 405 Method Not Allowed`;
- manca l'intestazione `Host` → `HTTP/1.1 400 Bad Request`;
- percorso `/saluta` → `200 OK`, con corpo `Ciao NOME!` dove NOME è il parametro `nome` decodificato (se manca: `Ciao ospite!`);
- qualunque altro percorso → `404 Not Found` con corpo `Pagina non trovata`.

Per le risposte con corpo stampa `HTTP/1.1 …`, poi `Content-Length: N` (la lunghezza in **byte UTF-8**), una riga vuota e il corpo.

```java starter
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String prima = in.nextLine();
        Map<String, String> intestazioni = new HashMap<>();
        while (in.hasNextLine()) {
            String r = in.nextLine();
            if (r.isEmpty()) break;
            int dp = r.indexOf(':');
            if (dp > 0) intestazioni.put(r.substring(0, dp).trim().toLowerCase(), r.substring(dp + 1).trim());
        }
        // analizza la richiesta e rispondi
    }
}
```

```test
GET /saluta?nome=Zo%C3%AB+Rossi HTTP/1.1
Host: localhost
>>>
HTTP/1.1 200 OK
Content-Length: 16

Ciao Zoë Rossi!
```

```test
GET /saluta HTTP/1.1
Host: localhost
>>>
HTTP/1.1 200 OK
Content-Length: 12

Ciao ospite!
```

```test
POST /saluta HTTP/1.1
Host: localhost
>>>
HTTP/1.1 405 Method Not Allowed
```

```test
GET /voti HTTP/1.1
Host: localhost
>>>
HTTP/1.1 404 Not Found
Content-Length: 18

Pagina non trovata
```

```test
GET /saluta HTTP/1.1
User-Agent: test
>>>
HTTP/1.1 400 Bad Request
```

```test
ciao
>>>
HTTP/1.1 400 Bad Request
```

hint: `String[] p = prima.split(" ");` poi controlla `p.length` e `p[2].startsWith("HTTP/")`. Separa percorso e query con `indexOf('?')`.
hint: Lunghezza in byte: `corpo.getBytes(StandardCharsets.UTF_8).length` (la ë occupa 2 byte).

```java solution
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Main {
    static void rispondi(String stato, String corpo) {
        System.out.println("HTTP/1.1 " + stato);
        if (corpo != null) {
            System.out.println("Content-Length: " + corpo.getBytes(StandardCharsets.UTF_8).length);
            System.out.println();
            System.out.println(corpo);
        }
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String prima = in.nextLine();
        Map<String, String> intestazioni = new HashMap<>();
        while (in.hasNextLine()) {
            String r = in.nextLine();
            if (r.isEmpty()) break;
            int dp = r.indexOf(':');
            if (dp > 0) intestazioni.put(r.substring(0, dp).trim().toLowerCase(), r.substring(dp + 1).trim());
        }
        String[] p = prima.split(" ");
        if (p.length != 3 || !p[2].startsWith("HTTP/")) {
            rispondi("400 Bad Request", null);
            return;
        }
        if (!p[0].equals("GET")) {
            rispondi("405 Method Not Allowed", null);
            return;
        }
        if (!intestazioni.containsKey("host")) {
            rispondi("400 Bad Request", null);
            return;
        }
        String percorso = p[1], query = "";
        int q = percorso.indexOf('?');
        if (q >= 0) {
            query = percorso.substring(q + 1);
            percorso = percorso.substring(0, q);
        }
        if (!percorso.equals("/saluta")) {
            rispondi("404 Not Found", "Pagina non trovata");
            return;
        }
        String nome = "ospite";
        for (String coppia : query.split("&")) {
            String[] kv = coppia.split("=", 2);
            if (kv.length == 2 && kv[0].equals("nome") && !kv[1].isEmpty()) {
                nome = URLDecoder.decode(kv[1], StandardCharsets.UTF_8);
            }
        }
        rispondi("200 OK", "Ciao " + nome + "!");
    }
}
```
:::

:::recap
- Il client (browser) manda richieste HTTP, il server risponde: entrambe sono testo.
- URL: protocollo, host, porta, percorso, query string (parametri chiave=valore separati da &).
- GET per leggere (parametri nell'URL), POST per inviare dati (nel corpo).
- Codici di stato: 200, 301/302, 400, 401/403, 404, 500.
- URI, URLDecoder e URLEncoder scompongono e codificano gli URL.
:::
