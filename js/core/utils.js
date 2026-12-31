/**
 * SmartBox — shared utilities
 * Pure helpers: escaping, safe lightweight Markdown, clipboard, downloads.
 */
import { t } from '../i18n.js';
import { icon } from './icons.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export function uid(prefix = 'id') {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${random}`;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number(value) || 0));
}

export function debounce(fn, wait = 200) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function escapeHTML(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Remove Markdown syntax and collapse whitespace (used for titles, previews, search). */
export function stripMarkdown(value = '') {
  return String(value)
    .replace(/```[\s\S]*?(?:```|$)/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_~>#|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncate(value = '', max = 48) {
  const text = String(value);
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

export function deriveTitle(text, fallback = '') {
  const clean = stripMarkdown(text);
  return truncate(clean || fallback, 46);
}

function renderCodeBlock(code, language) {
  const lang = String(language || 'code').toLowerCase().replace(/[^a-z0-9+#.-]/g, '') || 'code';
  return (
    '<div class="code-block" dir="ltr">' +
    '<div class="code-head">' +
    `<span class="code-lang">${escapeHTML(lang)}</span>` +
    `<button type="button" class="code-copy" data-copy-code aria-label="${escapeHTML(t('common.copyCode'))}">` +
    `${icon('copy', '', 14)}<span>${escapeHTML(t('common.copy'))}</span></button>` +
    '</div>' +
    `<pre><code>${escapeHTML(code)}</code></pre>` +
    '</div>'
  );
}

function inlineFormat(raw) {
  let s = raw;
  // Markdown links (http/https only — never javascript:).
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_m, label, url) => {
    return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/__([^_\n]+)__/g, '<strong>$1</strong>');
  s = s.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  return s;
}

/**
 * Small, dependency-free Markdown renderer.
 * Supports fenced code, inline code, headings, bold/italic, lists, quotes, links and dividers.
 * All raw HTML is escaped first, so model output can never inject markup.
 */
export function renderMarkdown(input = '') {
  const blocks = [];
  const inlines = [];
  let source = String(input).replace(/\r\n?/g, '\n');

  // Extract fenced code blocks (an unclosed fence streams gracefully to the end).
  source = source.replace(/```([\w+#.-]*)[ \t]*\n?([\s\S]*?)(?:```|$)/g, (_match, lang, code) => {
    const index = blocks.length;
    blocks.push(renderCodeBlock(code.replace(/\n+$/, ''), lang || 'code'));
    return `\u0000B${index}\u0000`;
  });

  // Protect inline code before escaping/formatting.
  source = source.replace(/`([^`\n]+)`/g, (_match, code) => {
    const index = inlines.length;
    inlines.push(escapeHTML(code));
    return `\u0000I${index}\u0000`;
  });

  const escaped = escapeHTML(source);
  const lines = escaped.split('\n');
  const out = [];
  let paragraph = [];
  let listType = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    out.push(`<p>${paragraph.map(inlineFormat).join('<br>')}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (!listType) return;
    out.push(`</${listType}>`);
    listType = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const blockToken = line.match(/^\u0000B(\d+)\u0000$/);
    if (blockToken) {
      flushParagraph();
      closeList();
      out.push(`\u0000B${blockToken[1]}\u0000`);
      continue;
    }
    if (!line) {
      flushParagraph();
      closeList();
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = Math.min(6, heading[1].length + 1);
      out.push(`<h${level}>${inlineFormat(heading[2])}</h${level}>`);
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushParagraph();
      closeList();
      out.push('<hr>');
      continue;
    }
    const quote = line.match(/^&gt;\s?(.*)$/);
    if (quote) {
      flushParagraph();
      closeList();
      out.push(`<blockquote>${inlineFormat(quote[1])}</blockquote>`);
      continue;
    }
    const unordered = line.match(/^[-*•]\s+(.+)$/);
    const ordered = line.match(/^(\d+)[.)]\s+(.+)$/);
    if (unordered || ordered) {
      flushParagraph();
      const wanted = unordered ? 'ul' : 'ol';
      if (listType !== wanted) {
        closeList();
        out.push(`<${wanted}>`);
        listType = wanted;
      }
      out.push(`<li>${inlineFormat(unordered ? unordered[1] : ordered[2])}</li>`);
      continue;
    }
    closeList();
    paragraph.push(line);
  }
  flushParagraph();
  closeList();

  let html = out.join('\n');
  html = html.replace(/\u0000B(\d+)\u0000/g, (_match, index) => blocks[Number(index)] || '');
  html = html.replace(/\u0000I(\d+)\u0000/g, (_match, index) => {
    return `<code dir="ltr">${inlines[Number(index)] || ''}</code>`;
  });
  return html;
}

export async function copyText(text) {
  const value = String(text ?? '');
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch (_error) {
    // Fall through to the native bridge and then to the legacy approach (e.g. non-secure contexts).
  }
  const native = getNativeBridge();
  if (native && typeof native.copyToClipboard === 'function') {
    try {
      native.copyToClipboard(value);
      return true;
    } catch (_error) {
      // Fall through.
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;inset-inline-start:-9999px;opacity:0;';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch (_error) {
    return false;
  }
}

/** Native Android wrapper, when SmartBox runs inside the SmartBox app shell. */
export function getNativeBridge() {
  const native = typeof window !== 'undefined' ? window.SmartBoxNative : null;
  return native && typeof native === 'object' ? native : null;
}

export function downloadFile(filename, content, mime = 'application/json') {
  // Inside the Android app the WebView cannot follow blob: downloads, so the
  // file is handed to the native bridge (saved to the device Downloads folder).
  const native = getNativeBridge();
  if (native && typeof native.saveFile === 'function') {
    try {
      native.saveFile(filename, String(content), mime);
      return 'native';
    } catch (_error) {
      // Fall through to the browser download.
    }
  }
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'browser';
}

export function safeJsonParse(value, fallback = null) {
  try {
    return JSON.parse(value);
  } catch (_error) {
    return fallback;
  }
}

/** Convert Latin digits to Persian digits for display. */
export function toPersianDigits(value) {
  const map = '۰۱۲۳۴۵۶۷۸۹';
  return String(value).replace(/\d/g, (digit) => map[Number(digit)]);
}
