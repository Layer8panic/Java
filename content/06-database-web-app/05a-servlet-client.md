---
id: c6-servlet
title: Sessioni e database in rete
goal: Ricordare l'utente tra una pagina e l'altra con le sessioni e collegare una servlet a un database.
minutes: 25
---

## Le sessioni
HTTP è un **protocollo senza stato** (*stateless*): ogni richiesta è indipendente, il server non ricorda chi l'ha mandata. Per riconoscere l'utente tra una pagina e l'altra (il login, il carrello) si usa la **sessione**:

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
| `getServletContext().setAttribute` (il **contesto dell'applicazione**) | finché l'applicazione è attiva, per **tutti** gli utenti | contatore delle visite totali |

Le servlet girano solo dentro un server, ma il meccanismo della sessione si può provare anche qui. Una mappa fa da elenco delle sessioni e la chiave è l'identificativo che il browser rimanda nel cookie:

```java run
import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> sessioni = new HashMap<>();
        String[] richieste = { "A", "B", "A" };
        for (String id : richieste) {
            int visite = sessioni.getOrDefault(id, 0) + 1;      // sessione nuova: si parte da 1
            sessioni.put(id, visite);
            System.out.println("utente " + id + ": visita " + visite);
        }
    }
}
```

```output
utente A: visita 1
utente B: visita 1
utente A: visita 2
```

:::quiz
? Dove salvi il carrello degli acquisti di un utente?
- In un attributo della servlet
+ Nella sessione dell'utente
- Nel ServletContext
> Gli attributi della servlet e il ServletContext sono condivisi da tutti gli utenti: il carrello è personale.
:::

:::run
Premi **▶ Prova nell'editor** e aggiungi il logout. Le richieste diventano `{ "A", "B", "A", "esci A", "A" }`: quando il testo comincia con `esci ` il programma toglie quella sessione dalla mappa e stampa `utente A: sessione chiusa`. La visita dopo deve ripartire da 1.
expect: utente A: sessione chiusa\nutente A: visita 1

```java solution
import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> sessioni = new HashMap<>();
        String[] richieste = { "A", "B", "A", "esci A", "A" };
        for (String id : richieste) {
            if (id.startsWith("esci ")) {
                String chi = id.substring(5);
                sessioni.remove(chi);                          // come s.invalidate()
                System.out.println("utente " + chi + ": sessione chiusa");
                continue;
            }
            int visite = sessioni.getOrDefault(id, 0) + 1;
            sessioni.put(id, visite);
            System.out.println("utente " + id + ": visita " + visite);
        }
    }
}
```
:::

:::lessico
- **Protocollo senza stato** (stateless protocol): un protocollo, come HTTP, in cui ogni richiesta è indipendente dalle precedenti.
- **Sessione** (session): l'insieme dei dati che il server conserva per un singolo utente mentre naviga.
- **Cookie** (cookie): un piccolo testo che il server fa salvare al browser e che il browser rimanda a ogni richiesta.
- **Contesto dell'applicazione** (application context, ServletContext): lo spazio di dati condiviso da tutte le servlet e da tutti gli utenti di un'applicazione web.
:::

## Accesso ai database in rete
Una servlet può usare JDBC come qualunque programma Java: legge i parametri, interroga il database, scrive l'HTML. In un'applicazione ordinata il codice è diviso secondo **MVC**: la servlet fa da controllore e chiama un **DAO**, che sa parlare con il database; poi passa i dati alla JSP con un **inoltro** (`forward`). Browser, server e database formano un'**applicazione a tre livelli**.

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

> Aprire una connessione al database è un'operazione lenta. Nei server veri le connessioni si prendono da un **pool di connessioni** (un gruppo di connessioni già aperte e riusate), configurato in Tomcat come `DataSource`.

:::quiz
? In un'applicazione web divisa secondo MVC, chi esegue la query sul database?
- La JSP
  ! La JSP mostra soltanto la lista che ha ricevuto.
- La servlet, con la sua `Connection`
  ! La servlet fa da controllore: chiede i dati e decide quale pagina mostrare.
+ Il DAO, chiamato dalla servlet
> Se domani cambia il database si tocca solo il DAO: servlet e JSP restano uguali.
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
- HTTP è senza stato: la sessione (cookie JSESSIONID) ricorda l'utente; request, session e contesto hanno durate diverse.
- Una servlet usa JDBC tramite un DAO e passa i dati a una JSP con forward; le connessioni si prendono da un pool.
:::
