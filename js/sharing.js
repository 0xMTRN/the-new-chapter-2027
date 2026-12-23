import { translations } from './translations.js';

export function initSharing() {
  const $ = id => document.getElementById(id);
  // L'adresse réelle de la page, sans paramètre d'essai : rien à écrire à la main
  const url = location.origin + location.pathname;
  const text = () => (translations[document.documentElement.lang] ?? translations.fr)['share.message'];
  const open = link => window.open(link, '_blank', 'noopener');
  const status = key => { $('share-status').dataset.i18n = key; $('share-status').textContent = translations[document.documentElement.lang][key]; };

  $('share-whatsapp').addEventListener('click', () => open(`https://wa.me/?text=${encodeURIComponent(`${text()} ${url}`)}`));
  $('share-facebook').addEventListener('click', () => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`));
  $('share-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(url); status('share.copied'); }
    catch { status('share.error'); }
  });

  // Menu natif : seulement si l'appareil le propose
  if (navigator.share) {
    $('share-native').hidden = false;
    $('share-native').addEventListener('click', async () => {
      try { await navigator.share({ title: 'THE NEW CHAPTER 2027', text: text(), url }); }
      catch (error) { if (error.name !== 'AbortError') status('share.error'); }
    });
  }
}