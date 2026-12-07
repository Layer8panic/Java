---
id: c6-jsp
title: JSP a fondo: sintassi, oggetti impliciti e database
goal: Leggere e scrivere pagine JSP con direttive, scriptlet, espressioni e azioni, usare gli oggetti impliciti e mostrare i dati di un database.
minutes: 25
---

## Come nasce una JSP
Una pagina JSP è un file `.jsp` con HTML normale e, in mezzo, pezzi di Java tra marcatori speciali. Il server non la manda così com'è: la prima volta che qualcuno la chiede, Tomcat

1. la **traduce** in una classe Java che estende `HttpServlet` (il file `pagina_jsp.java`);
2. la **compila** in `pagina_jsp.class`;
3. la **carica** e chiama `_jspInit()`, poi a ogni richiesta `_jspService()`, e alla fine `_jspDestroy()`.

Per questo la prima apertura di una JSP è più lenta e le successive sono veloci. Se modifichi il file, Tomcat se ne accorge e ripete la traduzione. È il **ciclo di vita** della JSP: lo stesso della servlet, più la fase di traduzione.

> Un errore di sintassi Java dentro una JSP compare solo quando la pagina viene richiesta, come errore 500 con il numero di riga della servlet generata. Per questo conviene tenere poco Java nelle pagine.

:::lessico
- **Traduzione** (translation): il passaggio in cui il server trasforma il file JSP nel sorgente di una servlet.
- **Pagina dinamica lato server** (server-side page): una pagina il cui contenuto viene calcolato dal server a ogni richiesta.
- **Errore 500** (internal server error): il codice HTTP che il server restituisce quando il suo programma va in errore.
:::

## Gli elementi di una JSP
| Elemento | Sintassi | A che cosa serve |
|---|---|---|
| direttiva | `<%@ page … %>`, `<%@ include file="…" %>`, `<%@ taglib … %>` | informazioni per la traduzione: import, codifica, librerie di tag |
| dichiarazione | `<%! int contatore = 0; %>` | attributi e metodi della servlet generata (condivisi da tutti!) |
| scriptlet | `<% for (int i = 0; i < 3; i++) { %>` | istruzioni Java eseguite a ogni richiesta |
| espressione | `<%= nome %>` | scrive nella pagina il valore di un'espressione |
| commento JSP | `<%-- non arriva al browser --%>` | commento eliminato durante la traduzione |
| commento HTML | `<!-- arriva al browser -->` | commento visibile nel sorgente della pagina |
| azione | `<jsp:include page="menu.jsp"/>`, `<jsp:forward page="…"/>`, `<jsp:useBean …/>` | tag XML con un comportamento predefinito |

```jsp
<%@ page contentType="text/html; charset=UTF-8" import="java.time.LocalTime" %>
<%! private int visite = 0; %>                         <%-- dichiarazione: una sola copia per tutti --%>
<html><body>
  <jsp:include page="intestazione.jsp"/>
  <% visite++;                                          // scriptlet
     int ora = LocalTime.now().getHour(); %>
  <p><%= ora < 13 ? "Buongiorno" : "Buonasera" %>, visitatore n. <%= visite %></p>
  <ul>
  <% for (int i = 1; i <= 3; i++) { %>
     <li>Riga <%= i %></li>
  <% } %>
  </ul>
</body></html>
```

Nota come lo scriptlet del `for` si apre in un blocco `<% … %>` e si chiude in un altro: in mezzo c'è HTML che viene ripetuto. Dentro la servlet generata tutto diventa una serie di `out.write(...)`.

:::quiz
? Che differenza c'è tra `<%! int n = 0; %>` e `<% int n = 0; %>`?
+ Il primo crea un attributo condiviso da tutte le richieste, il secondo una variabile locale a ogni richiesta
- Nessuna, sono due modi di scrivere la stessa cosa
- Il primo è un commento
> La dichiarazione finisce tra gli attributi della servlet (una sola istanza per tutti); lo scriptlet finisce dentro _jspService.
:::

:::lessico
- **Direttiva** (directive): l'istruzione `<%@ … %>` che dà indicazioni al traduttore, per esempio gli import o la codifica.
- **Dichiarazione** (declaration): il blocco `<%! … %>` che aggiunge attributi o metodi alla servlet generata.
- **Scriptlet** (scriptlet): un frammento di istruzioni Java `<% … %>` eseguito a ogni richiesta.
- **Espressione JSP** (expression): il blocco `<%= … %>` che stampa nella pagina il valore calcolato.
- **Azione standard** (standard action): un tag `<jsp:…>` che include, inoltra o crea oggetti senza scrivere codice Java.
:::

## Gli oggetti impliciti
Dentro scriptlet ed espressioni ci sono variabili già pronte, senza dichiararle:

| Oggetto | Tipo | Che cos'è |
|---|---|---|
| `request` | `HttpServletRequest` | la richiesta: parametri, attributi |
| `response` | `HttpServletResponse` | la risposta |
| `out` | `JspWriter` | dove scrivere il testo della pagina |
| `session` | `HttpSession` | la sessione dell'utente |
| `application` | `ServletContext` | i dati comuni a tutta l'applicazione |
| `config` | `ServletConfig` | la configurazione della pagina |
| `pageContext` | `PageContext` | accesso a tutti gli altri oggetti |
| `page` | `Object` | la servlet stessa (`this`) |
| `exception` | `Throwable` | l'errore, solo nelle pagine con `isErrorPage="true"` |

## Passare parametri a una JSP
Una JSP legge i parametri di un modulo o dell'URL come una servlet:

```jsp
<%
  String nome = request.getParameter("nome");
  if (nome == null || nome.isBlank()) nome = "ospite";
%>
<p>Ciao <%= nome %></p>          <%-- attenzione: senza escape è vulnerabile a XSS --%>
```

Con le azioni si possono anche **aggiungere** parametri quando si include o si inoltra:

```jsp
<jsp:forward page="risultato.jsp">
  <jsp:param name="esito" value="ok"/>
</jsp:forward>
```

:::lessico
- **Oggetto implicito** (implicit object): una variabile come `request`, `session` o `out` che la JSP mette a disposizione senza dichiararla.
- **Pagina di errore** (error page): una JSP con `isErrorPage="true"` che riceve l'eccezione nell'oggetto `exception`.
- **Ambito** (scope): la durata di un attributo: pagina, richiesta, sessione o applicazione.
:::

## EL e JSTL: JSP senza Java
Lo stile moderno toglie il Java dalle pagine. Al suo posto:

- l'**Expression Language** (EL): `${param.nome}`, `${sessionScope.utente}`, `${libro.titolo}` (chiama `getTitolo()`), `${voto >= 6 ? 'sufficiente' : 'insufficiente'}`;
- la **JSTL** (*JSP Standard Tag Library*): tag per condizioni, cicli e formattazione.

```jsp
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<c:if test="${empty param.nome}"><p>Scrivi il tuo nome</p></c:if>
<c:choose>
  <c:when test="${voto >= 6}">Promosso</c:when>
  <c:otherwise>Da recuperare</c:otherwise>
</c:choose>
<c:forEach var="i" begin="1" end="3"><li>${i}</li></c:forEach>
<p>Ciao <c:out value="${param.nome}"/></p>      <%-- c:out fa l'escape: niente XSS --%>
```

## Una JSP che legge un database
Nei progetti piccoli capita di vedere JDBC direttamente in una JSP:

```jsp
<%@ page import="java.sql.*" contentType="text/html; charset=UTF-8" %>
<table border="1"><tr><th>Titolo</th><th>Autore</th></tr>
<%
  try (Connection c = DriverManager.getConnection("jdbc:mysql://localhost/biblioteca", "web", "segreta");
       PreparedStatement ps = c.prepareStatement("SELECT titolo, autore FROM libri WHERE anno >= ?")) {
      ps.setInt(1, 2000);
      try (ResultSet rs = ps.executeQuery()) {
          while (rs.next()) { %>
            <tr><td><%= rs.getString("titolo") %></td><td><%= rs.getString("autore") %></td></tr>
<%        }
      }
  } catch (SQLException e) { %>
      <tr><td colspan="2">Database non disponibile</td></tr>
<% } %>
</table>
```

Allo stesso modo una JSP può **modificare** i dati: la pagina che riceve il modulo di iscrizione legge i parametri, li controlla e li inserisce con `executeUpdate`.

```jsp
<%
  String nome = request.getParameter("nome"), email = request.getParameter("email");
  if (nome == null || nome.isBlank() || email == null || !email.contains("@")) { %>
    <p>Dati non validi. <a href="iscrizione.html">Torna al modulo</a></p>
<% } else {
    try (Connection c = DriverManager.getConnection("jdbc:mysql://localhost/servizio", "web", "segreta");
         PreparedStatement ps = c.prepareStatement("INSERT INTO utenti (nome, email) VALUES (?, ?)")) {
        ps.setString(1, nome.trim());
        ps.setString(2, email.trim().toLowerCase());
        ps.executeUpdate(); %>
        <p>Iscrizione completata, <c:out value="${param.nome}"/>.</p>
<%  } catch (SQLException e) { %>
        <p>Email già registrata o database non disponibile.</p>
<%  }
  } %>
```

Funziona, ma mescola dati e grafica. Appena il progetto cresce si sposta la query in un DAO chiamato da una servlet, e la JSP mostra solo la lista con `<c:forEach>` (lo schema MVC della lezione precedente).

:::run
Una JSP con un ciclo diventa, una volta tradotta, una serie di `out.write`. Premi **▶ Prova nell'editor**: il programma fa a mano quello che farebbe la servlet generata per la lista `<% for … %><li>Riga <%= i %></li><% } %>`.
expect: <li>Riga 3</li>

```java solution
public class Main {
    public static void main(String[] args) {
        StringBuilder out = new StringBuilder();
        out.append("<ul>\n");
        for (int i = 1; i <= 3; i++) {
            out.append("  <li>Riga ").append(i).append("</li>\n");
        }
        out.append("</ul>");
        System.out.println(out);
    }
}
```
:::

:::lessico
- **Expression Language** (EL): la sintassi `${…}` per leggere attributi, parametri e proprietà degli oggetti nella pagina.
- **Libreria di tag** (tag library, JSTL): un insieme di tag pronti, come `c:if` e `c:forEach`, che sostituiscono gli scriptlet.
- **Separazione delle responsabilità** (separation of concerns): tenere in parti diverse del programma i dati, la logica e la grafica.
:::

## Sfida
:::sfida
Genera come farebbe una JSP la **tavola pitagorica** in HTML. Leggi `n` (da 1 a 12; altrimenti stampa `Errore: n deve essere tra 1 e 12`). Stampa:

- `<table>` su una riga;
- una riga d'intestazione `<tr><th>x</th><th>1</th>…<th>n</th></tr>`;
- per ogni `i` da 1 a `n` una riga `<tr><th>i</th><td>…</td>…</tr>`; il prodotto sulla diagonale (`i == j`) va scritto come `<td class="q">i*j</td>` (i quadrati);
- `</table>`.

```java starter
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        if (!in.hasNextInt()) { System.out.println("Errore: n deve essere tra 1 e 12"); return; }
        int n = in.nextInt();
        // genera la tabella
    }
}
```

```test
3
>>>
<table>
<tr><th>x</th><th>1</th><th>2</th><th>3</th></tr>
<tr><th>1</th><td class="q">1</td><td>2</td><td>3</td></tr>
<tr><th>2</th><td>2</td><td class="q">4</td><td>6</td></tr>
<tr><th>3</th><td>3</td><td>6</td><td class="q">9</td></tr>
</table>
```

```test
13
>>>
Errore: n deve essere tra 1 e 12
```

```test
ciao
>>>
Errore: n deve essere tra 1 e 12
```

hint: Due cicli annidati, come gli scriptlet `<% for %>` di una JSP. Costruisci ogni riga in uno `StringBuilder` e stampala alla fine.
hint: La cella: `i == j ? "<td class=\"q\">" : "<td>"`, poi il prodotto e `</td>`.

```java solution
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        if (!in.hasNextInt()) { System.out.println("Errore: n deve essere tra 1 e 12"); return; }
        int n = in.nextInt();
        if (n < 1 || n > 12) { System.out.println("Errore: n deve essere tra 1 e 12"); return; }
        System.out.println("<table>");
        StringBuilder r = new StringBuilder("<tr><th>x</th>");
        for (int j = 1; j <= n; j++) r.append("<th>").append(j).append("</th>");
        System.out.println(r.append("</tr>"));
        for (int i = 1; i <= n; i++) {
            r = new StringBuilder("<tr><th>" + i + "</th>");
            for (int j = 1; j <= n; j++) {
                r.append(i == j ? "<td class=\"q\">" : "<td>").append(i * j).append("</td>");
            }
            System.out.println(r.append("</tr>"));
        }
        System.out.println("</table>");
    }
}
```
:::

:::recap
- Una JSP viene tradotta in servlet, compilata e poi eseguita; la prima richiesta è più lenta.
- Direttive <%@ %>, dichiarazioni <%! %>, scriptlet <% %>, espressioni <%= %>, commenti <%-- --%>, azioni <jsp:…>.
- Oggetti impliciti: request, response, out, session, application, config, pageContext, page, exception.
- EL ${…} e JSTL tolgono il Java dalle pagine; c:out fa l'escape.
- JDBC in una JSP funziona, ma con MVC la query va in un DAO.
:::
