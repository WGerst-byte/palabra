# Palabra · Spanisch, das bleibt.

**Die offlinefähige Spanisch-Lern-App fürs Handy, Tablet und den Desktop.**
1.940 Grundwörter aus 15 Themen, jeder mit Beispielsatz und deutscher Übersetzung, kluge Wiederholungen, eigene Wortlisten und Fortschritt – ohne Konto, ohne Backend, ohne Tracking.

**Live:** [wgerst-byte.github.io/palabra](https://wgerst-byte.github.io/palabra/) · **Quellcode:** [github.com/WGerst-byte/palabra](https://github.com/WGerst-byte/palabra)

| Desktop | Smartphone |
|:---:|:---:|
| ![Palabra – Heute-Ansicht mit Tagesziel, Wiederholungen und Thema des Tages](assets/screenshots/dashboard.png) | ![Palabra – Lernen auf dem Smartphone](assets/screenshots/mobile-lernen.png) |

[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-B4482F.svg)](#wortschatz--lizenz)
[![PWA](https://img.shields.io/badge/PWA-installierbar-256B4E.svg)](#auf-dem-smartphone-installieren)
[![Keine Abhängigkeiten](https://img.shields.io/badge/Laufzeit-0%20Abhängigkeiten-72500F.svg)](#technik)

> **Hinweis zu den Badges:** Sie sind reine README-Grafiken. Die App selbst lädt zur Laufzeit nichts von außen.

## Auf einen Blick

- **1.940 Lernkarten** aus 2.145 Einträgen deiner bereitgestellten Liste – 205 exakte Doppelungen wurden zusammengeführt, keine Bedeutung entfernt.
- **Alle Karten mit Beispielsatz** auf Spanisch und Deutsch, dazu 36 Merkhilfen, 9 falsche Freunde und 39 Wörter mit Verwechslungshinweis.
- **Echte Lernlogik:** SM-2-inspirierte Spaced Repetition, adaptive Auswahl, wechselnde Richtungen, Multiple Choice und freies Schreiben.
- **Verzeihende Antwortprüfung:** Groß-/Kleinschreibung, Artikel, Akzente, ß/ss und kleine Tippfehler werden sinnvoll behandelt – mit Erklärung statt Strafe.
- **Eigene Wörter:** Import per CSV oder Markdown (Datei-Upload, Drag & Drop oder Textarea), Vorschau, Duplikaterkennung, Aktualisieren eigener Einträge, CSV-Export.
- **Lokal & sicher:** Speicherung im `localStorage`, vollständiges JSON-Backup, Wiederherstellung, Fortschritt zurücksetzen. Kein Konto, keine Cloud, keine Telemetrie.
- **Offline-PWA:** Manifest, Icons, Screenshots, Service Worker und App-Shell-Cache. Nach dem ersten Laden funktioniert die App ohne Netz.
- **Barrierefrei & responsiv:** Tastaturbedienung, sichtbare Fokusringe, Fokusfalle in Dialogen, `aria-live`, `prefers-reduced-motion`, helles/dunkles Theme und mobile Bottom-Navigation.
- **Keine Dark Patterns:** Keine Werbung, keine Kaufanreize, keine Push-Nötigung, keine Bestrafung, kein Vergleich mit anderen.

## Schnellstart

Voraussetzung: **Node.js ≥ 20** (nur für den lokalen Server; die App selbst hat keine Laufzeit-Abhängigkeiten).

```bash
node scripts/serve.mjs --port 4173
# → http://127.0.0.1:4173/
```

Alternativ genügt jeder andere statische Server, z. B. `python3 -m http.server 4173`.

> **Wichtig:** Bitte die Seite über `http://localhost` (oder HTTPS) öffnen, nicht per Doppelklick als `file://`. ES-Module und Service Worker benötigen einen HTTP-Ursprung. Für die PWA-Installation ist `localhost` oder HTTPS erforderlich – GitHub Pages liefert HTTPS automatisch.

Beim ersten Start fragt Palabra nach deinem Rhythmus (5, 10 oder 15 Minuten) und startet direkt in die erste Lerneinheit. Alles lässt sich später in den Einstellungen anpassen.

## Veröffentlichung & Updates

Die App ist unter **[https://wgerst-byte.github.io/palabra/](https://wgerst-byte.github.io/palabra/)** veröffentlicht. Jeder Push auf `main` startet die CI und das GitHub-Pages-Deployment; die Workflows liegen in `.github/workflows/`.

Für eine eigene Kopie in einem neuen Repository: leeres GitHub-Repository anlegen, `origin` auf die eigene Adresse setzen, `main` pushen und unter **Settings → Pages → Source** „GitHub Actions“ wählen. Die ausführliche Schritt-für-Schritt-Anleitung (inkl. Fallback ohne Actions, Updates, Custom Domain, Smartphone-Installation und Rechtecheck) steht in **[docs/VEROEFFENTLICHEN.md](docs/VEROEFFENTLICHEN.md)**.

Enthalten sind außerdem:

- `.github/workflows/pages.yml` – automatisches Deployment auf GitHub Pages
- `.github/workflows/ci.yml` – Daten-Build, Tests und PWA-Konsistenz bei jedem Push/PR
- `.github/ISSUE_TEMPLATE/` – Bug- und Ideenvorlagen
- `LICENSE` (MIT für Code), `CONTRIBUTING.md`, `.gitignore`, `.gitattributes`, `.editorconfig`
- `docs/VEROEFFENTLICHEN.md`, `docs/QA.md`, `docs/import-vorlage.csv`, `docs/import-beispiel.md`

## Auf dem Smartphone installieren

Palabra ist eine installierbare **PWA** – kein App-Store, keine Anmeldung, keine Kosten. Nach dem ersten Laden liegen alle Dateien im Cache.

| Gerät | Installation |
|---|---|
| **Android (Chrome)** | Seite öffnen → Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ |
| **iPhone / iPad (Safari)** | Seite öffnen → Teilen-Symbol → „Zum Home-Bildschirm“ → „Hinzufügen“ |
| **Desktop (Chrome/Edge)** | Installationssymbol in der Adressleiste oder Browsermenü → „Palabra installieren“ |

In der App findest du unter **App installieren** (Sidebar bzw. mobil oben rechts und in den Einstellungen) eine plattformspezifische Anleitung, falls der Browser keinen automatischen Dialog zeigt. Die Seite muss dafür über **HTTPS** geladen sein – GitHub Pages erledigt das.

Nach der Installation:

- eigenes App-Icon, Vollbild-Start und eigenständiges Fenster
- offline weiterlernen (App-Shell, Wortschatz, Schriften, Icons und Screenshots sind gecacht)
- Tagesfortschritt und Einstellungen bleiben lokal gespeichert
- optionale Sprachausgabe über die Systemstimme des Geräts (ob diese offline verfügbar ist, hängt vom Gerät ab)

## So lernst du mit Palabra

### Eine Runde

1. **Heute** zeigt Tagesziel, fällige Wiederholungen, neue Wörter, Serie und ein Thema des Tages.
2. **Lernen** plant eine Einheit aus fälligen Wiederholungen und – im Rahmen deines Tageskontingents – neuen Wörtern. Die Länge folgt deiner gewählten Einheitendauer (Standard: 10 Minuten ≈ 12 Karten).
3. Du beantwortest pro Karte eine Frage: Multiple Choice oder Freitext, je nach Sicherheit und Einstellung.
4. Nach jeder Antwort gibt es sofort Feedback: Lösung, Beispielsatz, ggf. Merkhilfe, falscher Freund oder Verwechslungshinweis.
5. Nicht gewusste Karten – auch aufgedeckte – kommen in derselben Runde noch einmal. Wer nicht raten möchte, wählt „Lösung zeigen“; das zählt als noch nicht gewusst. Falsch ist Teil des Lernens – ohne Strafe, ohne Punktabzug.
6. Am Ende zeigt die Auswertung Karten, „auf Anhieb richtig“, neue Wörter und Zeit. Bei richtiger Antwort kannst du optional „Das war leicht“ wählen.

### Spaced Repetition

Die App nutzt einen bewusst schlanken, **SM-2-inspirierten** Planer mit vier Bewertungen:

| Bewertung | Auslöser | Wirkung |
|---|---|---|
| `again` | Antwort nicht gewusst | fällig heute, Ease −0,20, Meisterschaft sinkt, Karte wird einmal in der Runde wiederholt |
| `hard` | fast richtig (Akzent/Tippfehler) oder mit Tipp gelöst | kurzes Intervall (1 Tag, danach +20 % bzw. +1 Tag), Ease −0,15 |
| `good` | frei richtig | 1 → 3 → ca. 8 → 20 → … Tage (Intervall × Ease) |
| `easy` | freiwillig „Das war leicht“ | 3 → ca. 10 → … Tage, Ease +0,12, schnellere Meisterschaft |

Ease startet bei 2,5 (Grenzen 1,3–3,0), Intervalle sind auf 365 Tage begrenzt. Die Meisterschaft (0–100 %) wächst mit jeder richtigen Begegnung und sinkt bei Fehlern; ab 80 % gilt ein Wort als **gemeistert**, ab 45 % als **gefestigt**. Das ist eine didaktische Heuristik, keine wissenschaftliche Garantie – und keine Note.

### Adaptive Auswahl

- **Fällige zuerst:** Überfällige und heute fällige Karten haben Vorrang. Freie Plätze werden mit neuen Wörtern gefüllt.
- **Tageskontingent:** Neue Wörter werden nur eingeführt, solange `neue Wörter pro Tag − heute schon eingeführte` Platz lässt. Eingeführte Wörter werden über `firstSeenAt` tagesgenau gezählt.
- **Themen mischen:** Fällige und neue Karten werden abwechselnd über Themen verteilt; aufeinanderfolgende Karten mit demselben Thema werden möglichst vermieden. Auch die Auswahl neuer Wörter greift reihum über die vorhandenen Themen, damit schon die erste Lektion eine Mischung ist und nicht nur aus einem Themenblock besteht.
- **Richtung nach Erfahrung:** „Gemischt“ beginnt mit Erkennen (ES→DE) und wählt danach die Richtung mit weniger Übung bzw. schwächerer Trefferquote. So wird aus Erkennen schrittweise Abrufen (DE→ES).
- **Übungsform nach Sicherheit:** Neue Wörter und die erste Begegnung in einer Richtung sind Multiple Choice. Mit wachsender Sicherheit kommt Schreiben hinzu; in den Einstellungen lässt sich beides fest vorgeben.
- **Sanfte Ablenker:** Falsche Optionen sind nie gültige Alternativübersetzungen. Bevorzugt kommen sie aus demselben Thema und – wenn vorhanden – aus den kuratierten Verwechslungspaaren (z. B. `casa`/`caza`, `perro`/`pero`).
- **Fehler erneut sehen:** Eine falsch beantwortete oder aufgedeckte Karte wird nach drei Karten erneut eingereiht – höchstens einmal pro Runde. Auch danach bleibt sie für die nächste Wiederholung vorgemerkt.

### Antwortprüfung

Die Prüfung ist absichtlich freundlich, aber nicht beliebig:

- Groß-/Kleinschreibung, Satzzeichen und einfache Artikel (`el/la`, `der/die/das`) sind egal.
- Akzente, `ñ`, `ü`, `ß` sowie deutsche Umschreibungen (`ue`, `oe`, `ae`, `ss`) werden als **fast richtig** akzeptiert und mit Schreibhinweis gewürdigt.
- Ein Tippfehler (Damerau-Levenshtein 1) wird ab fünf Zeichen verziehen; bei vier Zeichen nur ein vertauschtes Buchstabenpaar, damit `casa` ≠ `caza` bleibt.
- Fehlt bei reflexiven Verben das Pronomen (`levantar` statt `levantarse`), gilt das als fast richtig mit Hinweis.
- Mehrdeutige Wörter akzeptieren alle passenden Übersetzungen derselben spanischen Form (z. B. `tarde` → Nachmittag/spät) und Synonyme (DE→ES: „sein“ → `ser`/`estar`).
- Ein genutzter Tipp führt zu `hard`; die „Leicht“-Option gibt es nur bei frei richtiger Antwort ohne Tipp.

Einstellbar sind Akzent- und Tippfehlertoleranz. Wer strenger üben möchte, schaltet sie einfach aus.

### Didaktische Leitlinien

- **Erkennen vor Abrufen:** Produktion wird erst allmählich verlangt.
- **Interleaving:** Themen wechseln, damit Wörter nicht nur im Themenblock abrufbar sind.
- **Kontext statt Vokabelisolat:** Jede Karte hat einen Beispielsatz; Merkhilfen und Verwechslungshinweise verankern Besonderheiten.
- **Positive Fehlerkultur:** Fehler werden erklärt, nicht bestraft; es gibt keine Serien-Verluste oder Beschämung.
- **Autonomie:** Tagesziel, Tempo, Richtung, Antwortform, Toleranzen, Audio und Theme sind einstellbar. Nichts drängt.
- **Transparenz:** Jede Karte zeigt im Wortschatz ihren Lernstand, die nächste Wiederholung und die Treffer je Richtung.

## Wortschatz

| Kennzahl | Wert |
|---|---:|
| Roheinträge in `span_Grundw_uebers.md` | 2.145 |
| Exakte Doppelungen zusammengeführt | 205 |
| Lernkarten | **1.940** |
| Unterschiedliche spanische Lemmata | 1.893 |
| Themen | 15 |
| Karten mit Beispielsatz | 1.940 |
| Kuratierte Merkhilfen | 36 |
| Falsche Freunde mit Erklärung | 9 |
| Wörter mit Verwechslungshinweis | 39 |

Die Startliste wurde unverändert aus deiner Datei importiert und nicht gekürzt. Nur exakte Doppelungen aus gleichem spanischem Lemma **und** gleicher deutscher Übersetzung teilen sich eine Karte; die betroffenen Themen bleiben als `topics` erhalten. Mehrdeutige Wörter wie `tarde` (Nachmittag/spät) oder `segundo` (zweiter/Sekunde) bleiben getrennt.

**Beispielsätze:** Die Quelle enthielt keine. Für jede Karte wurde ein kurzer natürlicher Satz (A1–B1) mit deutscher Übersetzung ergänzt, anschließend in zwei Hälften unabhängig geprüft und nach Befunden korrigiert. Alle Details, Prüfberichte und das Datenmodell stehen in **[data/README.md](data/README.md)**.

Die Felder `level`, `wordClass`, `gender`, `plural` und `verbForms` sind im Schema vorgesehen, bleiben aber `null`, weil die Quelle diese Angaben nicht enthält. So werden keine falschen Präzisionsdaten erfunden.

## Eigene Wörter importieren

**Import & Daten** bietet Datei-Upload, Drag & Drop und eine Textarea. Nach „Vorschau anzeigen“ siehst du erkannte Wörter, neue/bereits vorhandene Einträge, Fehler mit Zeilennummern und wählst:

- **Vorhandene überspringen** (Standard): neue Wörter werden hinzugefügt, bestehende bleiben unverändert.
- **Eigene Wörter aktualisieren**: Thema und Beispielsätze vorhandener eigener Einträge werden aufgefrischt. Eingebaute Wörter werden nie überschrieben.

### Markdown

Themen als Überschrift `## Thema`, darunter Paare mit Gedankenstrich, Pipe oder Tabulator. Mehrere Paare pro Zeile trennst du mit Semikolon. Eine erste `#`-Überschrift wird als Dokumenttitel ignoriert.

```markdown
## Reisen
- billete – Fahrkarte; equipaje – Gepäck
- retraso | Verspätung
```

Beispielsätze sind im Markdown-Import nicht vorgesehen – dafür CSV verwenden. Fertige Datei: [docs/import-beispiel.md](docs/import-beispiel.md).

### CSV

Kopfzeile empfohlen; Trennzeichen Semikolon, Komma oder Tabulator. Beispiele sind optional. Anführungszeichen schützen Semikolons, Kommas und Zeilenumbrüche. Akzeptierte Spaltennamen sind `es`, `de`, `topic`, `exampleEs`, `exampleDe` (auch deutsche Varianten wie `spanisch`, `deutsch`, `thema`, `beispiel_es`, `beispiel_de`).

```csv
es;de;topic;exampleEs;exampleDe
sobremesa;das Beisammensein nach dem Essen;Alltag;La sobremesa se alargó hasta la noche.;Das Beisammensein zog sich bis in die Nacht.;
chisme;der Tratsch;Alltag;No me gustan los chismes del barrio.;Ich mag den Tratsch aus dem Viertel nicht.;
```

Ohne Kopfzeile gilt die Reihenfolge `es, de, topic, exampleEs, exampleDe`. Fertige Datei: [docs/import-vorlage.csv](docs/import-vorlage.csv).

**Grenzen & Verhalten:** maximal 2 MB, maximal 160 Zeichen für `es`, 200 für `de`, 80 für `topic`, je 500 für die Beispiele. Dateiendungen `.csv`, `.md`, `.markdown`, `.txt`. Eigene Wörter erhalten stabile IDs (`c-…`) und werden mit dem Startwortschatz zusammen gelernt. Duplikate werden über normalisiertes `es` + `de` erkannt. Im Markdown-Import haben eigene Wörter zunächst keinen Beispielsatz; die App sagt das freundlich und du kannst ihn per CSV-Update nachliefern.

## Daten, Backup & Offline

- **Speicherort:** `localStorage` unter `palabra.state.v1`; die laufende Einheit zusätzlich unter `palabra.session.v1`, damit ein Reload mitten im Feedback nichts verliert.
- **Backup:** In „Import & Daten“ erstellst du ein JSON-Backup mit Lernständen, Tagesaktivität, Einstellungen, Favoriten und eigenen Wörtern. Die Wiederherstellung fragt nach, zeigt eine Zusammenfassung und ersetzt den aktuellen Stand.
- **Eigene Wörter als CSV:** separat sicherbar und wieder importierbar.
- **Zurücksetzen:** „Fortschritt zurücksetzen“ behält Einstellungen und eigene Wörter; „Alle Daten löschen“ führt zurück zur Begrüßung. Beides ist bestätigungspflichtig.
- **Löschung von Websitedaten:** Wenn du die Websitedaten im Browser löschst, ist auch der Lernstand weg. Ein JSON-Backup schafft Sicherheit.
- **Kein Konto, kein Server:** Es gibt keine Anmeldung, keine Synchronisation und keine Übertragung an Dritte. Backup-Dateien verlassen dein Gerät nur, wenn du sie selbst weitergibst.
- **Offline:** Der Service Worker cacht 36 App-Shell-Einträge (HTML, CSS, JS, Fonts, Wortschatz, Icons, Manifest-Screenshots). Navigationen sind network-first mit Cache-Fallback; statische Dateien cache-first. Ein Update-Hinweis ermöglicht die kontrollierte Aktivierung einer neuen Version.
- **Audio:** Die optionale Sprachausgabe nutzt ausschließlich die Browser-Sprachsynthese (`speechSynthesis`). Es wird kein Audio heruntergeladen und kein Dienst aufgerufen. Ob eine spanische Stimme offline verfügbar ist, hängt vom Browser/Gerät ab. Ohne Audio funktioniert alles andere vollständig.

## Tastenkürzel

| Taste | Wirkung |
|---|---|
| `1` – `4` | Antwort in Multiple Choice wählen |
| `Enter` | Antwort prüfen bzw. in der Auflösung weitergehen |
| `H` / `Alt`+`H` | Tipp einblenden (wenn verfügbar); `Alt`+`H` funktioniert auch im Schreibfeld |
| `L` / `Alt`+`L` | Spanisch anhören; `Alt`+`L` funktioniert auch im Schreibfeld |
| `E` | Nach frei richtiger Antwort als „leicht“ bewerten |
| `Esc` | Offenen Dialog schließen |
| `?` | Übersicht der Tastenkürzel öffnen |
| `Tab` / `Shift`+`Tab` | Zwischen Bedienelementen wechseln; in Dialogen bleibt der Fokus gefangen |
| `Leertaste` / `Enter` | Schaltflächen und Links auslösen |

`H` und `L` greifen nicht, während du in ein Textfeld tippst – so bleiben Buchstaben deiner Eingabe vorbehalten. Die vollständige Übersicht ist auch in der App über „Tastenkürzel“ (Sidebar bzw. `?`) erreichbar.

## Barrierefreiheit & Design

- **WCAG-AA-Farbkontraste** in hellem und dunklem Theme; semantische Farbtokens.
- **Tastaturbedienung** für alle Funktionen; `:focus-visible`-Ringe; Skip-Link; logische Fokusführung; Fokusfalle und `Esc` in Dialogen; Fokus kehrt nach dem Schließen zurück.
- **Screenreader-Unterstützung:** Landmarks, Labels, `aria-current`, `aria-pressed`, `aria-live`-Statusmeldungen, Fortschrittsbalken mit Werten, Diagramme mit zusammenfassendem `aria-label` und Tabellen-Fallback.
- **Bewegung:** `prefers-reduced-motion` reduziert Übergänge und Scroll-Animationen; keine essenziellen Animationen.
- **Responsiv:** Desktop-Sidebar, mobile Bottom-Navigation, Touch-Ziele, Bottom-Sheet-Dialoge, kein horizontaler Überlauf ab 320 px (geprüft bei 320, 360, 390, 768 und 1366 px).
- **Visuelles Konzept:** warmes Papier, Terrakotta, Waldgrün und Sonnengold; lokale Schriften **Fraunces** (Display) und **DM Sans** (Text), beide SIL OFL 1.1.
- **Automatisierte Prüfung:** axe-core 4.14.1 (WCAG 2.0/2.1/2.2 A + AA) meldete in den 15 nach den UX-Änderungen erneut geprüften Ansichten (hell, dunkel, mobil) **0 Verstöße**; zuvor waren bereits 17 Ansichten geprüft. Details in [docs/QA.md](docs/QA.md). Die Prüfung mit echten Screenreadern und auf echten Geräten steht noch aus.

## Technik

**Entscheidung:** statische Single-Page-App mit Vanilla HTML/CSS/JavaScript (ES-Module), kein Build-Schritt, keine Framework-Abhängigkeit, keine externen CDNs.

Das ist für dieses Projekt die robusteste Variante: Die App bleibt reines statisches Hosting (GitHub Pages), hat zur Laufzeit null Abhängigkeiten und keinen Compiler, der veralten kann. Der Preis sind etwas mehr manuelle DOM-/State-Organisation – dafür ist alles direkt lesbar, offline cachtbar und langlebig. Der Quellwortschatz wird zur Build-Zeit aus den nachvollziehbaren Quellen in `data/` erzeugt; die ausgelieferte App braucht diesen Build nicht.

### Projektstruktur

```text
Palabra/
├── index.html                  App-Shell, Metadaten, Skip-Link
├── manifest.webmanifest        PWA-Manifest (Icons, Screenshots, Shortcuts)
├── sw.js                       Service Worker (App-Shell-Cache, Offline)
├── css/styles.css              Designsystem, Komponenten, Responsive, Dark Mode
├── assets/
│   ├── fonts/                  Fraunces & DM Sans (WOFF2) + OFL-Lizenzen
│   ├── icons/                  SVG-Favicon + PNG-Icons (192, 512, maskable, Apple)
│   └── screenshots/            App-Screenshots (u. a. für Manifest & README)
├── js/
│   ├── app.js                  Bootstrap, Router, Modale, Toasts, PWA, Session-Steuerung
│   ├── store.js                localStorage-Wrapper
│   ├── session.js              Einheitenablauf, Feedback, Wiederholung
│   ├── data.js                 Zugriff auf Startwortschatz + eigene Wörter
│   ├── icons.js                Inline-SVG-Icons
│   ├── ui.js                   Escaping, Badges, Ringe, Beispielblöcke
│   ├── core/                   Reine, testbare Logik (dates, srs, matching,
│   │                           selection, importer, state)
│   └── views/                  Willkommen, Heute, Lernen, Wortschatz,
│                               Fortschritt, Import & Daten, Einstellungen
├── data/
│   ├── vocab.json / vocab.js   Eingebetteter Startwortschatz (kanonisch + Modul)
│   ├── README.md               Datenmodell, Herkunft, Schema
│   └── source/                 Quellliste, Lemmata, Slices, Beispiele, Reviews, Anreicherung
├── scripts/
│   ├── build_vocab.py          reproduzierbarer Daten-Build (nur Python-Stdlib)
│   ├── check-data.mjs          Daten-, Manifest- und SW-Precache-Prüfung
│   ├── serve.mjs               kleiner Zero-Dependency-Dev-Server
│   └── create_icons.py         Icon-Generator (Entwicklungswerkzeug, Pillow)
├── tests/                      57 Unit-Tests (node:test)
├── docs/                       Deployment, QA, Importbeispiele
└── .github/                    CI, GitHub Pages, Issue-Templates
```

### Lokale Entwicklung

```bash
node scripts/serve.mjs --port 4173   # lokaler Server
npm test                              # 57 Unit-Tests
npm run check:data                    # Datenkonsistenz + PWA-Precache
python3 scripts/build_vocab.py        # Wortschatz aus den Quellen neu bauen
```

`npm test` nutzt ausschließlich Node-Standardbibliothek (`node:test`), keine Installationsschritte. Getestet wurde mit Node 24; deklariert ist Node ≥ 20. Die Python-Skripte benötigen nur die Standardbibliothek (Icon-Generator zusätzlich Pillow).

### Daten ändern

1. Quelle unter `data/source/` bearbeiten (für neue Wörter zuerst Slices/IDs fortführen).
2. Beispielsatz in `data/source/examples/` ergänzen – jede ID braucht `exampleEs` und `exampleDe`.
3. `python3 scripts/build_vocab.py` ausführen; der Build validiert Vollständigkeit, Duplikate, Themen und Anreicherungsschlüssel.
4. `npm test && npm run check:data`.
5. Wurden gecachte Dateien geändert, in `sw.js` `VERSION` erhöhen.

Der CI-Workflow baut den Wortschatz neu und schlägt fehl, wenn `data/vocab.json`/`vocab.js` nicht zum Quellstand passen.

### Grenzen & bewusste Entscheidungen

- Kein Konto, keine Cloud-Synchronisation – dafür vollständige Datenhoheit. Für Gerätewechsel dient das JSON-Backup.
- Kein echtes Audio-Paket: Sprachausgabe hängt von der Systemstimme ab.
- Keine CEFR-Einstufung, keine Genus-/Pluraldaten, weil die Quelle sie nicht hergibt.
- Custom-Wörter aus Markdown haben keine Beispielsätze, bis sie per CSV-Update ergänzt werden.
- PWA-Installation auf dem iPhone erfordert Safari und „Zum Home-Bildschirm“; das ist eine Plattformbeschränkung.
- Der Service Worker benötigt HTTPS oder `localhost`. Ohne ihn (z. B. bei `file://`) funktioniert die App nicht zuverlässig; siehe Schnellstart.
- Getestet wurde in Microsoft Edge (Chromium) auf Windows sowie in mobiler Emulation; ein Test auf realen iOS-/Android-Geräten und mit echten Screenreadern steht noch aus (siehe [docs/QA.md](docs/QA.md)).

## Wortschatz & Lizenz

- **Code & Dokumentation:** MIT-Lizenz, siehe [LICENSE](LICENSE).
- **Schriften:** Fraunces und DM Sans unter SIL Open Font License 1.1; Lizenztexte unter `assets/fonts/OFL-fraunces.txt` und `assets/fonts/OFL-dmsans.txt`.
- **Wortschatz:** Die Liste `span_Grundw_uebers.md` wurde vom Projekteigentümer bereitgestellt; eine Herkunfts-URL oder Lizenzangabe lag nicht bei. Die MIT-Lizenz des Projekts erstreckt sich nicht automatisch auf diese Liste. **Vor einer öffentlichen Veröffentlichung** bitte prüfen, ob die Liste weitergegeben werden darf, die Quelle in [data/README.md](data/README.md) ergänzen oder sie durch eine selbst erstellte bzw. klar lizenzierte Liste ersetzen. Die App liest den Wortschatz aus `data/vocab.js`; ein Austausch ist ohne Codeänderung möglich, wenn `scripts/build_vocab.py` bzw. die Quelle angepasst werden.
- **Beispielsätze, Merkhilfen, Notizen:** Für dieses Projekt neu erstellt (Stand 21.12.2026) und im Rahmen der Datenprüfung korrigiert. Hinweise auf Fehler sind willkommen.

## Kurz auf Englisch

**Palabra** is an offline-first Spanish vocabulary PWA for German speakers: 1,940 cards from 15 topics, each with an example sentence and German translation, adaptive spaced repetition, typed and multiple-choice exercises, forgiving answer checking, CSV/Markdown import, JSON backup, light/dark themes and accessible keyboard support. No backend, no account, no tracking. Run `node scripts/serve.mjs`, or deploy the static folder to GitHub Pages. Code is MIT-licensed; the provided word list has no separate license information yet.

---

**Viel Freude beim Lernen – und ¡mucho ánimo!**
