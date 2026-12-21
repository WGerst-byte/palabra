/**
 * Kleine, sichere UI-Bausteine. Dynamische Texte werden grundsätzlich über
 * escapeHtml() eingesetzt; Icons und statisches Markup sind vertrauenswürdig.
 */

import { formatDateDe, relativeDayLabel } from './core/dates.js';
import { getStatus } from './core/srs.js';
import { getTopicByName, TOPICS } from './data.js';
import { icon, topicIcon, topicTone } from './icons.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatNumber(value) {
  return new Intl.NumberFormat('de-DE').format(Number(value) || 0);
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  if (total < 60) return `${total} Sek.`;
  const minutes = Math.round(total / 60);
  if (minutes < 60) return `${minutes} Min.`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} Std. ${rest} Min.` : `${hours} Std.`;
}

export function formatStudyTime(seconds) {
  const total = Math.max(0, Number(seconds) || 0);
  if (total < 60) return 'unter 1 Min.';
  return formatDuration(total);
}

export function formatDate(dateKey, options = {}) {
  try {
    return formatDateDe(dateKey, options);
  } catch {
    return dateKey;
  }
}

export function relativeDate(dateKey, today) {
  try {
    return relativeDayLabel(dateKey, today);
  } catch {
    return dateKey;
  }
}

export function wordCountLabel(count) {
  return `${formatNumber(count)} ${Number(count) === 1 ? 'Wort' : 'Wörter'}`;
}

export function cardCountLabel(count) {
  return `${formatNumber(count)} ${Number(count) === 1 ? 'Karte' : 'Karten'}`;
}

export function statusMeta(statusOrReview) {
  const status = typeof statusOrReview === 'string' ? statusOrReview : getStatus(statusOrReview);
  return (
    {
      new: { label: 'Neu', tone: 'new', icon: 'sparkles' },
      learning: { label: 'Im Lernen', tone: 'learning', icon: 'rotate' },
      solid: { label: 'Gefestigt', tone: 'solid', icon: 'check' },
      mastered: { label: 'Gemeistert', tone: 'mastered', icon: 'star' },
    }[status] || { label: 'Neu', tone: 'new', icon: 'sparkles' }
  );
}

export function statusBadge(reviewOrStatus) {
  const status = typeof reviewOrStatus === 'string' ? reviewOrStatus : getStatus(reviewOrStatus);
  const meta = statusMeta(status);
  return `<span class="badge status-badge status-${meta.tone}">${icon(meta.icon, { size: 13 })}${escapeHtml(meta.label)}</span>`;
}

export function topicPill(topicName, { size = 'sm', interactive = false } = {}) {
  const topic = getTopicByName(topicName);
  const tone = topic.id === 'custom' ? 5 : topicTone(topic.id);
  const glyph = topic.id === 'custom' ? 'sparkles' : topicIcon(topic.id);
  return `<span class="topic-pill topic-pill--${size} tone-${tone}" data-topic-tone="${tone}">${icon(glyph, { size: size === 'sm' ? 13 : 15 })}<span>${escapeHtml(topicName || 'Eigene Wörter')}</span></span>`;
}

export function ringSvg({ percent = 0, size = 116, stroke = 9, label = '', className = '' } = {}) {
  const value = Math.max(0, Math.min(100, Number(percent) || 0));
  const radius = (100 - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);
  return `<svg class="ring ${className}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${escapeHtml(label || `${value} Prozent`)}">
    <circle cx="50" cy="50" r="${radius}" fill="none" stroke="var(--ring-track)" stroke-width="${stroke}"/>
    <circle cx="50" cy="50" r="${radius}" fill="none" stroke="var(--ring-value)" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" transform="rotate(-90 50 50)"/>
    <text x="50" y="50" text-anchor="middle" dominant-baseline="central" class="ring-value">${value}<tspan class="ring-percent">%</tspan></text>
  </svg>`;
}

export function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Hebt das erste ganzzahlige Vorkommen des Lemmas im Satz hervor (falls vorhanden). */
export function highlightTerm(text, term) {
  const raw = String(text ?? '');
  const target = String(term ?? '').trim();
  if (!target) return escapeHtml(raw);
  let match = null;
  try {
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(target)}(?![\\p{L}\\p{N}])`, 'iu');
    match = regex.exec(raw);
  } catch {
    match = null;
  }
  if (!match) return escapeHtml(raw);
  return `${escapeHtml(raw.slice(0, match.index))}<mark class="term-mark">${escapeHtml(match[0])}</mark>${escapeHtml(raw.slice(match.index + match[0].length))}`;
}

export function exampleBlock(word, { audio = false } = {}) {
  if (!word.exampleEs && !word.exampleDe) {
    return `<div class="example-box example-box--empty">
      <p class="example-empty">Für dieses eigene Wort ist noch kein Beispielsatz hinterlegt. Du kannst ihn beim nächsten CSV-Import ergänzen.</p>
    </div>`;
  }
  return `<div class="example-box">
    <div class="example-box__head">
      <span class="eyebrow">${icon('message', { size: 14 })} Im Satz</span>
      ${audio ? audioButton(word.exampleEs, { label: 'Beispielsatz anhören', small: true }) : ''}
    </div>
    <p class="example-es" lang="es">${highlightTerm(word.exampleEs, word.es)}</p>
    <p class="example-de">${escapeHtml(word.exampleDe)}</p>
  </div>`;
}

/**
 * Audio-Button: nutzt die lokale Browser-Sprachsynthese. Der Klick wird zentral
 * in app.js über [data-speak] behandelt.
 */
export function audioButton(text, { label = 'Spanisch anhören', small = false, className = '' } = {}) {
  const safeText = escapeHtml(text);
  return `<button type="button" class="audio-btn ${small ? 'audio-btn--small' : ''} ${className}" data-speak="${safeText}" aria-label="${escapeHtml(label)}: ${safeText}" title="${escapeHtml(label)}">${icon('volume', { size: small ? 15 : 18 })}</button>`;
}

export function keyHint(key) {
  return `<kbd class="kbd">${escapeHtml(key)}</kbd>`;
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 11) return { de: 'Guten Morgen', es: 'Buenos días' };
  if (hour < 18) return { de: 'Guten Tag', es: 'Buenas tardes' };
  return { de: 'Guten Abend', es: 'Buenas noches' };
}

export function todayLabel(dateKey) {
  try {
    const formatted = formatDateDe(dateKey, { weekday: true });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  } catch {
    return dateKey;
  }
}

export function topicOptions(words, selected = '') {
  const names = [...new Set(words.map((word) => word.topic))];
  const known = TOPICS.map((topic) => topic.name).filter((name) => names.includes(name));
  const unknown = names.filter((name) => !known.includes(name)).sort((a, b) => a.localeCompare(b, 'de'));
  return [...known, ...unknown]
    .map(
      (name) =>
        `<option value="${escapeHtml(name)}" ${name === selected ? 'selected' : ''}>${escapeHtml(name)}</option>`,
    )
    .join('');
}

export function emptyState({ iconName = 'sparkles', title, text = '', action = '' }) {
  return `<div class="empty-state">
    <div class="empty-state__icon">${icon(iconName, { size: 28 })}</div>
    <h2>${escapeHtml(title)}</h2>
    ${text ? `<p>${escapeHtml(text)}</p>` : ''}
    ${action}
  </div>`;
}

export function topicLabel(topicName) {
  return getTopicByName(topicName);
}

export function clampPercent(value) {
  return Math.max(0, Math.min(100, Number(value) || 0));
}
