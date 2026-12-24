import { setLanguage } from './i18n.js';

const FILES = ['launch1', 'launch2', 'boom1', 'boom2', 'boom3', 'crackle1', 'crackle2'];
const buffers = {};
let context, master, effects, loading;
let effectsOn = false; // aucun son sans action du visiteur

// Créé au premier appui, comme l'exigent les navigateurs mobiles
function unlock() {
  if (!context) {
    context = new (window.AudioContext || window.webkitAudioContext)();
    master = context.createGain();
    effects = context.createGain();
    effects.connect(master).connect(context.destination);
  }
  return context.resume();
}

function loadEffects() {
  loading ??= Promise.all(FILES.map(async name => {
    const response = await fetch(`assets/audio/${name}.mp3`);
    if (!response.ok) throw new Error(name);
    buffers[name] = await context.decodeAudioData(await response.arrayBuffer());
  })).catch(error => { loading = null; throw error; });
  return loading;
}

// Joue une variante au hasard : 'launch', 'boom' ou 'crackle'
export function playEffect(type, delay = 0) {
  if (!effectsOn) return;
  const choices = FILES.filter(name => name.startsWith(type) && buffers[name]);
  if (!choices.length) return;
  const source = context.createBufferSource();
  source.buffer = buffers[choices[Math.floor(Math.random() * choices.length)]];
  source.playbackRate.value = .9 + Math.random() * .2;
  source.connect(effects);
  source.start(context.currentTime + delay);
}

export function initAudio() {
  const style = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/audio.css' });
  document.head.append(style);

  const box = document.createElement('div');
  box.className = 'sound';
  box.innerHTML = `
    <div id="sound-panel" hidden>
      <label><span data-i18n="sound.master"></span><input type="range" id="vol-master" min="0" max="100" value="80"></label>
      <button type="button" id="music-toggle" data-i18n="music.play"></button>
      <label><span data-i18n="sound.music"></span><input type="range" id="vol-music" min="0" max="100" value="55"></label>
      <button type="button" id="effects-toggle" aria-pressed="false" data-i18n="effects.on"></button>
      <label><span data-i18n="sound.effects"></span><input type="range" id="vol-effects" min="0" max="100" value="70"></label>
      <p id="sound-status" role="status"></p>
    </div>
    <button type="button" id="sound-open" aria-expanded="false" aria-controls="sound-panel" data-i18n="sound.open"></button>`;
  document.body.append(box);

  const $ = id => document.getElementById(id);
  const refresh = () => setLanguage(document.documentElement.lang);
  const label = (id, key) => { $(id).dataset.i18n = key; refresh(); };
  const volume = id => $(id).value / 100;

  const music = new Audio('assets/audio/celebration.mp3');
  music.loop = true;
  music.preload = 'none';
  let musicGain;

  function applyVolumes() {
    if (!context) return;
    master.gain.setTargetAtTime(volume('vol-master'), context.currentTime, .1);
    effects.gain.setTargetAtTime(volume('vol-effects'), context.currentTime, .1);
    musicGain?.gain.setTargetAtTime(volume('vol-music'), context.currentTime, .1);
  }
  box.addEventListener('input', applyVolumes);

  $('sound-open').addEventListener('click', () => {
    const panel = $('sound-panel');
    panel.hidden = !panel.hidden;
    $('sound-open').setAttribute('aria-expanded', String(!panel.hidden));
  });

  async function startMusic() {
    try {
      const ready = unlock();
      if (!musicGain) {
        musicGain = context.createGain();
        musicGain.gain.value = 0; // fondu d'entrée
        context.createMediaElementSource(music).connect(musicGain).connect(master);
      }
      const playing = music.play();
      applyVolumes();
      await Promise.all([ready, playing]);
    } catch { label('sound-status', 'sound.error'); }
  }
  let chosen = false; // le visiteur a-t-il déjà fait son propre réglage ?
  $('music-toggle').addEventListener('click', () => {
    chosen = true;
    if (music.paused) startMusic(); else music.pause();
  });
  music.addEventListener('play', () => label('music-toggle', 'music.pause'));
  music.addEventListener('pause', () => label('music-toggle', 'music.play'));

  async function setEffects(on) {
    effectsOn = on;
    $('effects-toggle').setAttribute('aria-pressed', String(effectsOn));
    label('effects-toggle', effectsOn ? 'effects.off' : 'effects.on');
    if (!effectsOn) return effects?.disconnect();
    try {
      await unlock();
      effects.connect(master);
      applyVolumes();
      await loadEffects();
    } catch { label('sound-status', 'sound.error'); }
  }
  $('effects-toggle').addEventListener('click', () => { chosen = true; setEffects(!effectsOn); });

  // Le clic sur « Entrer » autorise le navigateur à lancer le son
  const enter = $('enter');
  const hint = document.createElement('p');
  hint.dataset.i18n = 'sound.hint';
  enter.after(hint);
  enter.addEventListener('click', () => {
    if (chosen) return;
    startMusic();
    setEffects(true);
  });

  // Silence quand l'onglet est masqué
  let resume = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resume = !music.paused; music.pause(); context?.suspend(); }
    else { context?.resume(); if (resume) startMusic(); }
  });
  refresh();
}
