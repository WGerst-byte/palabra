#!/usr/bin/env python3
"""Baut data/vocab.json + data/vocab.js aus Quellliste, Beispielsätzen und Anreicherung.

Reproduzierbar, ohne externe Abhängigkeiten:
    python3 scripts/build_vocab.py

Eingaben (data/source/):
  - span_Grundw_uebers.md       Quellwortschatz (gleichnamige Liste, 15 Themen)
  - words.json                  normalisierte, deduplizierte Lemmata (ID-Zuordnung)
  - examples/examples-*.json    Beispielsätze je ID
  - enrichment.json             kuratierte Merkhilfen, falsche Freunde, Verwechslungen

Ausgaben:
  - data/vocab.json             eingebetteter Startwortschatz (kanonisch)
  - data/vocab.js               ES-Modul-Spiegel für den Offline-Betrieb der PWA
"""

from __future__ import annotations

import json
import re
import sys
import unicodedata
from collections import Counter, OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "data" / "source"
OUT_JSON = ROOT / "data" / "vocab.json"
OUT_JS = ROOT / "data" / "vocab.js"

TOPIC_DESCRIPTIONS = {
    "Zahlen, Mengen und Zeit": "Zahlen, Zeitangaben und Mengenwörter",
    "Farben und Aussehen": "Farben, Oberflächen und Aussehen",
    "Familie und Personen": "Familie, Berufe und Menschen",
    "Körper und Gesundheit": "Körper, Krankheit und Wohlbefinden",
    "Kleidung und Accessoires": "Kleidung, Stoffe und Accessoires",
    "Essen und Lebensmittel": "Lebensmittel, Gerichte und Küche",
    "Getränke": "Getränke, Gefäße und Bestellungen",
    "Haus und Wohnen": "Zuhause, Möbel und Alltag",
    "Stadt, Verkehr und Wege": "Stadtleben, Reisen und Orientierung",
    "Natur, Wetter und Tiere": "Natur, Wetter, Pflanzen und Tiere",
    "Schule, Bildung und Arbeit": "Lernen, Beruf und Büro",
    "Freizeit, Medien und Kultur": "Hobbys, Medien, Feste und Kultur",
    "Wichtige Adjektive": "Eigenschaften, Gegensätze und Beschreibungen",
    "Wichtige Verben": "Alltagshandlungen und wichtige Verben",
    "Pronomen, Präpositionen, Konjunktionen und Adverbien": "Kleine Wörter, große Wirkung",
}


def fail(message: str) -> None:
    print(f"FEHLER: {message}", file=sys.stderr)
    raise SystemExit(1)


def parse_source(text: str) -> tuple[list[str], list[dict]]:
    topics: list[str] = []
    raw: list[dict] = []
    current_topic: str | None = None
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.startswith("## "):
            current_topic = re.sub(r"^## \d+\.\s*", "", line).strip()
            topics.append(current_topic)
        elif line.startswith("- ") and current_topic:
            for chunk in line[2:].split(";"):
                chunk = chunk.strip()
                if not chunk:
                    continue
                match = re.match(r"^(.+?)\s+[–—-]\s+(.+)$", chunk)
                if not match:
                    fail(f"Quellzeile {line_no} nicht lesbar: {chunk}")
                es = unicodedata.normalize("NFC", match.group(1).strip())
                de = unicodedata.normalize("NFC", match.group(2).strip())
                raw.append({"es": es, "de": de, "topic": current_topic, "line": line_no})
    if not topics:
        fail("Keine Themenüberschriften in der Quelldatei gefunden.")
    return topics, raw


def deduplicate(raw: list[dict]) -> list[dict]:
    by_key: OrderedDict[tuple[str, str], dict] = OrderedDict()
    for entry in raw:
        key = (entry["es"].casefold(), entry["de"].casefold())
        if key not in by_key:
            by_key[key] = {
                "es": entry["es"],
                "de": entry["de"],
                "topic": entry["topic"],
                "topics": [],
                "sourceLines": [],
            }
        item = by_key[key]
        if entry["topic"] not in item["topics"]:
            item["topics"].append(entry["topic"])
        if entry["line"] not in item["sourceLines"]:
            item["sourceLines"].append(entry["line"])
    return [{"id": f"w{i:04d}", **item} for i, item in enumerate(by_key.values(), 1)]


def read_examples() -> dict[str, dict]:
    examples: dict[str, dict] = {}
    files = sorted((SOURCE / "examples").glob("examples-*.json"))
    if not files:
        fail("Keine Beispieldateien unter data/source/examples/ gefunden.")
    for path in files:
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            fail(f"{path.name} ist kein gültiges JSON: {exc}")
        if not isinstance(data, dict):
            fail(f"{path.name} muss ein JSON-Objekt (ID → Beispiel) sein.")
        for word_id, value in data.items():
            if word_id in examples:
                fail(f"ID {word_id} kommt in mehreren Beispieldateien vor.")
            if not isinstance(value, dict):
                fail(f"{path.name}: Wert für {word_id} ist kein Objekt.")
            examples[word_id] = value
    return examples


def main() -> None:
    source_text = (SOURCE / "span_Grundw_uebers.md").read_text(encoding="utf-8")
    topics_order, raw = parse_source(source_text)
    words = deduplicate(raw)

    stored_words_path = SOURCE / "words.json"
    if stored_words_path.exists():
        stored = json.loads(stored_words_path.read_text(encoding="utf-8"))
        if stored != words:
            fail(
                "data/source/words.json passt nicht zur aktuellen Quellliste. "
                "Bitte IDs/Slices neu erzeugen, bevor Beispiele zugeordnet werden."
            )
    else:
        stored_words_path.write_text(json.dumps(words, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

    if any(topic not in TOPIC_DESCRIPTIONS for topic in topics_order):
        fail(f"Thema ohne Beschreibung: {[t for t in topics_order if t not in TOPIC_DESCRIPTIONS]}")

    examples = read_examples()
    word_ids = {word["id"] for word in words}
    missing = sorted(word_ids - set(examples))
    extra = sorted(set(examples) - word_ids)
    if missing:
        fail(f"Beispielsätze fehlen für {len(missing)} IDs: {missing[:12]}")
    if extra:
        fail(f"Beispielsätze für unbekannte IDs: {extra[:12]}")

    enrichment = json.loads((SOURCE / "enrichment.json").read_text(encoding="utf-8"))
    by_key = {f"{word['es']}|{word['de']}": word for word in words}

    def require_key(section: str, key: str) -> dict:
        if key not in by_key:
            fail(f"enrichment.json → {section}: Schlüssel „{key}“ existiert nicht im Wortschatz.")
        return by_key[key]

    warnings: list[str] = []
    es_sentences: dict[str, list[str]] = {}
    de_sentences: dict[str, list[str]] = {}

    for word in words:
        example = examples[word["id"]]
        example_es = str(example.get("exampleEs", "")).strip()
        example_de = str(example.get("exampleDe", "")).strip()
        if not example_es or not example_de:
            fail(f"Leerer Beispielsatz bei {word['id']} ({word['es']} – {word['de']}).")
        if example_es == example_de:
            fail(f"Spanisch und Deutsch sind identisch bei {word['id']}.")
        if len(example_es.split()) < 3 or len(example_de.split()) < 3:
            warnings.append(f"{word['id']}: sehr kurzer Beispielsatz")
        es_sentences.setdefault(example_es, []).append(word["id"])
        de_sentences.setdefault(example_de, []).append(word["id"])

        key = f"{word['es']}|{word['de']}"
        mnemonic = enrichment["mnemonics"].get(key)
        note = enrichment["notes"].get(key)
        false_friend = key in enrichment["falseFriends"]
        if false_friend and not note:
            fail(f"Falscher Freund ohne Erklärung: {key}")
        confusable_keys = enrichment["confusables"].get(key, [])
        confusables: list[str] = []
        for target_key in confusable_keys:
            target = require_key("confusables", target_key)
            if target["es"] not in confusables:
                confusables.append(target["es"])

        word.update(
            {
                "exampleEs": example_es,
                "exampleDe": example_de,
                "mnemonic": mnemonic,
                "note": note,
                "falseFriend": false_friend,
                "confusables": confusables,
                "level": None,
                "wordClass": None,
                "gender": None,
                "plural": None,
                "verbForms": None,
            }
        )

    for section in ("mnemonics", "notes", "falseFriends"):
        for key in enrichment[section]:
            require_key(section, key)
    for key in enrichment["confusables"]:
        require_key("confusables", key)

    duplicates_es = {text: ids for text, ids in es_sentences.items() if len(ids) > 1}
    duplicates_de = {text: ids for text, ids in de_sentences.items() if len(ids) > 1}
    for text, ids in duplicates_es.items():
        warnings.append(f"Doppelter spanischer Beispielsatz ({', '.join(ids)}): {text}")

    topics = [
        {
            "id": f"topic-{index:02d}",
            "name": name,
            "description": TOPIC_DESCRIPTIONS[name],
        }
        for index, name in enumerate(topics_order, 1)
    ]
    topic_counts = Counter(word["topic"] for word in words)
    for topic in topics:
        topic["wordCount"] = topic_counts[topic["name"]]

    dedupe_removed = len(raw) - len(words)
    deck = {
        "meta": {
            "version": "1.0.0",
            "title": "Palabra Grundwortschatz",
            "language": "es",
            "translationLanguage": "de",
            "source": "span_Grundw_uebers.md",
            "sourceEntryCount": len(raw),
            "wordCount": len(words),
            "uniqueSpanishLemmas": len({word["es"].casefold() for word in words}),
            "duplicateEntriesMerged": dedupe_removed,
            "topicCount": len(topics),
            "exampleCoverage": len(examples),
            "mnemonicCount": sum(1 for word in words if word["mnemonic"]),
            "falseFriendCount": sum(1 for word in words if word["falseFriend"]),
            "confusableWordCount": sum(1 for word in words if word["confusables"]),
            "note": "Zusammengeführte Doppelungen (gleiches Spanisch + gleiche deutsche Bedeutung) teilen sich eine Karte.",
            "generatedAt": "2026-12-21",
        },
        "topics": topics,
        "words": words,
    }

    OUT_JSON.write_text(json.dumps(deck, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    js_payload = json.dumps(deck, ensure_ascii=False).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    js_header = (
        "/* AUTO-GENERIERT von scripts/build_vocab.py – nicht direkt bearbeiten.\n"
        "   Kanonische Quelle: data/vocab.json; Inhalt: data/source/. */\n"
    )
    OUT_JS.write_text(f"{js_header}export const VOCAB = {js_payload};\nexport default VOCAB;\n", encoding="utf-8", newline="\n")

    print(f"Wörter: {len(words)} (aus {len(raw)} Quelleneinträgen, {dedupe_removed} Doppelungen zusammengeführt)")
    print(f"Themen: {len(topics)} · einzigartige spanische Lemmata: {deck['meta']['uniqueSpanishLemmas']}")
    print(f"Beispielsätze: {len(examples)}/{len(words)}")
    print(
        "Anreicherung: "
        f"{deck['meta']['mnemonicCount']} Merkhilfen, "
        f"{deck['meta']['falseFriendCount']} falsche Freunde, "
        f"{deck['meta']['confusableWordCount']} Wörter mit Verwechslungsgefahr"
    )
    if warnings:
        print(f"Hinweise ({len(warnings)}):")
        for warning in warnings:
            print("  -", warning)
    print(f"Geschrieben: {OUT_JSON.relative_to(ROOT)} ({OUT_JSON.stat().st_size:,} Bytes)")
    print(f"Geschrieben: {OUT_JS.relative_to(ROOT)} ({OUT_JS.stat().st_size:,} Bytes)")


if __name__ == "__main__":
    main()
