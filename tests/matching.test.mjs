import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildHint,
  checkAnswer,
  createLexicon,
  damerauLevenshtein,
  expandAliases,
  getAcceptedAnswers,
  looseForms,
  normalizeText,
} from '../js/core/matching.js';

const words = [
  { id: 'w1', es: 'casa', de: 'Haus', topic: 'Wohnen' },
  { id: 'w2', es: 'caza', de: 'Jagd', topic: 'Natur' },
  { id: 'w3', es: 'perro', de: 'Hund', topic: 'Tiere' },
  { id: 'w4', es: 'pero', de: 'aber', topic: 'Konnektoren' },
  { id: 'w5', es: 'sí', de: 'ja', topic: 'Basics' },
  { id: 'w6', es: 'si', de: 'wenn', topic: 'Konnektoren' },
  { id: 'w7', es: 'ser', de: 'sein', topic: 'Verben' },
  { id: 'w8', es: 'estar', de: 'sein/sich befinden', topic: 'Verben' },
  { id: 'w9', es: 'tarde', de: 'Nachmittag', topic: 'Zeit' },
  { id: 'w10', es: 'tarde', de: 'spät', topic: 'Zeit' },
  { id: 'w11', es: 'levantarse', de: 'aufstehen', topic: 'Verben' },
  { id: 'w12', es: 'anstrengen', de: 'sich anstrengen', topic: 'Verben' },
  { id: 'w13', es: 'cinco', de: 'fünf', topic: 'Zahlen' },
  { id: 'w14', es: 'compañero', de: 'Kollege/Gefährte', topic: 'Personen' },
  { id: 'w15', es: 'profesor', de: 'Lehrer/in', topic: 'Personen' },
  { id: 'w16', es: 'calle', de: 'Straße', topic: 'Stadt' },
];
const lexicon = createLexicon(words);

test('Normalisierung, Aliasse und Vergleichsformen', () => {
  assert.equal(normalizeText('  ¡Casa!  '), 'casa');
  assert.equal(normalizeText('¿Cómo estás?'), 'cómo estás');
  assert.equal(normalizeText('A  LA   PLANCHA'), 'a la plancha');
  assert.deepEqual(expandAliases('Kollege/Gefährte'), ['Kollege', 'Gefährte']);
  assert.deepEqual(expandAliases('Lehrer/in'), ['Lehrer', 'Lehrerin']);
  assert.deepEqual(expandAliases('sein/ihr/Ihr'), ['sein', 'ihr', 'Ihr']);
  assert.ok(looseForms('fünf').includes('fuenf'));
  assert.ok(looseForms(' Straße ').includes('strasse'));
  assert.ok(looseForms('pingüino').includes('pinguino'));
});

test('Damerau-Levenshtein erkennt Vertauschungen als einen Fehler', () => {
  assert.equal(damerauLevenshtein('casa', 'casa'), 0);
  assert.equal(damerauLevenshtein('casa', 'caza'), 1);
  assert.equal(damerauLevenshtein('casa', 'caas'), 1);
  assert.equal(damerauLevenshtein('casa', 'casaa'), 1);
  assert.equal(damerauLevenshtein('perro', 'pero'), 1);
  assert.equal(damerauLevenshtein('kitten', 'sitting'), 3);
});

test('Groß/Klein, Satzzeichen, Akzente und Artikel werden tolerant behandelt', () => {
  assert.equal(checkAnswer('  HAUS! ', words[0], 'es-de', words, { lexicon }).status, 'correct');
  assert.equal(checkAnswer('das Haus', words[0], 'es-de', words, { lexicon }).status, 'correct');
  assert.equal(checkAnswer('¡Casa!', words[0], 'de-es', words, { lexicon }).status, 'correct');
  assert.equal(checkAnswer('la casa', words[0], 'de-es', words, { lexicon }).status, 'correct');

  const accent = checkAnswer('si', words[4], 'de-es', words, { lexicon });
  assert.equal(accent.status, 'almost');
  assert.equal(accent.reason, 'accent');
  assert.equal(accent.matched, 'sí');
  assert.equal(checkAnswer('si', words[5], 'de-es', words, { lexicon }).status, 'correct');

  assert.equal(checkAnswer('fuenf', words[12], 'es-de', words, { lexicon }).reason, 'accent');
  assert.equal(checkAnswer('funf', words[12], 'es-de', words, { lexicon }).reason, 'accent');
  assert.equal(checkAnswer('fünf', words[12], 'es-de', words, { lexicon }).status, 'correct');
  assert.equal(checkAnswer('Strasse', words[15], 'es-de', words, { lexicon }).reason, 'accent');
});

test('Akzenttoleranz lässt sich abschalten', () => {
  const result = checkAnswer('si', words[4], 'de-es', words, {
    lexicon,
    accentTolerance: false,
  });
  assert.equal(result.status, 'incorrect');
  assert.equal(result.reason, 'mismatch');
});

test('Tippfehler werden nur bei eindeutigen Fällen als fast richtig gewertet', () => {
  const swapped = checkAnswer('caas', words[0], 'de-es', words, { lexicon });
  assert.equal(swapped.status, 'almost');
  assert.equal(swapped.reason, 'typo');
  assert.equal(swapped.matched, 'casa');

  const longer = checkAnswer('perrro', words[2], 'de-es', words, { lexicon });
  assert.equal(longer.status, 'almost');
  assert.equal(longer.reason, 'typo');

  assert.equal(
    checkAnswer('caza', words[0], 'de-es', words, { lexicon }).status,
    'incorrect',
    'caza ist ein anderes Wort als casa',
  );
  assert.equal(
    checkAnswer('pero', words[2], 'de-es', words, { lexicon }).status,
    'incorrect',
    'pero ist ein anderes Wort als perro',
  );
  assert.equal(
    checkAnswer('caas', words[0], 'de-es', words, { lexicon, typoTolerance: false }).status,
    'incorrect',
  );
});

test('Reflexivpronomen dürfen fehlen – zählen aber als fast richtig', () => {
  const spanish = checkAnswer('levantar', words[10], 'de-es', words, { lexicon });
  assert.equal(spanish.status, 'almost');
  assert.equal(spanish.reason, 'reflexive');
  assert.equal(spanish.matched, 'levantarse');
  assert.equal(checkAnswer('levantarse', words[10], 'de-es', words, { lexicon }).status, 'correct');

  const german = checkAnswer('anstrengen', words[11], 'es-de', words, { lexicon });
  assert.equal(german.status, 'almost');
  assert.equal(german.reason, 'reflexive');
  assert.equal(german.matched, 'sich anstrengen');
  assert.equal(checkAnswer('sich anstrengen', words[11], 'es-de', words, { lexicon }).status, 'correct');
});

test('mehrdeutige Wörter akzeptieren alle passenden Übersetzungen', () => {
  const expected = getAcceptedAnswers(words[8], 'es-de', words, lexicon);
  assert.deepEqual(expected, ['Nachmittag', 'spät']);
  const alternative = checkAnswer('spät', words[8], 'es-de', words, { lexicon });
  assert.equal(alternative.status, 'correct');
  assert.equal(alternative.expected, 'Nachmittag');
  assert.equal(alternative.matched, 'spät');
  assert.equal(checkAnswer('Nachmittag', words[9], 'es-de', words, { lexicon }).status, 'correct');

  const acceptedSer = getAcceptedAnswers(words[6], 'de-es', words, lexicon);
  assert.deepEqual(acceptedSer, ['ser', 'estar']);
  const estar = checkAnswer('estar', words[6], 'de-es', words, { lexicon });
  assert.equal(estar.status, 'correct');
  assert.equal(estar.matched, 'estar');
  assert.equal(estar.expected, 'ser');
  const acceptedEstar = getAcceptedAnswers(words[7], 'de-es', words, lexicon);
  assert.deepEqual(acceptedEstar, ['estar', 'ser']);
  assert.equal(checkAnswer('ser', words[7], 'de-es', words, { lexicon }).status, 'correct');
});

test('Schrägstrich-Aliasse sind einzeln gültig', () => {
  assert.equal(checkAnswer('Gefährte', words[13], 'es-de', words, { lexicon }).status, 'correct');
  assert.equal(checkAnswer('Kollege', words[13], 'es-de', words, { lexicon }).status, 'correct');
  assert.equal(checkAnswer('Lehrerin', words[14], 'es-de', words, { lexicon }).status, 'correct');
  assert.equal(checkAnswer('Lehrer', words[14], 'es-de', words, { lexicon }).status, 'correct');
  assert.equal(checkAnswer('Geschwister', words[13], 'es-de', words, { lexicon }).status, 'incorrect');
});

test('leere und falsche Antworten liefern klare Ergebnisse', () => {
  const empty = checkAnswer('   ', words[0], 'es-de', words, { lexicon });
  assert.equal(empty.status, 'incorrect');
  assert.equal(empty.reason, 'empty');
  assert.equal(empty.expected, 'Haus');
  const wrong = checkAnswer('Katze', words[0], 'es-de', words, { lexicon });
  assert.equal(wrong.status, 'incorrect');
  assert.equal(wrong.reason, 'mismatch');
  assert.equal(wrong.matched, null);
  assert.deepEqual(wrong.accepted, ['Haus']);
});

test('Tipp gibt nur ersten Buchstaben, Länge und Wortzahl preis', () => {
  const hint = buildHint('casa');
  assert.equal(hint.first, 'c');
  assert.equal(hint.letterCount, 4);
  assert.equal(hint.wordCount, 1);
  assert.match(hint.text, /Beginnt mit „c“/);
  assert.match(hint.text, /4 Zeichen/);
  assert.equal(buildHint('Partner/in').first, 'P');
  const phrase = buildHint('a la plancha');
  assert.equal(phrase.first, 'a');
  assert.equal(phrase.wordCount, 3);
  assert.equal(phrase.letterCount, 10);
});
