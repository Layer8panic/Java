---
id: c6-deploy
title: Tomcat: installare e pubblicare un'applicazione web
goal: Installare Tomcat, conoscere la struttura di un'applicazione web e il file web.xml, compilare una servlet e pubblicarla con un file WAR.
minutes: 20
---

## Installare Tomcat
**Apache Tomcat** è il **servlet container** più usato, il server che fa girare servlet e JSP. Si scarica da `tomcat.apache.org` come archivio zip: basta estrarlo, serve solo un JDK installato (la variabile `JAVA_HOME` deve puntare alla sua cartella).

| Cartella | Che cosa contiene |
|---|---|
| `bin/` | gli script di avvio e arresto: `startup.bat`/`shutdown.bat` su Windows, `startup.sh`/`shutdown.sh` su Linux e macOS |
| `conf/` | la configurazione: `server.xml` (porta, di solito 8080), `tomcat-users.xml` (utenti del pannello di gestione), `web.xml` comune |
| `lib/` | le librerie del server, tra cui `servlet-api.jar` e `jsp-api.jar` |
| `webapps/` | le applicazioni pubblicate: ogni sottocartella o file `.war` è un'applicazione |
| `logs/` | i **file di log**, i registri, da leggere quando qualcosa non parte (`catalina.out`, `localhost.….log`) |
| `work/` | le servlet generate dalle JSP |

Avviato Tomcat, `http://localhost:8080/` mostra la pagina di benvenuto. Se la porta 8080 è già occupata da un altro programma, Tomcat non parte: la si cambia in `conf/server.xml`.

> Ambienti di sviluppo come **NetBeans**, **Eclipse** o **IntelliJ** possono avviare Tomcat e pubblicare il progetto con un clic. Sapere che cosa fanno dietro le quinte serve quando qualcosa va storto.

:::quiz
? Hai avviato Tomcat, ma la pagina non si apre e non sai perché. Quale cartella guardi per prima?
- `webapps/`
- `bin/`
+ `logs/`
> Nei log c'è scritto che cosa è andato storto: di solito è la porta 8080 già occupata.
:::

:::lessico
- **Servlet container** (servlet container): il server, come Tomcat, che carica le servlet e le JSP e passa loro le richieste.
- **Porta** (port): il numero che identifica un servizio su un computer; Tomcat ascolta di solito sulla 8080.
- **File di log** (log file): il registro in cui il server annota avvii, errori ed eccezioni.
:::

## La struttura di un'applicazione web
Ogni **applicazione web** dentro `webapps/` ha sempre la stessa forma. Il nome della cartella diventa il **contesto** nell'URL: la cartella `scuola` risponde a `http://localhost:8080/scuola/`.

```text
webapps/scuola/
├── index.html            ← pagine statiche, CSS, immagini, JSP: visibili dal browser
├── voti.jsp
├── css/stile.css
└── WEB-INF/              ← cartella protetta: il browser non può scaricarne i file
    ├── web.xml           ← descrittore di deployment
    ├── classes/          ← le servlet compilate, con le cartelle dei package
    │   └── it/scuola/VotiServlet.class
    └── lib/              ← le librerie dell'applicazione (es. il driver JDBC)
        └── mysql-connector-j.jar
```

Il file **`web.xml`** (descrittore di deployment) dice a Tomcat quali servlet esistono e a quali URL rispondono: ogni associazione tra percorso e servlet è una **mappatura**. Con le annotazioni `@WebServlet` non è più obbligatorio, ma si usa ancora per la pagina iniziale, le pagine d'errore, i parametri e la durata delle sessioni.

```xml
<web-app xmlns="https://jakarta.ee/xml/ns/jakartaee" version="6.0">
  <servlet>
    <servlet-name>voti</servlet-name>
    <servlet-class>it.scuola.VotiServlet</servlet-class>
  </servlet>
  <servlet-mapping>
    <servlet-name>voti</servlet-name>
    <url-pattern>/voti</url-pattern>
  </servlet-mapping>
  <welcome-file-list><welcome-file>index.html</welcome-file></welcome-file-list>
  <session-config><session-timeout>30</session-timeout></session-config>
  <error-page><error-code>404</error-code><location>/non-trovato.html</location></error-page>
</web-app>
```

:::quiz
? Dove va messo il driver JDBC usato solo da un'applicazione?
- Nella cartella principale dell'applicazione
+ In WEB-INF/lib
- In WEB-INF/classes
> I jar dell'applicazione vanno in WEB-INF/lib; in classes vanno i .class delle tue classi.
:::

:::lessico
- **Applicazione web** (web application): l'insieme di pagine, servlet, librerie e configurazione pubblicato insieme sotto un unico contesto.
- **Contesto** (context path): la prima parte del percorso nell'URL, che indica a quale applicazione è diretta la richiesta.
- **Descrittore di deployment** (deployment descriptor): il file `WEB-INF/web.xml` con la configurazione dell'applicazione.
- **Mappatura** (servlet mapping): l'associazione tra un percorso URL e la servlet che lo gestisce.
:::

## Compilare e pubblicare
Le classi `jakarta.servlet` non sono nel JDK: per compilare a mano bisogna aggiungere al **classpath** il jar di Tomcat.

```bash
javac -cp /percorso/tomcat/lib/servlet-api.jar -d webapps/scuola/WEB-INF/classes src/it/scuola/VotiServlet.java
```

La **pubblicazione** (*deploy*) si fa in due modi:

1. copiare la cartella dell'applicazione dentro `webapps/` (comodo in sviluppo);
2. preparare un **archivio WAR** (*Web ARchive*), cioè uno zip con la struttura vista sopra, e copiarlo in `webapps/`: Tomcat lo estrae e avvia l'applicazione da solo. Si crea con `jar -cvf scuola.war -C webapps/scuola .` oppure con il pulsante *Build* dell'ambiente di sviluppo.

Il WAR si può anche caricare dal pannello **Manager** (`http://localhost:8080/manager/html`), che permette di avviare, fermare e rimuovere le applicazioni; per entrarci serve un utente con ruolo `manager-gui` in `conf/tomcat-users.xml`.

| Sintomo | Causa probabile |
|---|---|
| 404 sull'URL della servlet | `url-pattern` diverso, contesto sbagliato, classe non in `WEB-INF/classes` |
| 500 con `ClassNotFoundException` | manca un jar in `WEB-INF/lib` (spesso il driver JDBC) |
| l'applicazione non parte | errore in `web.xml` (XML non ben formato): guarda i log |
| modifiche che non si vedono | la classe non è stata ricompilata o l'applicazione non è stata ricaricata |

:::quiz
? La pagina iniziale di `http://localhost:8080/scuola/` si vede, ma `/scuola/voti` risponde 404. Che cosa controlli?
- Che Tomcat sia acceso
  ! Se la pagina iniziale si vede, il server sta funzionando.
+ L'`url-pattern` della servlet, e che la classe sia in `WEB-INF/classes`
- L'utente e la password del database
  ! Un problema con il database darebbe un errore 500, non un 404.
> 404 vuol dire che a quell'indirizzo Tomcat non ha trovato niente a cui passare la richiesta.
:::

:::lessico
- **Classpath** (classpath): l'elenco di cartelle e jar in cui il compilatore e la JVM cercano le classi.
- **Archivio WAR** (Web ARchive): il file compresso che contiene un'intera applicazione web pronta da pubblicare.
- **Pubblicazione** (deploy): l'installazione di un'applicazione sul server in modo che risponda alle richieste.
:::

## Sfida
:::sfida
Scrivi il controllo che fa Tomcat quando arriva una richiesta. Leggi da tastiera un `web.xml` (tutte le righe fino a una riga che contiene solo `---`), poi una serie di percorsi richiesti, uno per riga, fino alla fine. Con il DOM:

- associa ogni `servlet-name` alla sua `servlet-class` (dagli elementi `<servlet>`);
- per ogni `<servlet-mapping>` associa l'`url-pattern` al nome;
- per ogni percorso stampa `percorso -> classe` se c'è un pattern **uguale**, oppure `percorso -> 404`;
- se un mapping usa un nome che non ha una `<servlet>`, stampa per quel percorso `percorso -> errore: servlet nome non dichiarata`;
- se il `web.xml` non è ben formato stampa solo `web.xml non valido`.

```java starter
import javax.xml.parsers.*;
import org.w3c.dom.*;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        StringBuilder xml = new StringBuilder();
        while (in.hasNextLine()) {
            String r = in.nextLine();
            if (r.equals("---")) break;
            xml.append(r).append('\n');
        }
        // leggi il web.xml e rispondi ai percorsi
    }
}
```

```test
<web-app>
<servlet><servlet-name>voti</servlet-name><servlet-class>it.scuola.VotiServlet</servlet-class></servlet>
<servlet><servlet-name>login</servlet-name><servlet-class>it.scuola.LoginServlet</servlet-class></servlet>
<servlet-mapping><servlet-name>voti</servlet-name><url-pattern>/voti</url-pattern></servlet-mapping>
<servlet-mapping><servlet-name>login</servlet-name><url-pattern>/entra</url-pattern></servlet-mapping>
<servlet-mapping><servlet-name>orario</servlet-name><url-pattern>/orario</url-pattern></servlet-mapping>
</web-app>
---
/voti
/entra
/login
/orario
>>>
/voti -> it.scuola.VotiServlet
/entra -> it.scuola.LoginServlet
/login -> 404
/orario -> errore: servlet orario non dichiarata
```

```test
<web-app><servlet></web-app>
---
/voti
>>>
web.xml non valido
```

hint: Due mappe: `nome → classe` e `pattern → nome`. Per leggere il testo di un figlio: `((Element) n).getElementsByTagName("servlet-name").item(0).getTextContent().trim()`.
hint: Per ogni percorso: se `pattern → nome` non lo contiene, 404; altrimenti guarda se il nome è nella prima mappa.

```java solution
import javax.xml.parsers.*;
import org.w3c.dom.*;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Main {
    static String figlio(Element e, String tag) {
        NodeList l = e.getElementsByTagName(tag);
        return l.getLength() == 0 ? "" : l.item(0).getTextContent().trim();
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        StringBuilder xml = new StringBuilder();
        while (in.hasNextLine()) {
            String r = in.nextLine();
            if (r.equals("---")) break;
            xml.append(r).append('\n');
        }
        Document doc;
        try {
            DocumentBuilder db = DocumentBuilderFactory.newInstance().newDocumentBuilder();
            doc = db.parse(new ByteArrayInputStream(xml.toString().getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            System.out.println("web.xml non valido");
            return;
        }
        Map<String, String> classi = new HashMap<>();
        NodeList servlet = doc.getElementsByTagName("servlet");
        for (int i = 0; i < servlet.getLength(); i++) {
            Element s = (Element) servlet.item(i);
            classi.put(figlio(s, "servlet-name"), figlio(s, "servlet-class"));
        }
        Map<String, String> mappe = new HashMap<>();
        NodeList mapping = doc.getElementsByTagName("servlet-mapping");
        for (int i = 0; i < mapping.getLength(); i++) {
            Element m = (Element) mapping.item(i);
            mappe.put(figlio(m, "url-pattern"), figlio(m, "servlet-name"));
        }
        while (in.hasNextLine()) {
            String p = in.nextLine().trim();
            if (p.isEmpty()) continue;
            String nome = mappe.get(p);
            if (nome == null) System.out.println(p + " -> 404");
            else if (!classi.containsKey(nome)) System.out.println(p + " -> errore: servlet " + nome + " non dichiarata");
            else System.out.println(p + " -> " + classi.get(nome));
        }
    }
}
```
:::

:::recap
- Tomcat si estrae da uno zip: bin per avviarlo, conf per configurarlo, webapps per le applicazioni, logs per gli errori.
- Un'applicazione ha le pagine nella radice e in WEB-INF web.xml, classes e lib (cartella non scaricabile dal browser).
- web.xml associa servlet e URL, imposta pagina iniziale, errori e durata della sessione.
- Si compila con servlet-api.jar nel classpath; si pubblica copiando la cartella o un file WAR, anche dal Manager.
:::
