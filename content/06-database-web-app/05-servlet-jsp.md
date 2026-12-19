---
id: c6-05
title: Servlet e JSP
goal: Conoscere servlet e pagine JSP, il loro ciclo di vita e come generare pagine dinamiche in modo sicuro.
minutes: 25
---

## Pagine dinamiche con Java
Una pagina **statica** è un file HTML sempre uguale. Una pagina **dinamica** viene generata da un programma a ogni richiesta: la lista dei voti di *quello* studente, il carrello di *quel* cliente. In Java lo si fa con le **servlet**, classi che girano dentro un **servlet container** (il più usato è **Apache Tomcat**) e rispondono alle richieste HTTP.

```text
 browser ──richiesta──▶ Tomcat ──▶ trova la servlet per quel percorso ──▶ doGet / doPost
         ◀──risposta HTML──────────────────────────────────────────────────┘
```

## Una servlet
Le classi stanno nel package `jakarta.servlet` (prima di Tomcat 10 era `javax.servlet`): fanno parte di **Jakarta EE**, non del JDK, quindi questo codice si compila solo in un progetto web.

```java
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import java.io.*;

@WebServlet("/saluta")                         // l'URL a cui risponde
public class SalutaServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String nome = req.getParameter("nome");            // ?nome=… (null se manca)
        if (nome == null || nome.isBlank()) nome = "ospite";

        resp.setContentType("text/html; charset=UTF-8");
        PrintWriter out = resp.getWriter();
        out.println("<!DOCTYPE html><html><body>");
        out.println("<h1>Ciao " + escapeHtml(nome) + "!</h1>");
        out.println("</body></html>");
    }

    static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }
}
```

Il **ciclo di vita** di una servlet è gestito dal container:

| Fase | Metodo | Quante volte |
|---|---|---|
| caricamento | `init()` | una, alla prima richiesta (o all'avvio) |
| servizio | `service()` → `doGet`, `doPost`… | a ogni richiesta, anche in parallelo |
| distruzione | `destroy()` | una, quando l'applicazione si ferma |

Una sola istanza serve **tutte** le richieste, in thread diversi: niente attributi che cambiano per un singolo utente. Per ricordare qualcosa di un utente tra una richiesta e l'altra c'è la **sessione**: `req.getSession().setAttribute("carrello", carrello)`.

## JSP
Scrivere HTML dentro `println` è scomodo. Una **JSP** (*Jakarta Server Pages*) è il contrario: una pagina HTML con dentro pezzi dinamici. Tomcat la trasforma in una servlet la prima volta che viene richiesta.

```jsp
<%@ page contentType="text/html; charset=UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<html>
<body>
  <h1>Voti di ${studente.nome}</h1>          <%-- Expression Language --%>
  <ul>
    <c:forEach var="v" items="${voti}">
      <li><c:out value="${v.materia}"/>: ${v.voto}</li>
    </c:forEach>
  </ul>
</body>
</html>
```

Nelle applicazioni ben fatte si usa MVC anche sul web: la **servlet** fa da controller (legge i parametri, chiama il DAO, mette i dati nella richiesta con `req.setAttribute`), la **JSP** fa da vista (mostra i dati), il **DAO** e le classi del dominio sono il modello.

## Un pericolo: XSS
Se una pagina mostra così com'è un testo scritto da un utente, e quel testo contiene `<script>…</script>`, il browser di chi guarda lo esegue: è il **Cross-Site Scripting** (XSS). Per questo il nome nella servlet passa da `escapeHtml`, e nelle JSP si usa `<c:out>`, che sostituisce `<`, `>`, `&` e `"` con le loro *entità* HTML.

```java run
public class Main {
    static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    public static void main(String[] args) {
        String commento = "<script>rubaCookie()</script> Bel post & grazie!";
        System.out.println("<p>" + commento + "</p>");               // pericoloso
        System.out.println("<p>" + escapeHtml(commento) + "</p>");   // sicuro
    }
}
```

```output
<p><script>rubaCookie()</script> Bel post & grazie!</p>
<p>&lt;script&gt;rubaCookie()&lt;/script&gt; Bel post &amp; grazie!</p>
```

>! L'ordine conta: `&` va sostituito **per primo**, altrimenti trasformeresti anche le `&` delle entità appena create (`&lt;` diventerebbe `&amp;lt;`).

:::quiz
? Quante istanze di una servlet crea normalmente Tomcat?
+ Una sola, che serve tutte le richieste
- Una per ogni richiesta
- Una per ogni utente
> Per questo gli attributi della servlet sono condivisi tra tutti gli utenti e i dati personali vanno nella sessione.
:::

:::run
Premi **▶ Prova nell'editor** e completa `escapeHtml` sostituendo anche l'apice singolo `'` con `&#39;`; prova con il commento `L'ora <b>giusta</b>`.
expect: L&#39;ora &lt;b&gt;giusta&lt;/b&gt;

```java solution
public class Main {
    static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;");
    }

    public static void main(String[] args) {
        System.out.println(escapeHtml("L'ora <b>giusta</b>"));
    }
}
```
:::

:::lessico
- **Servlet** (servlet): una classe Java che gira in un server web e genera la risposta alle richieste HTTP.
- **Contenitore di servlet** (servlet container): il server, come Tomcat, che gestisce il ciclo di vita delle servlet.
- **JSP** (Jakarta Server Pages): una pagina HTML con parti dinamiche, trasformata dal server in una servlet.
- **Cross-site scripting** (XSS): l'attacco che inserisce codice JavaScript in una pagina attraverso dati non controllati.
- **Escape HTML** (HTML escaping): la sostituzione dei caratteri speciali con le entità HTML per mostrarli come testo.
:::

## Sfida
:::sfida
Un mini motore di template, come fanno JSP ed Expression Language: leggi un template (prima riga) con segnaposto `${nome}`, poi coppie `chiave=valore` fino a `fine`. Sostituisci ogni `${chiave}` con il valore **dopo l'escape HTML** (`&`, `<`, `>`, `"`); `${!chiave}` inserisce il valore **senza** escape (per HTML fidato); una chiave non definita diventa una stringa vuota e viene segnalata dopo il risultato con `Attenzione: chiave X non definita` (una volta per chiave, nell'ordine in cui compaiono). Un `${` senza `}` resta com'è.

```java starter
import java.util.*;

public class Main {
    static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String template = in.nextLine();
        Map<String, String> valori = new HashMap<>();
        String r = in.nextLine();
        while (!r.equals("fine")) {
            int uguale = r.indexOf('=');
            valori.put(r.substring(0, uguale), r.substring(uguale + 1));
            r = in.nextLine();
        }
        // sostituisci i segnaposto
    }
}
```

```test
<h1>Ciao ${nome}</h1><p>${!firma}</p><p>${voto}</p>
nome=<i>Ada</i> & co
firma=<b>Prof</b>
fine
>>>
<h1>Ciao &lt;i&gt;Ada&lt;/i&gt; &amp; co</h1><p><b>Prof</b></p><p></p>
Attenzione: chiave voto non definita
```

```test
Totale: ${a} ${b} ${a} ${incompleto
a=1
fine
>>>
Totale: 1  1 ${incompleto
Attenzione: chiave b non definita
```

hint: Scorri con `int i = template.indexOf("${", da)`; trova la chiusura con `template.indexOf('}', i)`. Se non c'è, copia il resto e fermati.
hint: Usa un `LinkedHashSet<String>` per le chiavi mancanti: evita i doppioni e mantiene l'ordine.

```java solution
import java.util.*;

public class Main {
    static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String template = in.nextLine();
        Map<String, String> valori = new HashMap<>();
        String r = in.nextLine();
        while (!r.equals("fine")) {
            int uguale = r.indexOf('=');
            valori.put(r.substring(0, uguale), r.substring(uguale + 1));
            r = in.nextLine();
        }
        StringBuilder out = new StringBuilder();
        Set<String> mancanti = new LinkedHashSet<>();
        int da = 0;
        while (true) {
            int i = template.indexOf("${", da);
            int j = i < 0 ? -1 : template.indexOf('}', i);
            if (i < 0 || j < 0) {
                out.append(template.substring(da));
                break;
            }
            out.append(template, da, i);
            String chiave = template.substring(i + 2, j);
            boolean grezzo = chiave.startsWith("!");
            if (grezzo) chiave = chiave.substring(1);
            String v = valori.get(chiave);
            if (v == null) {
                mancanti.add(chiave);
            } else {
                out.append(grezzo ? v : escapeHtml(v));
            }
            da = j + 1;
        }
        System.out.println(out);
        for (String m : mancanti) System.out.println("Attenzione: chiave " + m + " non definita");
    }
}
```
:::

:::recap
- Una servlet estende HttpServlet e risponde con doGet/doPost; gira in un container come Tomcat.
- Ciclo di vita: init una volta, service a ogni richiesta (in parallelo), destroy alla fine.
- JSP: HTML con parti dinamiche (EL ${…}, tag JSTL); diventa una servlet.
- MVC sul web: servlet controller, JSP vista, DAO modello.
- Tutto ciò che arriva dall'utente va «escapato» prima di finire nell'HTML (XSS).
:::
