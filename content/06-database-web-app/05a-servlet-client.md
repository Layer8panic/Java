---
id: c6-servlet
title: Servlet: moduli, sessioni e database in rete
goal: Ricevere i dati dei moduli con doPost, ricordare l'utente con le sessioni e collegare una servlet a un database.
minutes: 25
---

## Interazione con il client: doGet e doPost
Una servlet riceve la richiesta in un oggetto `HttpServletRequest` e scrive la risposta in un `HttpServletResponse`. Per i moduli inviati con `method="post"` si sovrascrive **`doPost`**; per i link e le richieste con parametri nell'URL **`doGet`**.

| Metodo della richiesta | Che cosa restituisce |
|---|---|
| `getParameter("nome")` | il valore del parametro, oppure `null` se manca |
| `getParameterValues("corsi")` | tutti i valori di un parametro ripetuto (caselle di spunta), oppure `null` |
| `getMethod()`, `getRequestURI()` | metodo e percorso richiesti |
| `getSession()` | la sessione dell'utente (vedi sotto) |

| Metodo della risposta | A che cosa serve |
|---|---|
| `setContentType("text/html; charset=UTF-8")` | dice al browser che cosa riceve |
| `getWriter()` | il flusso su cui scrivere l'HTML |
| `sendRedirect("pagina")` | manda il browser a un altro indirizzo (codice 302) |
| `sendError(404, "messaggio")` | risponde con un codice d'errore |

```java
@WebServlet("/media")
public class MediaServlet extends HttpServlet {
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        req.setCharacterEncoding("UTF-8");                 // per leggere bene accenti e simboli
        resp.setContentType("text/html; charset=UTF-8");
        PrintWriter out = resp.getWriter();
        String[] voti = req.getParameterValues("voto");    // <input name="voto"> ripetuto più volte
        if (voti == null) { resp.sendError(400, "Nessun voto"); return; }
        double somma = 0; int n = 0;
        for (String v : voti) {
            try { somma += Double.parseDouble(v.replace(',', '.')); n++; }
            catch (NumberFormatException e) { /* voto non valido: lo si ignora */ }
        }
        out.println("<p>Voti validi: " + n + "</p>");
        out.println(n == 0 ? "<p>Nessun voto valido</p>" : String.format("<p>Media: %.2f</p>", somma / n));
    }
}
```

> Un modulo HTML controlla i dati (`required`, `type="number"`), ma i controlli del browser si possono aggirare facilmente. La servlet deve **sempre** ricontrollare tutto: il server non si fida mai del client.

Dopo un POST che modifica dei dati si risponde di solito con `sendRedirect` verso una pagina di conferma: così se l'utente ricarica la pagina il browser non reinvia il modulo (è lo schema **Post/Redirect/Get**).

:::lessico
- **Richiesta** (request): l'oggetto `HttpServletRequest` con tutto ciò che il browser ha inviato: parametri, intestazioni, sessione.
- **Risposta** (response): l'oggetto `HttpServletResponse` in cui la servlet scrive la pagina o il codice d'errore.
- **Validazione lato server** (server-side validation): il controllo dei dati fatto dal server, indispensabile anche se il browser li ha già controllati.
- **Redirezione** (redirect): la risposta che dice al browser di caricare un altro indirizzo.
:::

## Le sessioni
HTTP è un protocollo **senza stato** (*stateless*): ogni richiesta è indipendente, il server non ricorda chi l'ha mandata. Per riconoscere l'utente tra una pagina e l'altra (il login, il carrello) si usa la **sessione**:

1. alla prima richiesta il server crea una sessione con un **identificativo** casuale e lo manda al browser in un **cookie** (`JSESSIONID`);
2. il browser rimanda quel cookie a ogni richiesta successiva;
3. il server ritrova così la sessione e i dati che ci aveva messo.

```java
HttpSession s = req.getSession();                 // la crea se non c'è
Integer visite = (Integer) s.getAttribute("visite");
visite = visite == null ? 1 : visite + 1;
s.setAttribute("visite", visite);                 // ricordato fino alla scadenza della sessione
s.setMaxInactiveInterval(30 * 60);                // scade dopo 30 minuti di inattività
// al logout: s.invalidate();
```

Ci sono tre «contenitori» di dati, con durate diverse:

| Oggetto | Dura | Esempio |
|---|---|---|
| `request.setAttribute` | una sola richiesta | dati da passare a una JSP |
| `session.setAttribute` | finché l'utente naviga | utente loggato, carrello |
| `getServletContext().setAttribute` | finché l'applicazione è attiva, per **tutti** gli utenti | contatore delle visite totali |

:::quiz
? Dove salvi il carrello degli acquisti di un utente?
- In un attributo della servlet
+ Nella sessione dell'utente
- Nel ServletContext
> Gli attributi della servlet e il ServletContext sono condivisi da tutti gli utenti: il carrello è personale.
:::

:::lessico
- **Protocollo senza stato** (stateless protocol): un protocollo, come HTTP, in cui ogni richiesta è indipendente dalle precedenti.
- **Sessione** (session): l'insieme dei dati che il server conserva per un singolo utente mentre naviga.
- **Cookie** (cookie): un piccolo testo che il server fa salvare al browser e che il browser rimanda a ogni richiesta.
- **Contesto dell'applicazione** (application context, ServletContext): lo spazio di dati condiviso da tutte le servlet e da tutti gli utenti di un'applicazione web.
:::

## Accesso ai database in rete
Una servlet può usare JDBC come qualunque programma Java: legge i parametri, interroga il database, scrive l'HTML. In un'applicazione ordinata il codice è diviso secondo **MVC**: la servlet fa da controllore e chiama un **DAO**, che sa parlare con il database.

```java
@WebServlet("/utenti")
public class UtentiServlet extends HttpServlet {
    private final UtenteDAO dao = new UtenteDAOJdbc("jdbc:mysql://localhost:3306/scuola", "web", "segreta");

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException, ServletException {
        String classe = req.getParameter("classe");
        try {
            req.setAttribute("utenti", dao.perClasse(classe == null ? "" : classe));
            req.getRequestDispatcher("/utenti.jsp").forward(req, resp);   // la JSP mostra la lista
        } catch (RuntimeException e) {
            resp.sendError(500, "Database non raggiungibile");
        }
    }
}
```

> Aprire una connessione al database è un'operazione lenta. Nei server veri le connessioni si prendono da un **pool** (un gruppo di connessioni già aperte e riusate), configurato in Tomcat come `DataSource`.

:::run
Le servlet girano solo dentro un server, ma il meccanismo della sessione si può simulare. Premi **▶ Prova nell'editor**: una mappa fa da elenco delle sessioni, la chiave è l'identificativo che il browser rimanda nel cookie. Tre richieste, due utenti: A torna una seconda volta e il «server» lo riconosce.
expect: utente A: visita 2

```java solution
import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> sessioni = new HashMap<>();
        String[] richieste = { "A", "B", "A" };
        for (String id : richieste) {
            int visite = sessioni.getOrDefault(id, 0) + 1;
            sessioni.put(id, visite);
            System.out.println("utente " + id + ": visita " + visite);
        }
    }
}
```
:::

:::lessico
- **Inoltro** (forward): il passaggio della richiesta da una servlet a una JSP sul server, senza che il browser se ne accorga.
- **Pool di connessioni** (connection pool): un gruppo di connessioni al database già aperte, prestate alle richieste e poi restituite.
- **Applicazione a tre livelli** (three-tier architecture): browser, server applicativo e database, ognuno con il suo compito.
:::

## Sfida
:::sfida
Simula il server di un **negozio online** con le sessioni. Ogni riga è una richiesta: `idSessione azione parametro`. Azioni:

- `login nome` → salva il nome nella sessione e risponde `Ciao nome`;
- `aggiungi prodotto` → aggiunge il prodotto al carrello della sessione (solo se l'utente ha fatto il login, altrimenti `401 accesso richiesto`) e risponde `Carrello: n prodotti`;
- `carrello -` → risponde con i prodotti in ordine di aggiunta separati da virgola, oppure `Carrello vuoto` (anche qui serve il login);
- `logout -` → cancella la sessione e risponde `Arrivederci nome`;
- `visite -` → risponde con il numero totale di richieste ricevute dal server fino a quel momento, compresa questa (un dato del contesto, condiviso).

Ogni risposta si stampa come `[id] risposta`. Leggi fino a `fine`.

```java starter
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, Map<String, Object>> sessioni = new HashMap<>();   // id → attributi della sessione
        int visiteTotali = 0;                                         // attributo del contesto
        while (in.hasNext()) {
            String id = in.next();
            if (id.equals("fine")) break;
            String azione = in.next();
            String param = in.next();
            // gestisci la richiesta
        }
    }
}
```

```test
s1 aggiungi pane
s1 login Ada
s1 aggiungi pane
s2 login Bob
s1 aggiungi latte
s2 carrello -
s1 carrello -
s2 visite -
s1 logout -
s1 carrello -
fine
>>>
[s1] 401 accesso richiesto
[s1] Ciao Ada
[s1] Carrello: 1 prodotti
[s2] Ciao Bob
[s1] Carrello: 2 prodotti
[s2] Carrello vuoto
[s1] pane, latte
[s2] 8
[s1] Arrivederci Ada
[s1] 401 accesso richiesto
```

```test
x visite -
fine
>>>
[x] 1
```

hint: `Map<String, Object> s = sessioni.computeIfAbsent(id, k -> new HashMap<>());` è come `req.getSession()`. Il nome: `s.get("utente")`; il carrello: `(List<String>) s.computeIfAbsent("carrello", k -> new ArrayList<String>())`.
hint: Incrementa `visiteTotali` all'inizio di ogni richiesta; `logout` fa `sessioni.remove(id)`.

```java solution
import java.util.*;

public class Main {
    @SuppressWarnings("unchecked")
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, Map<String, Object>> sessioni = new HashMap<>();
        int visiteTotali = 0;
        while (in.hasNext()) {
            String id = in.next();
            if (id.equals("fine")) break;
            String azione = in.next();
            String param = in.next();
            visiteTotali++;
            Map<String, Object> s = sessioni.computeIfAbsent(id, k -> new HashMap<>());
            String utente = (String) s.get("utente");
            String risposta;
            switch (azione) {
                case "login" -> {
                    s.put("utente", param);
                    risposta = "Ciao " + param;
                }
                case "aggiungi" -> {
                    if (utente == null) {
                        risposta = "401 accesso richiesto";
                    } else {
                        List<String> c = (List<String>) s.computeIfAbsent("carrello", k -> new ArrayList<String>());
                        c.add(param);
                        risposta = "Carrello: " + c.size() + " prodotti";
                    }
                }
                case "carrello" -> {
                    if (utente == null) {
                        risposta = "401 accesso richiesto";
                    } else {
                        List<String> c = (List<String>) s.get("carrello");
                        risposta = c == null || c.isEmpty() ? "Carrello vuoto" : String.join(", ", c);
                    }
                }
                case "logout" -> {
                    sessioni.remove(id);
                    risposta = "Arrivederci " + utente;
                }
                case "visite" -> risposta = String.valueOf(visiteTotali);
                default -> risposta = "404 azione sconosciuta";
            }
            System.out.println("[" + id + "] " + risposta);
        }
    }
}
```
:::

:::recap
- doGet per link e parametri nell'URL, doPost per i moduli; getParameter, getParameterValues, sendRedirect, sendError.
- Il server ricontrolla sempre i dati: il client non è affidabile.
- HTTP è senza stato: la sessione (cookie JSESSIONID) ricorda l'utente; request, session e contesto hanno durate diverse.
- Una servlet usa JDBC tramite un DAO e passa i dati a una JSP con forward; le connessioni si prendono da un pool.
:::
