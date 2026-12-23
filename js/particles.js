// Ciel étoilé dessiné sur un canvas.
export function createSky(canvas) {
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let stars = [], width, height, warpUntil = 0, frame;

  // Adapte le canvas à l'écran et crée les étoiles
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2); // limite le travail sur mobile
    width = innerWidth; height = innerHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(220, Math.round(width * height / 5000)) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      depth: .2 + Math.random() * .8, phase: Math.random() * 6.28,
      gold: Math.random() < .15
    }));
    draw(performance.now());
  }

  // Dessine une image de l'animation
  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    const warp = time < warpUntil;
    for (const s of stars) {
      if (!calm.matches) {
        if (warp) { // les étoiles s'éloignent du centre
          s.x += (s.x - width / 2) * .045 * s.depth;
          s.y += (s.y - height / 2) * .045 * s.depth;
        } else s.y -= s.depth * .12;
        if (s.x < 0 || s.x > width || s.y < 0 || s.y > height) {
          s.x = Math.random() * width;
          s.y = warp ? Math.random() * height : height;
        }
      }
      ctx.globalAlpha = calm.matches ? s.depth : s.depth * (.7 + .3 * Math.sin(time / 900 + s.phase));
      ctx.fillStyle = s.gold ? '#E8C77B' : '#F5F5FA';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.depth * 1.6, 0, 6.29);
      ctx.fill();
    }
  }

  function loop(time) {
    draw(time);
    frame = requestAnimationFrame(loop);
  }

  // Pas d'animation si l'onglet est masqué ou si le mouvement est réduit
  function start() {
    cancelAnimationFrame(frame);
    if (!calm.matches && !document.hidden) frame = requestAnimationFrame(loop);
    else draw(performance.now());
  }

  addEventListener('resize', () => { resize(); start(); });
  document.addEventListener('visibilitychange', start);
  calm.addEventListener('change', start);
  resize();
  start();

  return { warp: duration => { warpUntil = performance.now() + duration; } };
}