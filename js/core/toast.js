/** SmartBox — lightweight toast notifications. */
import { icon } from './icons.js';
import { t } from '../i18n.js';

const ICONS = { success: 'checkCircle', error: 'alert', warning: 'alert', info: 'info' };
const MAX_VISIBLE = 4;
const EXIT_MS = 240;

let region = null;

function ensureRegion() {
  if (region && region.isConnected) return region;
  region = document.querySelector('.toast-region');
  if (!region) {
    region = document.createElement('div');
    region.className = 'toast-region';
    document.body.appendChild(region);
  }
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'false');
  return region;
}

export function toast(message, { type = 'info', title = '', duration = 3800 } = {}) {
  const host = ensureRegion();
  const kind = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';

  while (host.children.length >= MAX_VISIBLE) {
    host.firstElementChild?.remove();
  }

  const el = document.createElement('div');
  el.className = `toast toast--${kind}`;
  el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  el.dataset.toast = kind;

  const iconEl = document.createElement('span');
  iconEl.className = 'toast__icon';
  iconEl.innerHTML = icon(ICONS[kind], '', 18);

  const body = document.createElement('div');
  body.className = 'toast__body';
  if (title) {
    const titleEl = document.createElement('p');
    titleEl.className = 'toast__title';
    titleEl.textContent = title;
    body.appendChild(titleEl);
  }
  const msg = document.createElement('p');
  msg.className = 'toast__msg';
  msg.textContent = String(message ?? '');
  body.appendChild(msg);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'toast__close';
  close.setAttribute('aria-label', t('common.close'));
  close.innerHTML = icon('close', '', 14);

  el.append(iconEl, body, close);
  host.appendChild(el);

  let remaining = duration;
  let timer = null;
  let startedAt = 0;
  let dismissed = false;

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(timer);
    el.classList.remove('is-visible');
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), EXIT_MS);
  };

  const schedule = () => {
    if (!duration || duration <= 0) return;
    startedAt = Date.now();
    timer = setTimeout(dismiss, remaining);
  };

  close.addEventListener('click', dismiss);
  el.addEventListener('mouseenter', () => {
    if (dismissed || !duration) return;
    clearTimeout(timer);
    remaining = Math.max(900, remaining - (Date.now() - startedAt));
  });
  el.addEventListener('mouseleave', schedule);
  el.addEventListener('focusin', () => {
    if (dismissed || !duration) return;
    clearTimeout(timer);
    remaining = Math.max(900, remaining - (Date.now() - startedAt));
  });
  el.addEventListener('focusout', schedule);

  if (duration && duration > 0) el.style.setProperty('--toast-duration', `${duration}ms`);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add('is-visible'));
  });
  schedule();
  return { dismiss, el };
}
