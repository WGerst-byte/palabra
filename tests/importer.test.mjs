import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_TOPIC,
  customWordId,
  hashText,
  importKey,
  mergeImportedWords,
  parseImport,
} from '../js/core/importer.js';

test('Markdown: Titel, Themen, Semikolon-Paare und verschiedene Trennzeichen', () => {
  const markdown = [
    '# Mein eigener Wortschatz',
    '',
    '> Kurze Einführung, die ignoriert wird.',
    '',
    '## 1. Essen & Trinken',
    '- casa – Haus; perro – Hund',
    '- mesa - Tisch',
    '',
    '## Reisen',
    '- viaje | Reise',
    '- billete — Fahrkarte',
    '',
    'Diese Zeile ist kein gültiges Paar.',
  ].join('\n');
  const result = parseImport(markdown);
  assert.equal(result.format, 'markdown');
  assert.equal(result.entries.length, 5);
  assert.deepEqual(
    result.entries.map((entry) => [entry.es, entry.de, entry.topic]),
    [
      ['casa', 'Haus', 'Essen & Trinken'],
      ['perro', 'Hund', 'Essen & Trinken'],
      ['mesa', 'Tisch', 'Essen & Trinken'],
      ['viaje', 'Reise', 'Reisen'],
      ['billete', 'Fahrkarte', 'Reisen'],
    ],
  );
  assert.equal(result.errors.length, 1);
  assert.equal(result.errors[0].line, 13);
  assert.match(result.errors[0].message, /Paar nicht erkannt/);
});

test('Markdown: Originalformat mit H1 und H2 sowie Standardthema', () => {
  const markdown = '# Spanischer Grundwortschatz\n\n## 1. Zahlen\n- cero – null; uno – eins\n\n## 2. Farben\n- rojo – rot\n';
  const result = parseImport(markdown);
  assert.equal(result.errors.length, 0);
  assert.equal(result.entries.length, 3);
  assert.equal(result.entries[0].es, 'cero');
  assert.equal(result.entries[0].topic, 'Zahlen');
  assert.equal(result.entries[2].topic, 'Farben');

  const noTopic = parseImport('- casa – Haus\n- mesa – Tisch', { defaultTopic: 'Meine Liste' });
  assert.ok(noTopic.entries.every((entry) => entry.topic === 'Meine Liste'));
  const fallback = parseImport('- casa – Haus');
  assert.equal(fallback.entries[0].topic, DEFAULT_TOPIC);
});

test('Markdown: Fehlerzeilen werden gemeldet, gültige Zeilen bleiben erhalten', () => {
  const markdown = '- casa – Haus\n- nur ein Wort\n- perro – Hund; – fehlt\n- – fehlt auch\n';
  const result = parseImport(markdown);
  assert.equal(result.format, 'markdown');
  assert.equal(result.entries.length, 2);
  assert.ok(result.errors.length >= 2);
  assert.ok(result.errors.every((error) => typeof error.line === 'number'));
  const empty = parseImport('   ');
  assert.equal(empty.format, 'unknown');
  assert.equal(empty.entries.length, 0);
  assert.ok(empty.errors.length > 0);
  const noPairs = parseImport('# Nur eine Überschrift\nKein Eintrag.');
  assert.equal(noPairs.entries.length, 0);
  assert.ok(noPairs.errors.length > 0);
});

test('CSV mit Semikolon, Kopfzeile, Anführungszeichen und Beispielsätzen', () => {
  const csv = '\uFEFFes;de;topic;exampleEs;exampleDe\r\ncasa;Haus;Wohnen;"Mi casa es grande; y luminosa.";"Mein Haus ist groß; und hell."\r\nperro;Hund;Tiere;El perro corre.;Der Hund läuft.\r\n';
  const result = parseImport(csv);
  assert.equal(result.format, 'csv');
  assert.equal(result.errors.length, 0);
  assert.equal(result.entries.length, 2);
  assert.deepEqual(result.entries[0], {
    es: 'casa',
    de: 'Haus',
    topic: 'Wohnen',
    exampleEs: 'Mi casa es grande; y luminosa.',
    exampleDe: 'Mein Haus ist groß; und hell.',
    line: 2,
  });
  assert.equal(result.entries[1].exampleDe, 'Der Hund läuft.');
});

test('CSV mit Komma, deutschen Kopfzeilen und Synonymen', () => {
  const csv =
    'spanisch,deutsch,thema,beispiel_es,beispiel_de\n' +
    '"casa, grande","Haus, groß",Wohnen,"Mi casa, grande.","Mein Haus, groß."\n' +
    'perro,Hund,Tiere,,';
  const result = parseImport(csv);
  assert.equal(result.format, 'csv');
  assert.equal(result.errors.length, 0);
  assert.equal(result.entries.length, 2);
  assert.equal(result.entries[0].es, 'casa, grande');
  assert.equal(result.entries[0].de, 'Haus, groß');
  assert.equal(result.entries[0].exampleEs, 'Mi casa, grande.');
  assert.equal(result.entries[1].exampleEs, '');
  assert.equal(result.entries[1].exampleDe, '');
});

test('CSV ohne Kopfzeile nutzt die feste Spaltenreihenfolge', () => {
  const csv = 'casa;Haus;Wohnen;Mi casa.;Mein Haus.\nperro;Hund\n';
  const result = parseImport(csv);
  assert.equal(result.format, 'csv');
  assert.equal(result.errors.length, 0);
  assert.equal(result.entries.length, 2);
  assert.equal(result.entries[0].topic, 'Wohnen');
  assert.equal(result.entries[0].exampleEs, 'Mi casa.');
  assert.equal(result.entries[1].topic, DEFAULT_TOPIC);
  assert.equal(result.entries[1].exampleDe, '');
});

test('CSV: fehlende Spalten, leere Felder und offene Anführungszeichen', () => {
  const headerMissing = parseImport('es;thema\ncasa;Wohnen\n');
  assert.equal(headerMissing.format, 'csv');
  assert.equal(headerMissing.entries.length, 0);
  assert.match(headerMissing.errors[0].message, /Kopfzeile/);

  const rowErrors = parseImport('es;de;topic\ncasa;Haus;Wohnen\nperro;;Tiere\n;Hund;Tiere\n');
  assert.equal(rowErrors.entries.length, 1);
  assert.equal(rowErrors.errors.length, 2);
  assert.ok(rowErrors.errors.every((error) => error.line >= 3));

  const unclosed = parseImport('es;de\n"casa;Haus');
  assert.equal(unclosed.entries.length, 0);
  assert.match(unclosed.errors[0].message, /Anführungszeichen/);
});

test('Dateiendung steuert die Formaterkennung', () => {
  assert.equal(parseImport('casa;Haus', { filename: 'liste.csv' }).format, 'csv');
  assert.equal(parseImport('- casa – Haus', { filename: 'liste.md' }).format, 'markdown');
  assert.equal(parseImport('casa;Haus').format, 'csv');
  assert.equal(parseImport('casa – Haus').format, 'markdown');
  assert.equal(parseImport('casa\tHaus').format, 'csv');
});

test('zu lange Felder werden verständlich abgelehnt', () => {
  const result = parseImport(`es;de\n${'a'.repeat(161)};Haus\ncasa;${'b'.repeat(201)}\n`);
  assert.equal(result.entries.length, 0);
  assert.equal(result.errors.length, 2);
  assert.match(result.errors[0].message, /zu lang/);
});

test('Import-Schlüssel, Hashes und stabile eigene IDs', () => {
  assert.equal(importKey('Casa', 'HAUS'), importKey(' casa ', 'Haus '));
  assert.notEqual(importKey('sí', 'ja'), importKey('si', 'ja'));
  assert.equal(hashText('casa|Haus'), hashText('casa|Haus'));
  assert.notEqual(hashText('casa|Haus'), hashText('perro|Hund'));
  const existing = new Set([customWordId('gato', 'Katze')]);
  const collisionFree = customWordId('gato', 'Katze', existing);
  assert.notEqual(collisionFree, [...existing][0]);
  assert.match(collisionFree, /^c-[a-z0-9]+-2$/);
  const id = customWordId('gato', 'Katze');
  assert.match(id, /^c-[a-z0-9]+$/);
  assert.equal(customWordId('gato', 'Katze'), id, 'IDs sind deterministisch');
});

const baseWords = [
  { id: 'w0001', es: 'casa', de: 'Haus', topic: 'Wohnen', exampleEs: 'Original', exampleDe: 'Original' },
];
const customWords = [
  {
    id: 'c-alt',
    es: 'perro',
    de: 'Hund',
    topic: 'Tiere',
    topics: ['Tiere'],
    exampleEs: 'Alter Satz.',
    exampleDe: 'Alter Satz.',
    mnemonic: null,
    falseFriend: false,
    confusables: [],
    wordClass: null,
    level: null,
    source: 'custom',
  },
];
const incoming = [
  { es: 'casa', de: 'Haus', topic: 'Wohnen', exampleEs: 'Neu', exampleDe: 'Neu', line: 1 },
  { es: 'gato', de: 'Katze', topic: 'Tiere', exampleEs: 'El gato duerme.', exampleDe: 'Die Katze schläft.', line: 2 },
  { es: 'gato', de: 'Katze', topic: 'Tiere', exampleEs: 'Zweite Fassung.', exampleDe: 'Zweite Fassung.', line: 3 },
  { es: 'perro', de: 'Hund', topic: 'Haustiere', exampleEs: '', exampleDe: '', line: 4 },
];

test('mergeImportedWords: Standard überspringt Duplikate und legt neue Wörter an', () => {
  const beforeBase = JSON.stringify(baseWords);
  const beforeCustom = JSON.stringify(customWords);
  const result = mergeImportedWords(incoming, baseWords, customWords, { mode: 'skip' });
  assert.equal(result.added, 1);
  assert.equal(result.updated, 0);
  assert.equal(result.skipped, 3, 'eingebautes Duplikat, doppelter Import, vorhandenes eigenes Wort');
  assert.equal(result.builtInSkipped, 1);
  assert.equal(result.customWords.length, 2);
  assert.equal(JSON.stringify(baseWords), beforeBase);
  assert.equal(JSON.stringify(customWords), beforeCustom);

  const added = result.customWords.find((word) => word.es === 'gato');
  assert.equal(added.de, 'Katze');
  assert.equal(added.topic, 'Tiere');
  assert.equal(added.exampleEs, 'El gato duerme.');
  assert.equal(added.source, 'custom');
  assert.match(added.id, /^c-/);
  assert.deepEqual(added.topics, ['Tiere']);
  const existing = result.customWords.find((word) => word.id === 'c-alt');
  assert.equal(existing.topic, 'Tiere');
  assert.equal(existing.exampleEs, 'Alter Satz.');
});

test('mergeImportedWords: Aktualisieren ändert nur eigene Wörter', () => {
  const result = mergeImportedWords(incoming, baseWords, customWords, { mode: 'update' });
  assert.equal(result.added, 1);
  assert.equal(result.updated, 2, 'gato (zweite Fassung) und perro');
  assert.equal(result.skipped, 1);
  assert.equal(result.builtInSkipped, 1);
  assert.equal(result.customWords.length, 2);

  const gato = result.customWords.find((word) => word.es === 'gato');
  assert.equal(gato.exampleEs, 'Zweite Fassung.');
  const perro = result.customWords.find((word) => word.id === 'c-alt');
  assert.equal(perro.topic, 'Haustiere');
  assert.equal(perro.exampleDe, 'Alter Satz.', 'vorhandener Beispielsatz bleibt erhalten, wenn keiner mitkommt');
  assert.equal(baseWords[0].exampleEs, 'Original', 'eingebautes Wort bleibt unverändert');
  assert.equal(baseWords[0].topic, 'Wohnen');
});

test('mergeImportedWords kommt mit leeren Listen zurecht', () => {
  const result = mergeImportedWords([], baseWords, []);
  assert.deepEqual(result, {
    customWords: [],
    added: 0,
    updated: 0,
    skipped: 0,
    builtInSkipped: 0,
  });
});
