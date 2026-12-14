# Übergabe an den Studiengangsleiter – Konten und Hosting

> Stand 2026-12-07. Bis zum Start laufen alle Dienste über die Konten von Julia. Vor dem Livegang gehen sie an den Studiengangsleiter über, denn er ist als Privatperson der **Verantwortliche** im Sinne der DSGVO (`docs/privacy.md`). Die Konten, über die echte Nutzerdaten laufen, gehören deshalb ihm, und die Auftragsverarbeitungsverträge (AVV) schließt er selbst ab.
>
> Diese Liste ist die Vorbereitung. Den eigentlichen Livegang führt `/deploy` durch, sobald alle Features „Approved“ sind.

## Grundregeln

- **Zugangsdaten nie per Mail oder Chat weitergeben.** Neue Schlüssel (API-Keys, Secrets) erzeugt der Studiengangsleiter selbst in seinem Konto und trägt sie selbst bei Hostinger ein. Julia bekommt eine Einladung als Mitglied und keine Passwörter.
- **Testumgebung und Live-Umgebung bleiben getrennt.** Das Testprojekt (Supabase „dev“) darf weiter Julias Entwicklung dienen. Das Live-Projekt mit echten Mitgliedern wird direkt im Konto des Studiengangsleiters angelegt.
- **Was sich nicht übertragen lässt, wird im neuen Konto neu angelegt.** Danach werden die neuen Werte eingetragen.

## Was wohin gehört

| Dienst | Wofür | Heute | Übergabe | Wer handelt |
|--------|-------|-------|----------|-------------|
| **GitHub** | Code, automatischer Deploy | Repo `juliastajduhar-byte/meine-app` | Repo übertragen (Settings → Danger Zone → *Transfer ownership*), am besten an eine GitHub-Organisation, in der beide Owner sind. Alternativ an sein Konto, mit Julia als Collaborator. | Julia startet, er nimmt an |
| **Supabase – Live-Projekt** | Echte Konten, Profile, Chats, Fotos | gibt es noch nicht | In **seiner** Supabase-Organisation neu anlegen, Region **eu-central-1 (Frankfurt)**. Julia wird als Mitglied eingeladen. Schema per Migrationen (`supabase db push`) bei `/deploy`. | er legt an, `/deploy` füllt |
| **Supabase – Testprojekt** | Entwicklung | Julias Organisation | Kann bleiben. Falls es ihm gehören soll: *Project Settings → General → Transfer project* in seine Organisation (Julia muss dafür in beiden Organisationen Owner sein, laut Supabase vorher prüfen). | optional |
| **Supabase – AVV** | DSGVO Art. 28 | ☐ | In seiner Organisation: *Organization Settings → Legal Documents* | er |
| **Cloudflare Turnstile** | Bot-Schutz bei Anmeldung und Registrierung | Widget in Julias Konto | Widgets lassen sich nicht zwischen Konten verschieben. In **seinem** Cloudflare-Konto ein neues Widget anlegen (Hostname = Live-Domain, Modus „Managed“). Den neuen Site Key bei Hostinger als `NEXT_PUBLIC_TURNSTILE_SITE_KEY` eintragen, den Secret Key im Live-Supabase unter *Authentication → Attack Protection*. | er |
| **Hostinger** | Hosting der Website (Node.js) | noch nicht angelegt | Konto und Vertrag auf **seinen** Namen. Tarif mit Node.js-App-Hosting wählen (beim Buchen prüfen, ob „Node.js-Apps“ enthalten sind; eine reine statische Seite reicht nicht). Repo verbinden, Umgebungsvariablen eintragen, AVV abschließen. | er, Julia hilft |
| **Brevo** | Mail mit Meldungen an die Moderation; später Bestätigungs- und Passwort-Mails | geplant (PROJ-7 T15) | Konto auf **seinen** Namen, Absender bestätigen, API-Key erzeugen. | er |
| **Domain** | Adresse der Website | offen | Klären: eigene Domain (z. B. über Hostinger) oder Subdomain der DHBW? Muss vor dem Starttag feststehen, denn sie wird an vier Stellen gebraucht: `NEXT_PUBLIC_SITE_URL`, Hostname des Turnstile-Widgets, Site-URL und Redirect-URLs im Live-Supabase (PROJ-2 T24). Das DHBW-Logo wird nicht verwendet (Team, 2026-12-07); ob der Name „DHBW Mannheim“ genannt werden darf, ist noch mit der DHBW zu klären. | er / DHBW |

## Schlüsselkarte: welcher Wert wohin gehört

Es gibt **drei Orte**, an denen Werte landen, und **keiner davon ist eine Datei im Repo**:

1. **Hostinger → Umgebungsvariablen** der Node.js-App (die App liest sie)
2. **Live-Supabase → Dashboard** (Supabase selbst nutzt sie: CAPTCHA, Mailversand, Adressen)
3. **Passwort-Manager des Studiengangsleiters** (Werte, die nur er zum Anmelden braucht)

| Wert | Wo er ihn findet | Wo er hineingehört | Geheim? |
|------|------------------|--------------------|---------|
| Project URL (`https://<ref>.supabase.co`) | Live-Supabase → *Project Settings → Data API* → „Project URL“ (oder Button **Connect** oben im Projekt) | Hostinger: `NEXT_PUBLIC_SUPABASE_URL` | nein |
| anon-Schlüssel (`eyJ…`, „anon public“) | Live-Supabase → *Project Settings → API Keys* → Reiter „Legacy API Keys“ → **anon public** | Hostinger: `NEXT_PUBLIC_SUPABASE_ANON_KEY` | nein (darf in den Browser) |
| service_role-Schlüssel (`eyJ…`) | dieselbe Seite → **service_role** → „Reveal“ | Hostinger: `SUPABASE_SERVICE_ROLE_KEY`, **ohne** `NEXT_PUBLIC_` | **ja**, umgeht alle Zugriffsregeln |
| Datenbank-Passwort | legt er beim Anlegen des Live-Projekts selbst fest | nur Passwort-Manager; am Starttag tippt er es selbst ein, wenn `supabase link` / `db push` danach fragt | **ja** |
| Turnstile Site Key (`0x4…`) | Cloudflare → *Turnstile* → sein Widget → „Site Key“ | Hostinger: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | nein |
| Turnstile Secret Key (`0x4…`, länger) | dieselbe Seite → „Secret Key“ | Live-Supabase → *Authentication → Attack Protection* → „Captcha secret“ | **ja** |
| Brevo API-Schlüssel (`xkeysib-…`) | Brevo → oben rechts Profil → *SMTP & API* → Reiter **API Keys** → „Generate a new API key“ | Hostinger: `BREVO_API_KEY` | **ja** |
| Brevo SMTP-Login (`…@smtp-brevo.com`) | Brevo → *SMTP & API* → Reiter **SMTP** | Live-Supabase → *Authentication → SMTP Settings* → „Username“ | nein |
| Brevo SMTP-Schlüssel (`xsmtpsib-…`) | Brevo → *SMTP & API* → Reiter **SMTP** → „Generate a new SMTP key“ | Live-Supabase → *SMTP Settings* → „Password“ | **ja** |
| Absender-Adresse (z. B. `noreply@<domain>`) | Brevo → *Senders, Domains & Dedicated IPs* → Absender anlegen und per Mail bestätigen | Hostinger: `MAIL_ABSENDER` **und** Live-Supabase → *SMTP Settings* → „Sender email“ | nein |
| Moderations-Adresse | Postfach der Hilfskraft, die Meldungen bekommt | Hostinger: `MODERATION_EMAIL` | nein |
| Live-Adresse (`https://<domain>`) | die gebuchte Domain | Live-Supabase → *URL Configuration*; Turnstile-Widget → Hostnames; Hostinger: `NEXT_PUBLIC_SITE_URL` | nein |

Hinweise:
- Der **API-Schlüssel** und der **SMTP-Schlüssel** von Brevo sind zwei verschiedene Schlüssel. Der API-Schlüssel ist für die App (Meldungen an die Moderation), der SMTP-Schlüssel ist für Supabase (Bestätigungs- und Passwort-Mails).
- Gibt es im Live-Projekt den Reiter „Legacy API Keys“ nicht, gehen auch die neuen Schlüssel: „Publishable key“ (`sb_publishable_…`) statt anon, „Secret key“ (`sb_secret_…`) statt service_role. Am Starttag mit einer Anmeldung prüfen.
- `NEXT_PUBLIC_SITE_URL` steckt seit 2026-12-14 in Metadaten, robots.txt und sitemap.xml (`src/lib/site.ts`); bis sie hier gesetzt ist, läuft alles weiter über die vorläufige Hostinger-Adresse. Die Adresse in den Mail-Links kommt weiterhin aus Supabase (*URL Configuration* → Site URL).
- Werte mit `NEXT_PUBLIC_` werden beim **Build** in die Seite eingebaut. Ändert sich einer, reicht ein Neustart nicht: Hostinger muss neu bauen (Redeploy).
- Kein Wert wird per Mail oder Chat verschickt. Er kopiert jeden Wert selbst aus dem einen Fenster ins andere.

## Einstellungen im Live-Supabase, Schritt für Schritt

Alle Pfade im Dashboard des **Live**-Projekts. Was im Testprojekt eingestellt ist, kann Julia am Starttag zum Vergleich daneben öffnen.

1. **Projekt anlegen:** *New project* → Organisation des Studiengangsleiters → Name z. B. `digital-connect-live` → Datenbank-Passwort erzeugen und in den Passwort-Manager → Region **Central EU (Frankfurt)** → Tarif Free.
2. **AVV:** *Organization Settings → Legal Documents* → DPA anfordern/unterschreiben.
3. **Datenbank-Struktur:** am Starttag per `/deploy` (`supabase link`, dann `supabase db push`). Damit kommen alle Tabellen, Zugriffsregeln, Foto-Speicher und Echtzeit mit; von Hand ist dafür nichts zu klicken.
4. ***Authentication → Sign In / Providers → Email*:** „Confirm email“ an, „Secure email change“ an, „Minimum password length“ 8. „Prevent use of leaked passwords“ bleibt aus (nur im Pro-Tarif).
5. ***Authentication → URL Configuration*:** Site URL `https://<domain>`; unter Redirect URLs `https://<domain>/**` hinzufügen (PROJ-2 T24).
6. ***Authentication → Email Templates*:** die zwei deutschen Vorlagen aus dem Testprojekt übernehmen (Betreff und Text kopieren, sie enthalten keine Geheimnisse) (PROJ-2 T10):
   - „Confirm signup“: Link auf `{{ .SiteURL }}/auth/bestaetigen?token_hash={{ .TokenHash }}&type=email`
   - „Reset Password“: Link auf `{{ .SiteURL }}/auth/passwort-neu?token_hash={{ .TokenHash }}&type=recovery`
   Ohne diesen Schritt verschickt Supabase englische Mails mit einem Link, den die App nicht versteht, und **niemand kann sein Konto bestätigen**.
7. ***Authentication → SMTP Settings*:** „Enable custom SMTP“ an. Host `smtp-relay.brevo.com`, Port `587`, Username = Brevo SMTP-Login, Password = Brevo SMTP-Schlüssel, Sender email = bestätigte Absender-Adresse, Sender name `digital.connect` (PROJ-2 T23).
8. ***Authentication → Rate Limits*:**
   - „Rate limit for sending emails“: **200 je Stunde**. Die Grenze gilt für das ganze Projekt, nicht je Person: Melden sich nach der Start-Mail 100 Leute in einer Stunde an, braucht es 100 Bestätigungsmails. Das kostenlose Brevo erlaubt 300 Mails am Tag (PROJ-2 T6).
   - „Rate limit for sign ups and sign ins“: 150 je 5 Minuten (PROJ-2 T27).
   - „Rate limit for token verifications“: 150 je 5 Minuten (PROJ-2 T29).
   - Alle anderen Werte bleiben, wie sie sind.
9. ***Authentication → Attack Protection*:** „Enable Captcha protection“ an, Anbieter „Cloudflare Turnstile“, Captcha secret = Turnstile Secret Key.

## Cloudflare Turnstile, Schritt für Schritt

1. dash.cloudflare.com → links **Turnstile** (je nach Menü unter „Application security“) → **Add widget**.
2. Widget name `digital.connect`, Hostname: die Live-Domain ohne `https://` (z. B. `alumni.example.de`), Widget Mode **Managed**, Pre-clearance **No** → Create.
3. Site Key → Hostinger, Secret Key → Live-Supabase (siehe Schlüsselkarte).

Steht ein falscher Hostname im Widget, scheitern Anmeldung und Registrierung mit einem Bot-Schutz-Fehler.

## Brevo, Schritt für Schritt

1. Konto auf brevo.com (Free-Tarif), Firmenangaben = der Studiengangsleiter.
2. **Absender:** *Senders, Domains & Dedicated IPs* → *Senders* → Add sender → z. B. `noreply@<domain>`, Name `digital.connect` → Bestätigungsmail anklicken.
3. **Domain authentifizieren (empfohlen):** dort unter *Domains* die Domain hinzufügen. Brevo zeigt DNS-Einträge (DKIM, SPF, DMARC); die trägt er bei Hostinger unter *Domains → DNS / Nameserver* ein. Ohne sie landen Bestätigungsmails oft im Spam.
4. **API-Schlüssel** und **SMTP-Schlüssel** erzeugen (siehe Schlüsselkarte). Brevo zeigt jeden Schlüssel nur einmal; er kopiert ihn direkt an sein Ziel.
5. **AVV:** Brevo → Account → *Security* / *Legal* → DPA.

## Hostinger, Schritt für Schritt

Die Menünamen ändern sich bei Hostinger öfter; im Zweifel gilt, was das Panel selbst unter „Node.js-App“ und „Umgebungsvariablen“ anbietet.

1. Tarif mit **Node.js-Apps** buchen (Business Web Hosting oder Cloud), Domain mitbuchen, falls die DHBW keine Subdomain gibt.
2. hPanel → *Websites* → *Add website* → **Node.js App** → *Import Git repository* → GitHub verbinden → Repo `meine-app`, Branch `main`.
3. Build-Einstellungen: Framework Next.js, Node-Version **22** (oder höher), Build-Befehl `npm run build`, Start-Befehl `npm start`.
4. **Umgebungsvariablen** (im selben Dialog oder danach in den Einstellungen der App) – alle acht aus der Schlüsselkarte: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_SITE_URL`, `BREVO_API_KEY`, `MAIL_ABSENDER`, `MODERATION_EMAIL`.
5. Deploy starten. Nach jeder Änderung an den Variablen neu deployen.
6. SSL (HTTPS) für die Domain einschalten, falls Hostinger es nicht automatisch tut.
7. **AVV:** Hostinger → Konto → Datenschutz/DPA.

## Prüfen am Live-Server

- **Echte Nutzer-IP (PROJ-2 BUG-3):** Die App zählt Anfragen je IP mit dem *letzten* Eintrag von `X-Forwarded-For`, also dem, den Hostingers Proxy anhängt. Nach dem Deploy einmal anmelden und im Server-Log ansehen, welche IP ankommt. Steht dort die eigene IP, passt es. Steht dort eine Proxy-Adresse, zählt die Grenze alle Nutzer gemeinsam, und die Auswahl der IP in `clientIp()` (`src/features/konto/konto.actions.ts`) muss angepasst werden.

## Inhalte vor dem Start

- **Impressum und Datenschutzerklärung:** Name, Anschrift und Kontakt des Studiengangsleiters, Hosting-Anbieter (Hostinger) mit Serverstandort und Aufsichtsbehörde eintragen. Danach den Beispieltext-Schalter `BEISPIELTEXT` in `src/features/rechtliches/rechtliches.content.ts` ausschalten. Die Texte sollte jemand mit Rechtskenntnis prüfen.
- **AVV** mit Supabase, Cloudflare, Hostinger und Brevo, alle durch ihn (`docs/privacy.md` → Auftragsverarbeiter).

## Reihenfolge

1. QA abschließen, alle Features „Approved“, offener High-Bug PROJ-2 BUG-1 behoben.
2. Er legt seine Konten an (GitHub-Organisation bzw. Annahme des Repos, Supabase-Organisation, Cloudflare, Hostinger, Brevo) und lädt Julia jeweils als Mitglied ein.
3. GitHub-Repo übertragen. Danach lokal die neue Adresse eintragen: `git remote set-url origin <neue URL>`. GitHub leitet die alte Adresse zwar weiter, darauf sollte man sich aber nicht verlassen.
4. Live-Supabase in eu-central-1 anlegen, AVV annehmen.
5. Turnstile-Widget und Brevo in seinen Konten einrichten.
6. `/deploy` ausführen: Migrationen ins Live-Projekt, Hostinger verbinden, Variablen setzen, Einstellungen oben, Security-Header, Prüfung gegen die Live-Adresse.
7. Danach Julias Testwerte nirgends mehr in der Live-Umgebung; Julias Cloudflare-Widget kann für die lokale Entwicklung bleiben.
