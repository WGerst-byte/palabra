/**
 * Tolerante Antwortprüfung für Spanisch ↔ Deutsch.
 *
 * Grundsätze:
 *  - Groß-/Kleinschreibung, Satzzeichen und einfache Artikel sind egal.
 *  - Akzente, ñ/ü, ß sowie gängige deutsche Umschreibungen (ue/oe/ae/ss)
 *    werden als „fast richtig“ akzeptiert und mit einem Hinweis gewürdigt.
 *  - Ein echter Tippfehler (Damerau-Levenshtein 1) wird ab fünf Zeichen
 *    akzeptiert; bei vier Zeichen nur ein benachbartes Buchstabenpaar,
 *    damit z. B. „casa“ ≠ „caza“ bleibt.
 *  - Mehrere Übersetzungen eines Lemmas bzw. Synonyme werden berücksichtigt.
 */

const SPANISH_ARTICLES = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'lo']);
const GERMAN_ARTICLES = new Set([
  'der',
  'die',
  'das',
  'den',
  'dem',
  'des',
  'ein',
  'eine',
  'einen',
  'einem',
  'einer',
  'eines',
]);

const PUNCTUATION_RE = /[.,;:!?"«»„“”()\[\]{}…¡¿]/g;

export function normalizeSpaces(value) {
  return String(value ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
}

/** Normalform für den Vergleich: Kleinbuchstaben, ohne Satzzeichen, Akzente bleiben. */
export function normalizeText(value) {
  return normalizeSpaces(value)
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(PUNCTUATION_RE, ' ')
    .replace(/[-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripDiacritics(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss');
}

/**
 * Akzent-/Umlauttolerante Vergleichsformen. Liefert zusätzlich die deutsche
 * Umschreibung (ü → ue usw.), damit „fuenf“ zu „fünf“ passt.
 */
export function looseForms(text) {
  const normalized = normalizeText(text);
  const plain = stripDiacritics(normalized);
  const transliterated = stripDiacritics(
    normalized
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss'),
  );
  return [...new Set([plain, transliterated])].filter(Boolean);
}

/**
 * Zerlegt eine Übersetzung in prüfbare Varianten.
 * „Partner/in“ → Partner, Partnerin; „sein/sich befinden“ → sein, sich befinden.
 */
export function expandAliases(text) {
  const raw = normalizeSpaces(text);
  if (!raw) return [];
  const gendered = raw.match(/^(.+)\/in$/i);
  if (gendered) {
    const base = gendered[1].trim();
    return [...new Set([base, `${base}in`])];
  }
  return [...new Set(raw.split('/').map((part) => part.trim()).filter(Boolean))];
}

export function createLexicon(words) {
  const byEs = new Map();
  const byDe = new Map();
  for (const word of words || []) {
    const esKey = normalizeText(word.es);
    if (!byEs.has(esKey)) byEs.set(esKey, []);
    byEs.get(esKey).push(word);
    for (const alias of expandAliases(word.de)) {
      const deKey = normalizeText(alias);
      if (!byDe.has(deKey)) byDe.set(deKey, []);
      byDe.get(deKey).push(word);
    }
  }
  return { byEs, byDe };
}

export function getExpectedAnswer(word, direction) {
  return direction === 'es-de' ? word.de : word.es;
}

/**
 * Liefert alle akzeptierten Antworten – inklusive sinnverwandter Einträge.
 * Beispiel: Für „sein“ (DE→ES) sind sowohl „ser“ als auch „estar“ gültig.
 * Für die spanische Eingabe „tarde“ (ES→DE) sind „Nachmittag“ und „spät“ gültig.
 */
export function getAcceptedAnswers(word, direction, words, suppliedLexicon = null) {
  const lexicon = suppliedLexicon || createLexicon(words);
  const own = getExpectedAnswer(word, direction);
  const ownKey = normalizeText(own);
  let raw = [];

  if (direction === 'es-de') {
    const group = lexicon.byEs.get(normalizeText(word.es)) || [word];
    raw = group.flatMap((entry) => expandAliases(entry.de));
  } else {
    const aliases = expandAliases(word.de);
    const seenIds = new Set();
    const collected = [];
    for (const alias of aliases) {
      for (const entry of lexicon.byDe.get(normalizeText(alias)) || []) {
        if (seenIds.has(entry.id)) continue;
        seenIds.add(entry.id);
        collected.push(entry.es);
      }
    }
    raw = collected.flatMap((value) => expandAliases(value));
    raw.push(word.es);
  }

  const ownExpanded = expandAliases(own);
  const seen = new Set();
  const result = [];
  for (const value of [...ownExpanded, ...raw]) {
    const key = normalizeText(value);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  // Sicherstellen, dass die eigene erwartete Schreibweise zuerst steht.
  if (!result.some((value) => normalizeText(value) === ownKey)) result.unshift(own);
  return result;
}

function stripLeadingArticle(text, lang) {
  const tokens = text.split(' ').filter(Boolean);
  if (tokens.length < 2) return '';
  const articles = lang === 'es' ? SPANISH_ARTICLES : GERMAN_ARTICLES;
  return articles.has(tokens[0]) ? tokens.slice(1).join(' ') : '';
}

function stripReflexive(text, lang) {
  if (lang === 'de') {
    return text.startsWith('sich ') ? text.slice(5).trim() : '';
  }
  if (text.length > 3 && /(?:ar|er|ir)se$/.test(text)) {
    return text.replace(/(ar|er|ir)se$/, '$1');
  }
  return '';
}

/**
 * Erzeugt Vergleichsformen eines Textes.
 * Flags: article = Artikel wurde entfernt; reflexive = Reflexivpronomen fehlt.
 */
function buildVariants(text, lang) {
  const base = normalizeText(text);
  const variants = [];
  const seen = new Set();
  const add = (value, flags = {}) => {
    if (!value || seen.has(value)) return;
    seen.add(value);
    variants.push({ text: value, reflexive: Boolean(flags.reflexive), article: Boolean(flags.article) });
  };

  add(base);
  const withoutArticle = stripLeadingArticle(base, lang);
  if (withoutArticle) add(withoutArticle, { article: true });

  for (const candidate of [base, withoutArticle]) {
    if (!candidate) continue;
    const withoutReflexive = stripReflexive(candidate, lang);
    if (withoutReflexive) {
      add(withoutReflexive, {
        reflexive: true,
        article: candidate !== base,
      });
    }
  }
  return variants;
}

/** Optimal-String-Alignment-Distanz (Damerau-Levenshtein, Transposition = 1). */
export function damerauLevenshtein(a, b) {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const matrix = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let i = 0; i < rows; i += 1) matrix[i][0] = i;
  for (let j = 0; j < cols; j += 1) matrix[0][j] = j;
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost,
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        value = Math.min(value, matrix[i - 2][j - 2] + 1);
      }
      matrix[i][j] = value;
    }
  }
  return matrix[a.length][b.length];
}

function isAdjacentTransposition(a, b) {
  if (a.length !== b.length) return false;
  if ([...a].sort().join('') !== [...b].sort().join('')) return false;
  return damerauLevenshtein(a, b) === 1;
}

function qualifiesAsTypo(inputText, acceptedText) {
  if (!inputText || !acceptedText) return false;
  if (inputText === acceptedText) return false;
  for (const inputForm of looseForms(inputText)) {
    for (const acceptedForm of looseForms(acceptedText)) {
      if (inputForm === acceptedForm) continue;
      if (acceptedForm.length < 5 || inputForm.length < 5) {
        // Bei kurzen Wörtern nur ein vertauschtes Buchstabenpaar zulassen,
        // damit „casa“ und „caza“ (oder „perro“ und „pero“) getrennt bleiben.
        if (
          acceptedForm.length === 4 &&
          inputForm.length === 4 &&
          isAdjacentTransposition(inputForm, acceptedForm)
        ) {
          return true;
        }
        continue;
      }
      if (damerauLevenshtein(inputForm, acceptedForm) === 1) return true;
    }
  }
  return false;
}

function inputLanguageFor(direction) {
  return direction === 'es-de' ? 'de' : 'es';
}

/**
 * Prüft eine Eingabe gegen alle akzeptierten Antworten.
 *
 * @param {string} input
 * @param {object} word
 * @param {'es-de'|'de-es'} direction
 * @param {object[]} words
 * @param {{lexicon?: object, accentTolerance?: boolean, typoTolerance?: boolean}} [options]
 */
export function checkAnswer(input, word, direction, words, options = {}) {
  const {
    lexicon = null,
    accentTolerance = true,
    typoTolerance = true,
  } = options;
  const lang = inputLanguageFor(direction);
  const expected = getExpectedAnswer(word, direction);
  const accepted = getAcceptedAnswers(word, direction, words, lexicon);
  const rawInput = String(input ?? '').trim();
  const baseResult = { status: 'incorrect', input: rawInput, expected, accepted, matched: null };

  if (!rawInput) return { ...baseResult, reason: 'empty' };

  const acceptedVariants = accepted.flatMap((raw) =>
    buildVariants(raw, lang).map((variant) => ({ ...variant, raw })),
  );
  const inputVariants = buildVariants(rawInput, lang);
  if (inputVariants.length === 0) return { ...baseResult, reason: 'empty' };

  const byPriority = (candidate, best) => !best || candidate.priority < best.priority;

  // 1. Exakte Übereinstimmung (ohne Artikel, ohne Beachtung von Groß/Klein).
  let best = null;
  for (const inputVariant of inputVariants) {
    for (const acceptedVariant of acceptedVariants) {
      if (inputVariant.text !== acceptedVariant.text) continue;
      const reflexive = inputVariant.reflexive || acceptedVariant.reflexive;
      const candidate = {
        priority: reflexive ? 1 : 0,
        status: reflexive ? 'almost' : 'correct',
        reason: reflexive ? 'reflexive' : 'exact',
        matched: acceptedVariant.raw,
      };
      if (byPriority(candidate, best)) best = candidate;
    }
  }
  if (best) return { ...baseResult, ...best };

  // 2. Akzent-/Umlauttoleranz.
  if (accentTolerance) {
    for (const inputVariant of inputVariants) {
      for (const acceptedVariant of acceptedVariants) {
        if (inputVariant.text === acceptedVariant.text) continue;
        const inputLoose = looseForms(inputVariant.text);
        const acceptedLoose = looseForms(acceptedVariant.text);
        if (!inputLoose.some((value) => acceptedLoose.includes(value))) continue;
        const reflexive = inputVariant.reflexive || acceptedVariant.reflexive;
        const candidate = {
          priority: reflexive ? 2 : 1,
          status: 'almost',
          reason: reflexive ? 'reflexive' : 'accent',
          matched: acceptedVariant.raw,
        };
        if (byPriority(candidate, best)) best = candidate;
      }
    }
  }
  if (best) return { ...baseResult, ...best };

  // 3. Kleiner Tippfehler.
  if (typoTolerance) {
    for (const inputVariant of inputVariants) {
      for (const acceptedVariant of acceptedVariants) {
        if (!qualifiesAsTypo(inputVariant.text, acceptedVariant.text)) continue;
        const reflexive = inputVariant.reflexive || acceptedVariant.reflexive;
        const candidate = {
          priority: reflexive ? 4 : 3,
          status: 'almost',
          reason: reflexive ? 'reflexive' : 'typo',
          matched: acceptedVariant.raw,
        };
        if (byPriority(candidate, best)) best = candidate;
      }
    }
  }
  if (best) return { ...baseResult, ...best };

  return { ...baseResult, reason: 'mismatch' };
}

/**
 * Freundlicher Tipp für Schreibaufgaben: erster Buchstabe, Länge und Wortzahl.
 * Es werden keine weiteren Buchstaben verraten.
 */
export function buildHint(expectedText) {
  const first = expandAliases(expectedText)[0] || normalizeSpaces(expectedText);
  const rawWords = normalizeSpaces(first).split(' ').filter(Boolean);
  const words = normalizeText(first).split(' ').filter(Boolean);
  const letters = (rawWords[0] || '').replace(/[^\p{L}\p{N}]/gu, '');
  const characterCount = first.replace(/[^\p{L}\p{N}]/gu, '').length;
  const firstCharacter = letters[0] || first[0] || '';
  const parts = [`Beginnt mit „${firstCharacter}“`, `${characterCount} Zeichen`];
  if (words.length > 1) parts.push(`${words.length} Wörter`);
  return {
    first: firstCharacter,
    letterCount: characterCount,
    firstWordLength: letters.length,
    wordCount: words.length,
    text: parts.join(' · '),
  };
}
