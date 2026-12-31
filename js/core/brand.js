/**
 * SmartBox — brand mark and provider glyphs (all inline SVG, zero external assets).
 */
let logoUid = 0;

export function logoMark(size = 40, className = '') {
  const id = `sbLogo${++logoUid}`;
  const inner = `sbLogoInner${logoUid}`;
  return `<svg class="brand-mark ${className}" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#9b8cff"/><stop offset=".5" stop-color="#6a7bff"/><stop offset="1" stop-color="#2bd9f0"/>
    </linearGradient>
    <linearGradient id="${inner}" x1="10" y1="9" x2="38" y2="40" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#1c1e46"/><stop offset="1" stop-color="#090d1f"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#${id})"/>
  <rect x="4.4" y="4.4" width="39.2" height="39.2" rx="12" fill="url(#${inner})"/>
  <path d="M24 9.6c1.15 7.35 3.9 10.1 11.25 11.25C27.9 21.95 25.15 24.7 24 32.05c-1.15-7.35-3.9-10.1-11.25-11.25C20.1 19.7 22.85 16.95 24 9.6Z" fill="url(#${id})"/>
  <circle cx="34.8" cy="14.2" r="2.3" fill="#5ce1f6"/>
  <circle cx="13.2" cy="34.2" r="1.6" fill="#b3a8ff" opacity=".9"/>
  <path d="M8.6 12.2c1.2-2 3.1-3.5 5.4-4.2" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;
}

const PROVIDER_GLYPHS = {
  openai: '<path d="M12 3.2a4.2 4.2 0 0 1 4 3 4.2 4.2 0 0 1 2.3 6.9A4.2 4.2 0 0 1 15.6 20a4.2 4.2 0 0 1-7.2 0 4.2 4.2 0 0 1-2.7-6.9A4.2 4.2 0 0 1 8 6.2a4.2 4.2 0 0 1 4-3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  gemini: '<path d="M12 2.2c.7 5.9 3.9 9.1 9.8 9.8-5.9.7-9.1 3.9-9.8 9.8-.7-5.9-3.9-9.1-9.8-9.8 5.9-.7 9.1-3.9 9.8-9.8Z" fill="currentColor"/>',
  openrouter: '<circle cx="6" cy="19" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="18" cy="5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.6 19h2.9a3 3 0 0 0 3-3v-8a3 3 0 0 1 1-2.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  groq: '<path d="M13.2 2.4 4.6 13.3h5.9l-.9 8.3 8.8-11h-6l1-8.2Z" fill="currentColor"/>',
  nvidia: '<path d="M2.2 12s3.9-5.6 9.8-5.6S21.8 12 21.8 12s-3.9 5.6-9.8 5.6S2.2 12 2.2 12Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.7" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 12h7.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'
};

export function providerLogo(providerId, size = 24, className = '') {
  const glyph = PROVIDER_GLYPHS[providerId] || PROVIDER_GLYPHS.openai;
  return `<span class="provider-logo provider-logo--${providerId} ${className}" style="--logo-size:${size}px" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${glyph}</svg></span>`;
}
