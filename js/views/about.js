/**
 * SmartBox — About view.
 * Product story, live stats from the registry, supported providers, stack, FAQ and CTAs.
 */
import { t, localize, formatNumber } from '../i18n.js';
import * as store from '../store.js';
import { providers, totalModelCount } from '../providers/registry.js';
import { icon } from '../core/icons.js';
import { logoMark, providerLogo } from '../core/brand.js';
import { escapeHTML } from '../core/utils.js';
import { toast } from '../core/toast.js';

export const APP_VERSION = '0.1.0';
const MODULE_COUNT = 22;

export function createAboutView(app) {
  let root = null;

  function statsHtml() {
    const stats = [
      { icon: 'layers', label: t('about.statProviders'), value: formatNumber(providers.length), tone: 'violet' },
      { icon: 'sparkles', label: t('about.statModels'), value: formatNumber(totalModelCount()), tone: 'cyan' },
      { icon: 'code', label: t('about.statDeps'), value: t('about.statDepsValue'), tone: 'emerald' },
      { icon: 'globe', label: t('about.statLangs'), value: formatNumber(2), tone: 'amber' },
      { icon: 'database', label: t('about.statFiles'), value: formatNumber(MODULE_COUNT), tone: 'violet' }
    ];
    return stats.map((stat) => `<div class="stat-card glass stat-card--${stat.tone}">
      <span class="stat-card__icon">${icon(stat.icon, '', 19)}</span>
      <div class="stat-card__text"><span class="stat-card__label">${escapeHTML(stat.label)}</span><strong class="stat-card__value">${escapeHTML(stat.value)}</strong></div>
    </div>`).join('');
  }

  function pillarsHtml() {
    const pillars = [
      { icon: 'shield', title: t('about.pillar1Title'), text: t('about.pillar1Text') },
      { icon: 'plug', title: t('about.pillar2Title'), text: t('about.pillar2Text') },
      { icon: 'globe', title: t('about.pillar3Title'), text: t('about.pillar3Text') }
    ];
    return pillars.map((pillar) => `<article class="pillar-card glass">
      <span class="section-icon">${icon(pillar.icon, '', 19)}</span>
      <h3>${escapeHTML(pillar.title)}</h3>
      <p>${escapeHTML(pillar.text)}</p>
    </article>`).join('');
  }

  function providerRowsHtml() {
    return providers.map((provider) => {
      const hasKey = store.hasApiKey(provider.id);
      return `<article class="supported-provider glass">
        <span class="supported-provider__logo" aria-hidden="true">${providerLogo(provider.id, 24)}</span>
        <div class="supported-provider__body">
          <div class="supported-provider__title">
            <strong dir="ltr">${escapeHTML(provider.name)}</strong>
            <span class="badge ${hasKey ? 'badge--success' : 'badge--muted'}">${icon(hasKey ? 'key' : 'lock', '', 11)}<span>${escapeHTML(hasKey ? t('picker.keySaved') : t('picker.keyMissing'))}</span></span>
          </div>
          <p>${escapeHTML(localize(provider.desc))}</p>
          <div class="supported-provider__meta">
            <code dir="ltr">${escapeHTML(provider.endpoint)}</code>
            <span class="dot-sep" aria-hidden="true">·</span>
            <span>${escapeHTML(formatNumber(provider.models.length))} ${escapeHTML(t('models.modelsHeading'))}</span>
          </div>
        </div>
        <button type="button" class="btn btn--ghost btn--sm" data-action="chat-provider" data-provider="${provider.id}">${icon('chat', '', 15)}<span>${escapeHTML(t('models.useModel'))}</span></button>
      </article>`;
    }).join('');
  }

  function stackHtml() {
    const stack = [
      { icon: 'code', label: t('about.stack1') },
      { icon: 'palette', label: t('about.stack2') },
      { icon: 'layers', label: t('about.stack3') },
      { icon: 'zap', label: t('about.stack4') },
      { icon: 'database', label: t('about.stack5') }
    ];
    return stack.map((item) => `<span class="stack-chip">${icon(item.icon, '', 15)}<span dir="ltr">${escapeHTML(item.label)}</span></span>`).join('');
  }

  function faqHtml() {
    const items = [1, 2, 3, 4].map((i) => `<details class="faq-item glass"${i === 1 ? ' open' : ''}>
      <summary>
        <span class="faq-item__q">${escapeHTML(t(`about.faq${i}Q`))}</span>
        <span class="faq-item__chevron" aria-hidden="true">${icon('chevronDown', '', 16)}</span>
      </summary>
      <div class="faq-item__a"><p>${escapeHTML(t(`about.faq${i}A`))}</p></div>
    </details>`).join('');
    return items;
  }

  function render() {
    if (!root) return;
    root.innerHTML = `<div class="page about-page">
      <section class="about-hero glass">
        <div class="about-hero__glow" aria-hidden="true"></div>
        <div class="about-hero__mark">${logoMark(64)}</div>
        <div class="about-hero__copy">
          <div class="about-hero__eyebrow">
            <span class="brand-pill brand-pill--sm"><span class="brand-pill__name">SmartBox</span></span>
            <span class="version-pill" dir="ltr">v${escapeHTML(APP_VERSION)}</span>
          </div>
          <h2 class="about-hero__title"><span class="grad-text">${escapeHTML(t('about.heroTitle'))}</span></h2>
          <p class="about-hero__text">${escapeHTML(t('about.heroText'))}</p>
          <div class="about-hero__actions">
            <button type="button" class="btn btn--primary" data-action="start-chat">${icon('plus', '', 16)}<span>${escapeHTML(t('about.ctaChat'))}</span></button>
            <button type="button" class="btn btn--ghost" data-action="browse-models">${icon('layers', '', 16)}<span>${escapeHTML(t('about.ctaModels'))}</span></button>
            <button type="button" class="btn btn--ghost" data-action="check-updates">${icon('refresh', '', 16)}<span>${escapeHTML(t('about.checkUpdates'))}</span></button>
          </div>
        </div>
      </section>

      <div class="stat-grid stat-grid--about">${statsHtml()}</div>

      <div class="pillars-grid">${pillarsHtml()}</div>

      <section class="about-section">
        <div class="section-heading">
          <h3>${icon('plug', '', 18)}<span>${escapeHTML(t('about.providersTitle'))}</span></h3>
          <p>${escapeHTML(t('about.providersDesc'))}</p>
        </div>
        <div class="supported-list">${providerRowsHtml()}</div>
      </section>

      <section class="about-stack glass">
        <div class="about-stack__intro">
          <span class="section-icon">${icon('code', '', 19)}</span>
          <div><h3>${escapeHTML(t('about.stackTitle'))}</h3><p>${escapeHTML(t('about.stackDesc'))}</p></div>
        </div>
        <div class="stack-chips">${stackHtml()}</div>
      </section>

      <section class="about-section">
        <div class="section-heading">
          <h3>${icon('info', '', 18)}<span>${escapeHTML(t('about.faqTitle'))}</span></h3>
        </div>
        <div class="faq-list">${faqHtml()}</div>
      </section>

      <footer class="about-footer">
        <span>${icon('sparkles', '', 14)}<span>${escapeHTML(t('about.footer'))}</span></span>
        <span class="about-footer__version" dir="ltr">SmartBox v${escapeHTML(APP_VERSION)}</span>
      </footer>
    </div>`;
  }

  function onClick(event) {
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');

    if (action === 'start-chat') {
      app.requestNewChat();
    } else if (action === 'browse-models') {
      app.navigate('models');
    } else if (action === 'check-updates') {
      toast(t('about.upToDate', { version: APP_VERSION }), { type: 'success' });
    } else if (action === 'chat-provider') {
      const providerId = actionBtn.getAttribute('data-provider');
      const provider = providers.find((item) => item.id === providerId);
      if (provider) app.startChatWith(provider.id, provider.defaultModel.id);
    }
  }

  function mount(container) {
    root = container;
    root.addEventListener('click', onClick);
    render();
  }

  function unmount() {
    if (!root) return;
    root.removeEventListener('click', onClick);
    root = null;
  }

  function refresh() {
    if (root) render();
  }

  return { mount, unmount, refresh };
}
