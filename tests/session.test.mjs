import test from 'node:test';
import assert from 'node:assert/strict';

import { createLexicon } from '../js/core/matching.js';
import { buildSession } from '../js/core/selection.js';
import { createDefaultState, normalizeSettings } from '../js/core/state.js';
import {
  advanceSession,
  createSessionFromPlan,
  ensureCurrentExercise,
  submitAnswer,
} from '../js/session.js';

const TODAY = '2026-12-21';
const words = [
  { id: 'w1', es: 'casa', de: 'Haus', topic: 'Wohnen' },
  { id: 'w2', es: 'perro', de: 'Hund', topic: 'Tiere' },
  { id: 'w3', es: 'agua', de: 'Wasser', topic: 'Getränke' },
  { id: 'w4', es: 'libro', de: 'Buch', topic: 'Schule' },
];

function makeSession() {
  const state = createDefaultState();
  state.settings = normalizeSettings({
    ...state.settings,
    sessionMinutes: 5,
    newWordsPerDay: 4,
    answerMode: 'choice',
  });
  const plan = buildSession({ words, reviews: {}, settings: state.settings, today: TODAY });
  const session = createSessionFromPlan(plan, TODAY, 1_000);
  const lexicon = createLexicon(words);
  ensureCurrentExercise(session, { state, words, lexicon, random: () => 0.2 });
  return { state, lexicon, session };
}

test('„Lösung zeigen“ zählt als nicht gewusst, plant die Karte neu ein und mutiert den alten Zustand nicht', () => {
  const { state, lexicon, session } = makeSession();
  const before = JSON.stringify(state);
  const item = session.queue[0];
  const initialQueueLength = session.queue.length;

  const result = submitAnswer({
    session,
    state,
    input: 'wird ignoriert',
    today: TODAY,
    words,
    lexicon,
    reveal: true,
    now: 2_000,
  });

  assert.equal(JSON.stringify(state), before, 'Eingabezustand bleibt unverändert');
  assert.equal(result.feedback.status, 'incorrect');
  assert.equal(result.feedback.reason, 'revealed');
  assert.equal(result.feedback.revealed, true);
  assert.equal(result.feedback.grade, 'again');
  assert.equal(result.feedback.requeued, true);
  assert.equal(result.feedback.input, '');
  assert.equal(result.feedback.expected, 'Haus');
  assert.equal(result.feedback.accepted.length, 1);
  assert.equal(session.phase, 'feedback');
  assert.equal(session.firstTryAttempts, 1);
  assert.equal(session.firstTryCorrect, 0);
  assert.equal(session.answers, 1);
  assert.equal(session.queue.length, initialQueueLength + 1);
  assert.ok(session.queue.some((entry) => entry.wordId === item.wordId && entry.isRetry === true));

  const review = result.state.reviews[item.wordId];
  assert.equal(review.reps, 0);
  assert.equal(review.lapses, 1);
  assert.equal(review.interval, 0);
  assert.equal(review.due, TODAY);
  assert.equal(review.firstSeenAt, TODAY);
  assert.equal(review.mastery, 0);
});

test('nach dem Aufdecken geht es mit der nächsten Karte weiter', () => {
  const { state, lexicon, session } = makeSession();
  const firstItem = session.queue[0];
  const result = submitAnswer({
    session,
    state,
    today: TODAY,
    words,
    lexicon,
    reveal: true,
    now: 2_000,
  });
  const advanced = advanceSession({
    session,
    state: result.state,
    today: TODAY,
    now: 3_000,
  });
  assert.equal(advanced.completed, false);
  assert.equal(session.phase, 'question');
  assert.equal(session.currentIndex, 1);
  assert.notEqual(session.queue[session.currentIndex].wordId, firstItem.wordId);
  assert.equal(advanced.state.reviews[firstItem.wordId].lapses, 1);
  assert.equal(session.feedback, null);
});
