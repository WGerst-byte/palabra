# Qualitätssicherung & Selbstcheck

Stand: 28. Dezember 2026 · Version 1.0.0

Dieses Dokument hält fest, was automatisiert und im Browser geprüft wurde –
und was bewusst nicht Teil der Prüfung war.

## Automatisierte Tests

| Prüfung | Werkzeug | Ergebnis |
|---|---|---|
| Unit-Tests für SRS, Datumslogik, Antwortprüfung, Auswahl, Import, Zustand/Backup, Session/Aufdecken | Node.js `node --test` (57 Tests) | **57/57 bestanden** |
| Datenkonsistenz (1.940 Karten, 15 Themen, 1.940 Beispielsätze, keine Duplikate, IDs, Themen) | `scripts/check-data.mjs` | bestanden |
| PWA-Precache: alle JS/CSS/Fonts/Screenshots im Service Worker vorhanden | `scripts/check-data.mjs` | bestanden (36 Einträge) |
| Reproduzierbarer Daten-Build | `python scripts/build_vocab.py` | identische Ausgabe, 0 Warnungen |
| Barrierefreiheit (WCAG 2.0/2.1/2.2 A + AA) | axe-core 4.14.1 in Microsoft Edge 159 | **0 Verstöße** in 15 nach den UX-Änderungen erneut geprüften Ansichten (zuvor: 0 in 17) |

Getestete Ansichten für axe (Ausgangsstand): 11 helle/mobile Ansichten (Willkommen, Heute,
Wortschatz, Wortdetail-Modal, Fortschritt, Daten, Einstellungen, Lernen mit
Frage + Feedback, mobile Heute- und Lernansicht) sowie 6 Ansichten im dunklen
Theme (Heute, Wortschatz, Fortschritt, Daten, Einstellungen, Lernen) –
zusammen 17.

Nach der UX-Überarbeitung am 28.12.2026 wurden 15 Ansichten erneut geprüft –
ebenfalls mit **0 Verstößen**: Willkommen mobil und Desktop, Auswahlfrage,
Feedback nach „Lösung zeigen“, Wiederholung „Zweiter Anlauf“, Wortschatz mit
umgebrochenen Filtern (hell/dunkel), Favoriten-Leerzustand, Einstellungen mit
Speicherleiste (hell/dunkel), Heute dunkel sowie Schreibfrage und
Schreib-Feedback (aufgedeckt, falsch, richtig) auf dem Desktop. axe markierte
bei 17 Kontrastgruppen (u. a. Text auf Farbverläufen) eine manuelle Prüfung;
diese wurden nicht als Verstoß gewertet.

## Browser- und Ablaufprüfung

Umgebung: Windows, Microsoft Edge 159 (Chromium, Headless), Playwright-Core
als temporäres Testwerkzeug außerhalb des Projekts, lokaler Server
`http://127.0.0.1:4173`. Zusätzlich wurde die mobile Ansicht bei 390 × 844
Pixel mit Touch-/Mobile-Emulation geprüft.

Für die UX-Überarbeitung wurde am 28.12.2026 erneut bei 320 × 568, 360 × 740,
390 × 844, 768 × 1024 und 1366 × 900 geprüft; **109 von 109** Browser-Prüfungen
bestanden (99 im Hauptdurchlauf und 10 Zusatzprüfungen bei 320 und 1024 px).

Geprüfte Abläufe:

- **Erster Start:** Begrüßung, Preset-Auswahl, „Lieber selbst einstellen“,
  direkter Lernstart; Einstellungen werden gespeichert.
- **Lernen:** Multiple Choice, Freitext (ES→DE und DE→ES), richtige, fast
  richtige und falsche Antworten; Feedback mit Beispiel, Merkhilfe und
  falschem Freund; Fehlerkarte wird erneut eingereiht; „Leicht“-Bewertung;
  Abschlussauswertung; neue Runde; „Beenden“ mit Bestätigung (Abbrechen und
  Bestätigen); bereits gegebene Antworten bleiben erhalten, die laufende
  Session wird gelöscht.
- **Persistenz:** Reload mitten im Feedback setzt die Einheit korrekt fort;
  Lernstand bleibt nach Reload erhalten; Session wird nach Abschluss entfernt.
- **Tastatur:** 1–4, Enter, E, L, Alt+H, Alt+L, ?, Escape; Fokusfalle im
  Dialog; Fokus kehrt nach Schließen zurück.
- **Eingabe:** Sonderzeichen-Tasten (á é í ó ú ñ ü), Einfügen an der
  Cursorposition, Tipp mit Länge/Anfangsbuchstabe, leere Eingabe mit
  verständlicher Inline-Meldung; Akzent- und Tippfehlertoleranz.
- **Wortschatz:** Suche (spanisch/deutsch/Thema), Themenfilter, Statusfilter,
  Sortierung, Favoriten, „Mehr anzeigen“, Detail-Modal, Direktlink zu einem
  Wort, Verwechslungshinweise, TTS-Schaltflächen (soweit Browserstimme
  vorhanden).
- **Fortschritt:** KPIs, 7-Tage-Aktivität, Wiederholungsvorschau,
  Meisterschaftsverteilung, Themenliste, „Wörter, die noch wachsen dürfen“;
  Tabellen-Fallback für die Diagramme.
- **Daten:** Markdown-Import per Einfügen und per Datei-Upload (Dateiauswahl
  über die Dropzone), CSV-Import mit Kopfzeile/Anführungszeichen/Beispielen,
  Vorschau mit Fehlern und Duplikaten, Überspringen/Aktualisieren,
  CSV-Vorlage, Beispiel-Downloads, eigene Wörter als CSV, JSON-Backup,
  Wiederherstellung mit Bestätigung, ungültiges Backup mit klarer Meldung,
  „Fortschritt zurücksetzen“, „Alle Daten löschen“ → Begrüßung.
- **Einstellungen:** Tagesziel, Einheitenlänge, neue Wörter, Richtung,
  Antwortform, Toleranzen, Hinweise, Audio, Theme; Speichern, Reload,
  Zurücksetzen auf Standard (Fortschritt bleibt, 30 Test-Reviews erhalten);
  Dark Theme; Kontraste.
- **Installation:** Installationshinweis mit plattformspezifischen Schritten,
  Fokusfalle, Schließen per Escape; `beforeinstallprompt`/`appinstalled`
  werden behandelt, soweit der Browser sie anbietet.
- **PWA/Offline:** Service Worker aktiv, 36 App-Shell-Einträge gecacht;
  Neuladen im Offline-Modus; Offline-Lerneinheit inkl. Speichern; Bibliothek
  offline; zweiter Tab startet offline aus dem Cache. Update-Flow mit
  temporär erhöhter SW-Version getestet: Update-Hinweis erscheint,
  „Jetzt aktualisieren“ aktiviert den neuen Worker, alter Cache wird
  entfernt, Seite lädt neu. Am 28.12.2026 mit Cache `static-palabra-v1.0.1`
  erneut bestätigt: 36 Einträge, geänderte Dateien im Cache, Offline-Neuladen
  sowie Lerneinheit inkl. „Lösung zeigen“ ohne Laufzeit- oder Konsolenfehler.
- **Veröffentlichung:** Nach dem Push auf `main` liefen CI und der
  GitHub-Pages-Workflow erfolgreich durch. Die Live-App unter
  `https://wgerst-byte.github.io/palabra/` wurde in Edge gegen den echten
  HTTPS-Ursprung geprüft: HTTP 200, Begrüßung, lokale Schriften, Manifest,
  Icons, Lerneinheit, aktiver Service Worker mit 36 gecachten Einträgen und
  Fortsetzen der Einheit nach Offline-Neuladen – ohne Konsolen- oder
  HTTP-Fehler. Am 28.12.2026 wurde der UX-Commit `6730101` veröffentlicht;
  CI, GitHub Pages und der Pages-Build waren erfolgreich. Die Live-Prüfung
  bestand 18/18 Punkte: Cache `static-palabra-v1.0.1`, mobiler Start-CTA,
  Themenstreuung (10 Themen beim Standardpreset), „Lösung zeigen“,
  sichtbare Wortschatzfilter, Speicherleiste inkl. Speichern und
  Offline-Neuladen – ohne Laufzeit- oder HTTP-Fehler.
- **Responsive:** 390 × 844 ohne horizontale Überläufe in Heute, Lernen
  (Start/Frage/Feedback/Abschluss), Wortschatz inkl. Modal, Fortschritt,
  Daten und Einstellungen; Desktop bei 1280 × 800 und 1440 × 900 geprüft.
- **UX-Überarbeitung (28.12.2026):** mobiler Start-CTA ohne Scrollen
  (320–768 px), Preset-Wechsel aktualisiert beide Start-Buttons, erste Lektion
  mit 15 neuen Wörtern über alle 15 Themen gestreut; „Lösung zeigen“ in
  Auswahl und Schreiben, Zählung als nicht gewusst, erneuter Anlauf und
  konsistentes Feedback
  (inkl. „Weiter“ vollständig über der Bottom-Nav); alle acht
  Wortschatz-Filter ohne verstecktes Horizontalscrollen, kontextuelle
  Leerzustände; Speicherleiste zeigt ungespeicherte Einstellungen, speichert
  zuverlässig (auch bei sichtbarem Toast) und bleibt nach Reload erhalten;
  Installations-Button sichtbar, Navigationslabels vollständig; keine
  Laufzeit- oder HTTP-Fehler in den geprüften Abläufen.

## Manuelle/redaktionelle Prüfung der Daten

- 2.145 Roheinträge → 1.940 Karten; 205 exakte Doppelungen zusammengeführt;
  1.893 unterschiedliche spanische Lemmata; 15 Themen.
- Alle 1.940 Karten haben einen Beispielsatz auf Spanisch und Deutsch.
- Unabhängige Prüfung aller Beispielsätze in zwei Hälften. Die 7 gemeldeten
  Befunde (drei Duplikatpaare, zwei ungenaue Übersetzungen, ein
  Inhaltswiderspruch, eine ungenaue Wiedergabe) wurden vor dem Build
  korrigiert; zusätzlich wurden 9 weitere Stellen geschärft. Danach gab es
  keine doppelten spanischen Beispielsätze mehr.
- 36 Merkhilfen, 9 falsche Freunde, 39 Wörter mit Verwechslungshinweis;
  alle Referenzen werden beim Build validiert.
- 16 geänderte Beispielsätze nach Review (u. a. `aperitivo`, Februar-Beispiel,
  `cualquiera`, mehrere Doppelungen).

## Nicht in dieser Umgebung geprüft

- Echte Installation auf einem physischen Android- oder iOS-Gerät. Die
  PWA-Mechanik, Manifest, Icons, Service Worker und mobile Darstellung
  wurden im Browser bzw. in mobiler Emulation geprüft; die Installation
  selbst erfolgt nach dem Deploy auf GitHub Pages über das Gerät.
- Echte Screenreader (NVDA, VoiceOver, TalkBack). Semantik, Fokusführung,
  Kontraste und Labels wurden automatisiert mit axe und per Tastatur geprüft.
- Sprachausgabe mit einer bestimmten Systemstimme. Sie hängt vom Gerät ab;
  die App funktioniert vollständig ohne Audio.
- Safari/Firefox auf realen Geräten. Die App nutzt weitgehend breit
  unterstützte Standards; Safari und Firefox wurden nicht separat
  durchgetestet.
- Eine abschließende juristische Prüfung der Wortlisten-Rechte (siehe
  `data/README.md`).

## Akzeptanzkriterien – Kurzfassung

| Kriterium | Status |
|---|---|
| Offline nutzbare Web-App ohne Backend, Login, API-Keys | erfüllt |
| Startwortschatz ≥ 300 Wörter, thematisch, deutsch übersetzt | erfüllt – 1.940 Karten, 15 Themen |
| Beigefügten Wortschatz importiert, fehlende Beispielsätze ergänzt | erfüllt – 2.145 Einträge importiert, 1.940 Karten mit Beispielsatz |
| Import per Markdown/CSV (Upload + Textarea) | erfüllt |
| SRS, adaptive Auswahl, Antwortprüfung | erfüllt und getestet |
| Lokale Persistenz, Export/Import als JSON | erfüllt (localStorage, Backup) |
| Responsive, freundlich, WCAG AA, Tastatur, Fokus, reduzierte Bewegung | erfüllt – axe 0 Verstöße, Tastaturflüsse geprüft |
| Keine Dark Patterns, keine Werbung, keine Bestrafung | erfüllt |
| Tests für SRS, Antwortprüfung, Auswahl, Session/Aufdecken | erfüllt – 57 Tests gesamt |
| README mit Start, Importformat, Tastenkürzeln, Didaktik | erfüllt |
| GitHub-Vorbereitung | erfüllt – Repo, CI, Pages-Workflow, Lizenz, Templates, Anleitung |
| Smartphone-tauglich & einfach installierbar | erfüllt als installierbare PWA; mobile Ansicht geprüft |
