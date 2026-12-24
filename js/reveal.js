// Révélation : des particules dorées forment « 2027 », puis les feux d'artifice.
import { playEffect } from './audio.js';

const COLORS = ['#E8C77B', '#F5F5FA', '#A77BF0', '#6C9BFF'];

function makeCanvas(className, parent, before = null) {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  parent.insertBefore(canvas, before);
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = canvas.clientWidth, height = canvas.clientHeight;
  canvas.width = width * ratio; canvas.height = height * ratio;
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  return { ctx, width, height, canvas };
}

// Écrit 2027 en mémoire et relève les points qui le composent
function textPoints(width, height) {
  const draft = document.createElement('canvas');
  draft.width = width; draft.height = height;
  const ctx = draft.getContext('2d');
  ctx.font = `600 ${Math.min(width * .42, height * .95)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('2027', width / 2, height / 2);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const points = [];
  for (let y = 0; y < height; y += 4)
    for (let x = 0; x < width; x += 4)
      if (pixels[(y * width + x) * 4 + 3] > 128) points.push({ x, y });
  return points;
}

function start(section, title) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const number = makeCanvas('year', section, title);
  number.canvas.setAttribute('role', 'img');
  number.canvas.setAttribute('aria-label', '2027');
  const dots = textPoints(number.width, number.height).map(p => ({
    ...p, fromX: Math.random() * number.width, fromY: Math.random() * number.height,
    delay: Math.random() * 900
  }));
  const sky = calm ? null : makeCanvas('fireworks', document.body);
  let sparks = [], rockets = [], count = 0, nextBurst = 0, begin, last;

  function drawNumber(elapsed) {
    const { ctx, width, height } = number;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#E8C77B';
    for (const d of dots) {
      const t = Math.min(1, Math.max(0, (elapsed - d.delay) / 2200));
      const ease = 1 - (1 - t) ** 3;
      ctx.fillRect(d.fromX + (d.x - d.fromX) * ease, d.fromY + (d.y - d.fromY) * ease, 3, 3);
    }
  }

  // Une fusée monte, puis explose : image et son partent ensemble
  function launch() {
    const x = sky.width * (.15 + Math.random() * .7);
    rockets.push({ x, y: sky.height * (.15 + Math.random() * .35), age: 0 });
    playEffect('launch');
  }

  function burst(x, y) {
    playEffect('boom');
    playEffect('crackle', .35);
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const power = Math.min(sky.width, sky.height) * .6; // la taille suit l'écran
    for (let i = 0; i < 110; i++) {
      const angle = Math.random() * 6.29, speed = power * (.35 + Math.random() * .65);
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
    }
  }

  function frame(time) {
    begin ??= time; last ??= time;
    const elapsed = time - begin, dt = Math.min(.05, (time - last) / 1000);
    last = time;
    drawNumber(elapsed);
    // Feux d'artifice pendant 30 secondes, pour épargner la batterie
    if (elapsed > 1800 && elapsed < 30000 && time > nextBurst) {
      launch();
      nextBurst = time + (++count < 6 ? 350 : 1100); // salve d'ouverture
    }
    const { ctx, width, height } = sky;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter'; // les couleurs s'additionnent : effet de lumière
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    for (const r of rockets) {
      r.age += dt;
      const p = Math.min(1, r.age / .9);
      const y = height + (r.y - height) * (1 - (1 - p) ** 2);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#E8C77B';
      ctx.beginPath(); ctx.moveTo(r.x, y + 26 * (1 - p) + 4); ctx.lineTo(r.x, y); ctx.stroke();
      if (p === 1) burst(r.x, r.y);
    }
    rockets = rockets.filter(r => r.age < .9);
    for (const s of sparks) {
      const drag = 1 - 1.2 * dt; // l'air freine les étincelles
      s.vx *= drag; s.vy = s.vy * drag + 60 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * .55;
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.strokeStyle = s.color;
      ctx.beginPath(); // une traînée lumineuse
      ctx.moveTo(s.x - s.vx * .09, s.y - s.vy * .09);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }
    sparks = sparks.filter(s => s.life > 0);
    if (elapsed < 33000) requestAnimationFrame(frame);
    else sky.canvas.remove();
  }

  if (calm) drawNumber(10000);
  else requestAnimationFrame(frame);
}

// Attend que l'écran soit visible avant de lancer le spectacle
export function prepareReveal(section, title) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) {
      observer.disconnect();
      start(section, title);
    }
  });
  observer.observe(title);
}
