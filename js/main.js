import { initLanguage, setLanguage } from './i18n.js';
import { createSky } from './particles.js';
import { startCountdown } from './countdown.js';
import { prepareReveal } from './reveal.js';
import { initStory } from './story.js';
import { initSharing } from './sharing.js';
import { initAudio } from './audio.js';

initStory();
initSharing();
initAudio();

initLanguage();
const sky = createSky(document.getElementById('sky'));
const intro = document.getElementById('intro');
const experience = document.getElementById('experience');
const enter = document.getElementById('enter');

enter.addEventListener('click', () => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  enter.disabled = true;
  intro.classList.add('leaving');
  if (!calm) sky.warp(1100);
  setTimeout(() => {
    intro.hidden = true;
    experience.hidden = false;
    document.getElementById('story').hidden = false;
    experience.querySelector('h2').focus();
  }, calm ? 0 : 1100);
});

// Compte à rebours
startCountdown(
  time => {
    for (const unit of ['days', 'hours', 'minutes', 'seconds']) {
      document.getElementById(unit).textContent = String(time[unit]).padStart(2, '0');
    }
  },
  () => {
    document.getElementById('countdown').hidden = true;
    document.getElementById('count-title').dataset.i18n = 'count.done';
    setLanguage(document.documentElement.lang);
    prepareReveal(experience, document.getElementById('count-title'));
  }
);
