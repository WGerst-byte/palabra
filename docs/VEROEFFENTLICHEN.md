# Palabra auf GitHub veröffentlichen

> **Status:** Dieses Projekt ist bereits veröffentlicht:
> **https://wgerst-byte.github.io/palabra/** (GitHub Pages, CI und Pages-Workflow
> sind erfolgreich durchgelaufen). Die Anleitung unten beschreibt, wie du
> Änderungen veröffentlichst oder eine eigene Kopie in einem neuen Repository
> aufsetzt.

Das Repository ist lokal bereits als Git-Repository mit einem ersten Commit
vorbereitet. Du musst nur noch ein leeres GitHub-Repository anlegen, es
verbinden und pushen. Danach übernimmt der enthaltene Workflow den Rest.

## 1. GitHub-Repository anlegen

1. Auf [github.com/new](https://github.com/new) ein neues Repository anlegen,
   z. B. `palabra`.
2. **Kein** README, **keine** `.gitignore` und **keine** Lizenz auf GitHub
   hinzufügen – diese Dateien sind schon im lokalen Repository.
3. Als Sichtbarkeit „Public“ wählen (für GitHub Pages im Free-Tarif nötig).

## 2. Lokales Repository verbinden und pushen

Im Projektordner ausführen (Git muss installiert sein; alternativ GitHub
Desktop öffnen und „Add existing repository“ wählen):

```powershell
cd C:\Users\Walter\Downloads\SpanischApp
git status
git remote add origin https://github.com/DEIN-NAME/palabra.git
git push -u origin main
```

`DEIN-NAME` durch deinen GitHub-Benutzernamen ersetzen. Falls `origin` schon
existiert:

```powershell
git remote set-url origin https://github.com/DEIN-NAME/palabra.git
git push -u origin main
```

Beim ersten Push fragt Git nach Zugangsdaten. Nutze am besten GitHub Desktop
oder einen Personal Access Token / `gh auth login`; dein Passwort wird nicht
mehr akzeptiert.

## 3. GitHub Pages aktivieren

1. Im Repository **Settings → Pages** öffnen.
2. Unter **Build and deployment → Source** die Option **GitHub Actions**
   auswählen (nicht „Deploy from a branch“).
3. Der Workflow `.github/workflows/pages.yml` startet automatisch nach dem
   Push auf `main`. Unter **Actions** den Lauf „GitHub Pages“ beobachten.
4. Nach etwa einer Minute erscheint die Adresse:
   `https://DEIN-NAME.github.io/palabra/`

Alle Pfade sind relativ (`./`), deshalb funktioniert das Projekt auch in
einem Unterordner wie `/palabra/` ohne Anpassung. Die Datei `.nojekyll` ist
enthalten.

**Falls Actions nicht verfügbar sind:** Unter Settings → Pages →
„Deploy from a branch“ wählen, Branch `main`, Ordner `/ (root)`. Der
Workflow kann dann unverändert im Repository bleiben.

## 4. Auf dem Smartphone installieren

Die Seite muss über **HTTPS** erreichbar sein – bei GitHub Pages ist das
automatisch der Fall. Öffne die Pages-Adresse:

- **Android (Chrome):** Menü (⋮) → „App installieren“ oder „Zum
  Startbildschirm hinzufügen“.
- **iPhone/iPad (Safari):** Teilen-Symbol → „Zum Home-Bildschirm“ →
  „Hinzufügen“.
- **Desktop (Chrome/Edge):** Installationssymbol in der Adressleiste oder
  Browsermenü → „Palabra installieren“.

In Palabra selbst führen die Buttons **App installieren** (Sidebar, mobil
oben rechts bzw. in den Einstellungen) zur Anleitung, falls der Browser
keinen automatischen Installationsdialog anbietet.

Nach dem ersten vollständigen Laden werden App-Shell, Wortschatz, Schriften,
Bilder und Icons vom Service Worker gespeichert. Danach funktioniert Palabra
auch ohne Internet. Der erste Besuch und die Installation benötigen noch
eine Verbindung.

## 5. Nach dem ersten Deploy prüfen

1. `https://DEIN-NAME.github.io/palabra/` öffnen und die Begrüßung abschließen.
2. Eine Karte beantworten, Seite neu laden: Der Fortschritt bleibt erhalten.
3. In den DevTools unter **Application → Service Workers** prüfen, ob der
   Worker aktiv ist; unter **Cache Storage** liegt `static-palabra-v1.0.1`.
4. Flugmodus/Offline-Modus aktivieren und die Seite neu laden: Sie muss
   weiter funktionieren.
5. Auf dem Smartphone installieren und die App einmal im Standalone-Modus
   öffnen.
6. In den Einstellungen ein JSON-Backup herunterladen und die Datei
   aufbewahren.

## 6. Repository auf GitHub hübsch machen

- **About:** Beschreibung z. B. „Offlinefähige Spanisch-Lern-PWA mit 1.940
  Grundwörtern, SRS, Import und Fortschritt – ohne Konto und Tracking.“
- **Topics:** `spanish`, `language-learning`, `pwa`, `offline-first`,
  `spaced-repetition`, `vanilla-javascript`, `education`.
- **Website:** deine Pages-Adresse.
- **Social Preview:** `assets/screenshots/desktop-heute.png` hochladen.
- **Releases:** Nach dem ersten Deploy ein Release `v1.0.0` anlegen.

## 7. Später aktualisieren

1. Änderungen committen und auf `main` pushen.
2. Wurden Dateien geändert, die im `APP_SHELL` von `sw.js` stehen, dort
   `VERSION` erhöhen (z. B. von `palabra-v1.0.1` auf `palabra-v1.0.2`).
   Sonst zeigen installierte Geräte u. U. noch die alte App-Shell.
3. Der Pages-Workflow deployt automatisch. Die App zeigt bei geöffneter
   Seite „Eine neue Version von Palabra ist verfügbar“ mit
   „Jetzt aktualisieren“.
4. Vor größeren Änderungen ein JSON-Backup aus der App herunterladen.

## 8. Rechte an der Wortliste

Die MIT-Lizenz deckt Code und Dokumentation. Die Wortliste wurde vom
Projekteigentümer bereitgestellt; eine Lizenz/Quelle lag nicht bei. Vor
öffentlicher Veröffentlichung bitte klären, ob die Liste weitergegeben werden
darf, die Quelle in `data/README.md` ergänzen oder sie durch eine selbst
erstellte/gemeinfreie Liste ersetzen. Die App bezieht ihren Wortschatz aus
`data/vocab.js`; für eine andere Liste genügt es, die Quelle bzw.
`data/vocab.json` zu ersetzen und `scripts/build_vocab.py` anzupassen.
