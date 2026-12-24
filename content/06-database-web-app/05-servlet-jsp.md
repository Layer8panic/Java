---
id: c6-05
title: Le servlet
goal: Scrivere una servlet, leggere i dati di un modulo con doGet e doPost e mostrare il testo degli utenti in modo sicuro.
minutes: 25
---

## Pagine dinamiche con Java
Una pagina dinamica viene costruita da un programma a ogni richiesta: la lista dei voti di *quello* studente, il carrello di *quel* cliente. In Java lo si fa con le **servlet**, classi che girano dentro un **contenitore di servlet**, di solito **Apache Tomcat**, e rispondono alle richieste HTTP.

```text
 browser ──richiesta──▶ Tomcat ──▶ trova la servlet per quel percorso ──▶ doGet / doPost
         ◀──risposta HTML──────────────────────────────────────────────────┘
```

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

Il **ciclo di vita** di una servlet lo gestisce il container: `init()` una volta, quando la servlet viene caricata; `doGet` o `doPost` a ogni richiesta; `destroy()` una volta, quando l'applicazione si ferma. Una sola istanza serve **tutte** le richieste, anche contemporanee: per questo i dati di un singolo utente non vanno mai negli attributi della servlet.

:::quiz
? Quante istanze di una servlet crea normalmente Tomcat?
+ Una sola, che serve tutte le richieste
- Una per ogni richiesta
- Una per ogni utente
> Per questo gli attributi della servlet sono condivisi tra tutti gli utenti e i dati personali vanno nella sessione.
:::

:::lessico
- **Servlet** (servlet): una classe Java che gira in un server web e genera la risposta alle richieste HTTP.
- **Contenitore di servlet** (servlet container): il server, come Tomcat, che carica le servlet e passa loro le richieste.
- **Ciclo di vita** (lifecycle): le fasi di una servlet, dal caricamento con init alla chiusura con destroy.
:::

## Moduli: doGet e doPost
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

> Un modulo HTML controlla i dati (`required`, `type="number"`), ma quei controlli si aggirano facilmente. Serve la **validazione lato server**: la servlet ricontrolla **sempre** tutto, perché il server non si fida mai del client.

Dopo un POST che modifica dei dati si risponde di solito con una **redirezione**, `sendRedirect`, verso una pagina di conferma: così se l'utente ricarica la pagina il browser non reinvia il modulo (è lo schema **Post/Redirect/Get**).

:::quiz
? In un modulo l'utente spunta due caselle, tutte e due con `name="corsi"`. Come le leggi nella servlet?
- `req.getParameter("corsi")`
  ! Restituisce solo la prima.
+ `req.getParameterValues("corsi")`
- `req.getSession().getAttribute("corsi")`
  ! La sessione conserva quello che ci metti tu, non i campi del modulo.
> Restituisce un array con tutti i valori. Se nessuna casella è spuntata vale `null`: va controllato prima di scorrerlo.
:::

:::lessico
- **Richiesta** (request): l'oggetto `HttpServletRequest` con tutto ciò che il browser ha inviato: parametri, intestazioni, sessione.
- **Risposta** (response): l'oggetto `HttpServletResponse` in cui la servlet scrive la pagina o il codice d'errore.
- **Validazione lato server** (server-side validation): il controllo dei dati fatto dal server, indispensabile anche se il browser li ha già controllati.
- **Redirezione** (redirect): la risposta che dice al browser di caricare un altro indirizzo.
:::

## Un pericolo: XSS
Se una pagina mostra così com'è un testo scritto da un utente, e quel testo contiene `<script>…</script>`, il browser di chi guarda lo esegue: è il **Cross-Site Scripting** (XSS). Per questo il nome nella servlet passa da `escapeHtml`: è l'**escape HTML**, e nelle JSP si usa `<c:out>`, che sostituisce `<`, `>`, `&` e `"` con le loro *entità* HTML.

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
- **Cross-site scripting** (XSS): l'attacco che inserisce codice JavaScript in una pagina attraverso dati non controllati.
- **Escape HTML** (HTML escaping): la sostituzione dei caratteri speciali con le entità HTML per mostrarli come testo.
:::

## Sfida
:::sfida
La servlet della **media dei voti** riceve i dati di un modulo come query string, per esempio `nome=Ada&voto=7&voto=8,5&voto=dieci`. Leggi la query string (una riga), separa i parametri con `split("&")` e ognuno in nome e valore con `split("=", 2)`.

Stampa le righe della pagina di risposta:

- `<h1>Voti di NOME</h1>`, con il nome dopo l'escape HTML (`ospite` se il parametro `nome` manca o è vuoto);
- `<p>Ignorato: X</p>` per ogni voto che non è un numero (accetta anche la virgola come separatore decimale), anch'esso dopo l'escape;
- `<p>Media: M</p>` con due decimali e il punto, oppure `<p>Nessun voto valido</p>`.

```java starter
import java.util.Locale;
import java.util.Scanner;

public class Main {
    static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String query = in.hasNextLine() ? in.nextLine().trim() : "";
        // leggi i parametri e scrivi la pagina
    }
}
```

```test
nome=Ada&voto=7&voto=8,5&voto=dieci
>>>
<h1>Voti di Ada</h1>
<p>Ignorato: dieci</p>
<p>Media: 7.75</p>
```

```test
voto=<b>&nome=
>>>
<h1>Voti di ospite</h1>
<p>Ignorato: &lt;b&gt;</p>
<p>Nessun voto valido</p>
```

hint: Per ogni pezzo: `String[] kv = p.split("=", 2); String chiave = kv[0]; String valore = kv.length > 1 ? kv[1] : "";`
hint: Accumula prima le righe «Ignorato» in uno StringBuilder e stampa il titolo per primo, perché il nome può arrivare dopo i voti.

```java solution
import java.util.Locale;
import java.util.Scanner;

public class Main {
    static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String query = in.hasNextLine() ? in.nextLine().trim() : "";
        String nome = "";
        StringBuilder ignorati = new StringBuilder();
        double somma = 0;
        int n = 0;
        for (String p : query.split("&")) {
            if (p.isEmpty()) continue;
            String[] kv = p.split("=", 2);
            String valore = kv.length > 1 ? kv[1] : "";
            if (kv[0].equals("nome")) {
                nome = valore.trim();
            } else if (kv[0].equals("voto")) {
                try {
                    somma += Double.parseDouble(valore.replace(',', '.'));
                    n++;
                } catch (NumberFormatException e) {
                    ignorati.append("<p>Ignorato: ").append(escapeHtml(valore)).append("</p>\n");
                }
            }
        }
        System.out.println("<h1>Voti di " + escapeHtml(nome.isEmpty() ? "ospite" : nome) + "</h1>");
        System.out.print(ignorati);
        System.out.println(n == 0 ? "<p>Nessun voto valido</p>" : String.format(Locale.ROOT, "<p>Media: %.2f</p>", somma / n));
    }
}
```
:::

:::recap
- Una servlet estende HttpServlet, risponde a un percorso (@WebServlet) e scrive la pagina con resp.getWriter().
- Il container chiama init una volta, doGet o doPost a ogni richiesta, destroy alla fine; un'istanza serve tutti.
- getParameter e getParameterValues leggono i dati; il server ricontrolla sempre tutto; dopo un POST si usa sendRedirect.
- Ogni testo dell'utente va mostrato dopo l'escape HTML, contro l'XSS.
:::
