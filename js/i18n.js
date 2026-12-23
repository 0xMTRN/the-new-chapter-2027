import { translations } from './translations.js';

const KEY = 'tnc2027-lang'; // nom sous lequel la langue est mémorisée

// Le stockage peut être bloqué : le site doit continuer à fonctionner.
function savedLanguage() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export function setLanguage(lang) {
  if (!Object.hasOwn(translations, lang)) lang = 'fr';
  const t = translations[lang];
  document.documentElement.lang = lang;

  // Textes visibles
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t[el.dataset.i18n]; });
  // Textes lus par les lecteurs d'écran
  document.querySelectorAll('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', t[el.dataset.i18nLabel]));
  // Description de la page
  document.querySelectorAll('[data-i18n-content]').forEach(el => { el.content = t[el.dataset.i18nContent]; });
  // Bouton de langue actif
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));

  try { localStorage.setItem(KEY, lang); } catch { /* choix non mémorisé */ }
}

export function initLanguage() {
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLanguage(b.dataset.lang)));
  setLanguage(savedLanguage() ?? 'fr'); // le français par défaut
}