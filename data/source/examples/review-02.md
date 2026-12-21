# Qualitätsprüfung: examples-05 bis examples-08 (w1037–w1940)

**Geprüft:** 904 Einträge (w1037–w1940; `examples-05.json` bis `examples-08.json`), jeweils spanischer Beispielsatz und deutsche Übersetzung gegen Lemma und Zielbedeutung in `words.json`.

**Befunde:** 4 (3 Duplikate – zwei innerhalb des Bereichs, eines mit einem Eintrag außerhalb des Bereichs – sowie 1 ungenaue/unidiomatische deutsche Übersetzung). Betroffene Einträge im Bereich: w1409, w1477, w1546, w1879.

Keine spanischen Grammatik- oder Orthografiefehler, keine fehlenden Akzente, keine Meta-Sätze oder Platzhalter gefunden. Alle übrigen Sätze sind grammatisch korrekt, verständlich und passen zur angegebenen Bedeutung.

## Befunde

| ID | Lemma (es – de) | Problem | konkreter Korrekturvorschlag (exampleEs \| exampleDe) |
|---|---|---|---|
| w1409 | recto – gerade | Der spanische Satz ist identisch mit w1070 (regla – Lineal); Übersetzung variiert nur minimal („Zieh“ vs. „Ziehe“). Duplikat innerhalb des Bereichs. | El camino recto llega directamente al pueblo. \| Der gerade Weg führt direkt zum Dorf. |
| w1477 | jugar – spielen | Der spanische Satz ist identisch mit w1165 (fútbol – Fußball); Übersetzung variiert nur minimal („im Hof“ vs. „auf dem Hof“). Duplikat innerhalb des Bereichs. | Los niños juegan en el parque después de clase. \| Die Kinder spielen nach der Schule im Park. |
| w1546 | doler – wehtun | Satz und Übersetzung sind identisch mit w0297 (cabeza – Kopf; in `examples-02.json`, außerhalb meines Bereichs). Duplikat im Gesamtdatensatz. | Después de correr, me duelen las piernas. \| Nach dem Laufen tun mir die Beine weh. |
| w1879 | cualquiera – irgendeiner | „Irgendeiner kann am Fotowettbewerb teilnehmen.“ ist unidiomatisch und gibt das generische „Cualquiera puede participar…“ (= jeder) nicht korrekt wieder: „irgendeiner“ meint einen beliebigen Einzelnen, nicht „alle/jeder“. | Cualquiera puede participar en el concurso de fotografía. \| Jeder kann am Fotowettbewerb teilnehmen. |

## Weitere Prüfhinweise (nicht als Satzfehler im engeren Sinn gewertet)

- **w1792–w1795 (cuanto/cuanta/cuantos/cuantas – wie viel/wie viele):** Die Beispielsätze sind korrektes Spanisch, verwenden aber die akzentuierte Interrogativform („¿Cuánto…?“, „¿Cuánta…?“, „¿Cuántos…?“, „¿Cuántas…?“), während die Lemmata in `words.json` unakzentuiert sind. Für die akzentuierten Formen existiert bereits w1801 (cuánto). Der Satz ist jeweils nicht falsch; zu prüfen wäre die Lemma-Liste (vermutlich Akzent ergänzen bzw. die unakzentuierten Einträge als Relativformen behandeln).
- **w1428 (aéreo – luftig):** „El puente aéreo conecta las dos islas.“ / „Die Luftbrücke verbindet die beiden Inseln.“ ist in sich korrekt, verwendet „aéreo“ aber in der Bedeutung „Luft-/Flug-“ (puente aéreo = Luftbrücke), nicht im Gloss „luftig“. Entweder Beispiel auf die Bedeutung „luftig“ umstellen oder das Gloss prüfen.
- **w1542 (gustar):** „Mir gefällt klassische Musik und Jazz sehr.“ – der Singular bei koordiniertem Subjekt ist laut Duden vertretbar (Auffassung als Einheit); natürlicher wäre „Mir gefallen klassische Musik und Jazz sehr.“ Kein klarer Fehler.
- **w1907 (o sea – beziehungsweise):** „Ich brauche Obst, beziehungsweise Äpfel und Orangen.“ ist als präzisierende Verwendung vertretbar; „das heißt“ wäre idiomatischer. Kein klarer Fehler.
- **w1618 (mantener – erhalten):** „Para mantener la casa limpia…“ / „Um das Haus sauber zu halten…“ – „mantener“ steht hier für „halten“; das Gloss „erhalten“ ist weiter gefasst. Beide Sätze sind korrekt.

## Vorgehen

Vollständige manuelle Sichtprüfung aller 904 Einträge in Blöcken (Bedeutung, Kongruenz, Akzente, Verbformen, Artikel, Präpositionen, Wortstellung, Übersetzung, Meta-/Platzhaltertext, Duplikate). Ergänzend maschinelle Prüfung: LanguageTool (Spanisch und Deutsch; Treffer ausschließlich False Positives bzw. Stilhinweise, z. B. „running/picnic/podcast“, Komma-Empfehlungen, Wiederholungen am Satzanfang) sowie Duplikat- und Ähnlichkeitsabgleich innerhalb des Bereichs und gegen alle acht Beispieldateien.
