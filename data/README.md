# Daten & Herkunft

## Kurzüberblick

| Kennzahl | Wert |
|---|---:|
| Quelldatei | `source/span_Grundw_uebers.md` (unverändert übernommen) |
| Roheinträge in der Quelle | 2.145 |
| Zusammengeführte exakte Doppelungen | 205 |
| Lernkarten im Startwortschatz | **1.940** |
| Unterschiedliche spanische Lemmata | 1.893 |
| Themen | 15 |
| Karten mit Beispielsatz | 1.940 (100 %) |
| Kuratierte Merkhilfen | 36 |
| Als „falscher Freund“ markiert | 9 |
| Wörter mit Verwechslungshinweis | 39 |

Die Startliste wurde nicht gekürzt oder umgeschrieben. Exakte Doppelungen
(gleiches spanischsprachiges Lemma **und** gleiche deutsche Übersetzung,
Groß-/Kleinschreibung ignoriert) wurden zu einer Karte zusammengeführt; die
betroffenen Themen stehen in `topics` und die Quellzeilen in `sourceLines`.
Wörter mit mehreren Bedeutungen bleiben als eigene Karten erhalten
(z. B. `tarde – Nachmittag` und `tarde – spät`).

## Dateien

| Datei | Zweck |
|---|---|
| `vocab.json` | Kanonischer, eingebetteter Startwortschatz (gut lesbar, für Werkzeuge und Import) |
| `vocab.js` | Automatisch erzeugter ES-Modul-Spiegel für die App; wird vom Service Worker gecacht |
| `source/span_Grundw_uebers.md` | Unveränderte Ausgangsliste |
| `source/words.json` | Normalisierte, deduplizierte Lemmata mit stabilen IDs (`w0001`–`w1940`) |
| `source/slices/` | Thematische Arbeitspakete für die Beispielsatz-Erstellung |
| `source/examples/examples-01.json` … `examples-08.json` | Autorenfassungen der Beispielsätze je ID |
| `source/examples/review-01.md`, `review-02.md` | Unabhängige Qualitätsprüfung der Beispielsätze |
| `source/enrichment.json` | Kuratierte Merkhilfen, Notizen, falsche Freunde und Verwechslungspaare |
| `source/slices/manifest.json` | Zuordnung der Arbeitspakete zu Themen und IDs |

## Kartenmodell

```json
{
  "id": "w0649",
  "es": "casa",
  "de": "Haus",
  "topic": "Haus und Wohnen",
  "topics": ["Haus und Wohnen"],
  "sourceLines": [70],
  "exampleEs": "Nuestra casa tiene un jardín pequeño.",
  "exampleDe": "Unser Haus hat einen kleinen Garten.",
  "mnemonic": "Casa steckt in „Casablanca“ – das weiße Haus.",
  "note": null,
  "falseFriend": false,
  "confusables": ["caza"],
  "level": null,
  "wordClass": null,
  "gender": null,
  "plural": null,
  "verbForms": null
}
```

Die Quellliste enthält keine CEFR-Stufen, Wortarten, Genusangaben oder
Konjugationsformen. Diese Felder bleiben deshalb bewusst `null`, statt
Genauigkeit vorzutäuschen. `level`, `wordClass`, `gender`, `plural` und
`verbForms` sind als optionale Erweiterungspunkte vorgesehen.

## Beispielsätze & Qualität

Die Quelle enthielt keine Beispielsätze. Für jede der 1.940 Karten wurde ein
kurzer, natürlicher Beispielsatz auf Spanisch (A1–B1, ca. 4–14 Wörter) mit
deutscher Übersetzung ergänzt. Die Sätze wurden in acht thematischen Paketen
erstellt und anschließend unabhängig geprüft. Gefundene Fehler und Doppelungen
wurden vor dem Build korrigiert; der Build bricht bei fehlenden, leeren oder
exakt doppelten spanischen Beispielsätzen ab.

Die Prüfberichte sind Teil der Nachvollziehbarkeit. Sie sind keine Garantie
für fehlerfreie Sprache – Hinweise und Korrekturen sind willkommen.

## Reproduzierbarer Build

```bash
python3 scripts/build_vocab.py     # erzeugt vocab.json und vocab.js
node --test "tests/*.test.mjs"    # Unit-Tests
node scripts/check-data.mjs        # Konsistenz inkl. PWA-Precache
```

Der Build benötigt nur die Python-Standardbibliothek. Er prüft, dass
`words.json` zur aktuellen Quellliste passt, jede ID genau einen Beispielsatz
hat und alle Schlüssel aus `enrichment.json` existieren. Die Ausgabe ist
deterministisch (LF-Zeilenenden, festes `generatedAt`).

## Lizenz & Quelle

Der Wortschatz entstammt der vom Projekteigentümer bereitgestellten Datei
`span_Grundw_uebers.md`. Eine Herkunfts-URL oder Lizenzangabe lag nicht bei.
Die MIT-Lizenz des Projekts gilt für den Code; für die Wortliste sollte vor
einer öffentlichen Veröffentlichung geklärt werden, ob sie weitergegeben
werden darf. Details und Alternativen stehen in
[README.md → Wortschatz & Lizenz](../README.md#wortschatz--lizenz).

