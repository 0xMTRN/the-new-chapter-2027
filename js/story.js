import { content } from './content.js';
import { setLanguage } from './i18n.js';

export function initStory() {
  const $ = id => document.getElementById(id);
  let current = -1;

  const paragraph = text => Object.assign(document.createElement('p'), { textContent: text });

  function render() {
    const t = content[document.documentElement.lang] ?? content.fr;
    $('story-text').replaceChildren(...t.story.map(paragraph));
    if (current >= 0) $('message').textContent = t.messages[current];
    $('quotes').replaceChildren(...t.quotes.map(([theme, text]) => {
      const figure = document.createElement('figure');
      figure.append(
        Object.assign(document.createElement('blockquote'), { textContent: text }),
        Object.assign(document.createElement('figcaption'), { textContent: theme })
      );
      return figure;
    }));
  }

  $('reveal-message').addEventListener('click', () => {
    const t = content[document.documentElement.lang] ?? content.fr;
    let next;
    do next = Math.floor(Math.random() * t.messages.length); while (next === current);
    current = next;
    const box = $('message');
    box.textContent = t.messages[current];
    box.classList.remove('show');
    void box.offsetWidth; // relance l'animation
    box.classList.add('show');
    $('reveal-message').dataset.i18n = 'msg.another';
    setLanguage(document.documentElement.lang); // traduit le nouveau libellé
  });

  // Redessine quand la langue change
  new MutationObserver(render).observe(document.documentElement, { attributeFilter: ['lang'] });
  render();
}