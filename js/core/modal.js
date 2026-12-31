/** SmartBox — accessible modal dialog + confirm helper. */
import { icon } from './icons.js';
import { t } from '../i18n.js';

let active = null;
let idCounter = 0;

function focusableIn(container) {
  return [...container.querySelectorAll(
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter((el) => el.offsetParent !== null || el === document.activeElement);
}

export function closeModal() {
  if (active) active.close();
}

export function isModalOpen() {
  return Boolean(active);
}

/**
 * Opens a glass dialog. `body` may be an HTML string or a DOM node.
 * Returns { el, body, close }.
 */
export function openModal({ title = '', body = '', size = 'md', className = '', onClose = null, dismissible = true } = {}) {
  if (active) active.close(true);

  const id = ++idCounter;
  const titleId = `modalTitle${id}`;
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const dialog = document.createElement('div');
  dialog.className = `modal ${size === 'lg' ? 'modal--lg' : size === 'sm' ? 'modal--sm' : ''} ${className}`.trim();
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  if (title) dialog.setAttribute('aria-labelledby', titleId);
  dialog.tabIndex = -1;

  const header = document.createElement('div');
  header.className = 'modal__header';
  const heading = document.createElement('h2');
  heading.className = 'modal__title';
  heading.id = titleId;
  heading.textContent = title;
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'icon-btn modal__close';
  closeBtn.setAttribute('aria-label', t('common.close'));
  closeBtn.innerHTML = icon('close', '', 18);
  header.append(heading, closeBtn);

  const bodyEl = document.createElement('div');
  bodyEl.className = 'modal__body';
  if (body instanceof Node) bodyEl.appendChild(body);
  else bodyEl.innerHTML = body;

  dialog.append(header, bodyEl);
  backdrop.appendChild(dialog);

  let closed = false;
  const instance = { el: backdrop, dialog, body: bodyEl, close };

  const onKeydown = (event) => {
    if (event.key === 'Escape') {
      if (dismissible) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
      return;
    }
    if (event.key !== 'Tab') return;
    const items = focusableIn(dialog);
    if (!items.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const current = document.activeElement;
    if (event.shiftKey) {
      if (current === first || !dialog.contains(current)) {
        event.preventDefault();
        last.focus();
      }
    } else if (current === last || !dialog.contains(current)) {
      event.preventDefault();
      first.focus();
    }
  };

  const onBackdrop = (event) => {
    if (event.target === backdrop && dismissible) close();
  };

  function close(silent = false) {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKeydown, true);
    backdrop.removeEventListener('mousedown', onBackdrop);
    backdrop.classList.remove('is-open');
    const current = active === instance;
    if (current) active = null;
    if (!active) document.body.classList.remove('has-modal');
    if (backdrop._onCloseTimer) clearTimeout(backdrop._onCloseTimer);
    backdrop._onCloseTimer = setTimeout(() => backdrop.remove(), silent ? 0 : 220);
    if (previousFocus && previousFocus.isConnected && !silent) {
      requestAnimationFrame(() => previousFocus.focus({ preventScroll: true }));
    }
    if (!silent) {
      try {
        onClose?.();
      } catch (error) {
        console.error('[SmartBox] modal onClose failed', error);
      }
    }
  }

  closeBtn.addEventListener('click', () => close());
  backdrop.addEventListener('mousedown', onBackdrop);
  document.addEventListener('keydown', onKeydown, true);

  active = instance;
  document.body.appendChild(backdrop);
  document.body.classList.add('has-modal');

  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    if (!dialog.contains(document.activeElement)) {
      const target = focusableIn(bodyEl)[0] || focusableIn(dialog).find((el) => el !== closeBtn) || dialog;
      target.focus({ preventScroll: true });
    }
  });

  return instance;
}

/**
 * Promise-based confirmation dialog. `message` is rendered as plain text.
 * Resolves true when confirmed, false on cancel / Escape / backdrop click.
 */
export function confirmDialog({
  title,
  message = '',
  confirmLabel = t('common.confirm'),
  cancelLabel = t('common.cancel'),
  tone = 'danger',
  iconName = null
}) {
  return new Promise((resolve) => {
    let settled = false;
    const body = document.createElement('div');
    body.className = 'confirm';

    const text = document.createElement('p');
    text.className = 'confirm__message';
    text.textContent = message;
    body.appendChild(text);

    const actions = document.createElement('div');
    actions.className = 'confirm__actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn--ghost';
    cancelBtn.dataset.confirm = 'cancel';
    cancelBtn.textContent = cancelLabel;

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = `btn ${tone === 'danger' ? 'btn--danger' : 'btn--primary'}`;
    confirmBtn.dataset.confirm = 'ok';
    confirmBtn.innerHTML = icon(iconName || (tone === 'danger' ? 'trash' : 'check'), '', 16) + `<span>${confirmLabel}</span>`;

    actions.append(cancelBtn, confirmBtn);
    body.appendChild(actions);

    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    const modal = openModal({
      title,
      body,
      size: 'sm',
      className: 'modal--confirm',
      onClose: () => finish(false)
    });

    cancelBtn.addEventListener('click', () => {
      finish(false);
      modal.close();
    });
    confirmBtn.addEventListener('click', () => {
      finish(true);
      modal.close();
    });
    requestAnimationFrame(() => cancelBtn.focus({ preventScroll: true }));
  });
}
