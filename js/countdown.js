// Minuit à Kinshasa (UTC+1)
const TARGET = Date.parse('2027-01-01T00:00:00+01:00');

// Calcule le temps restant, jamais négatif
export function remaining(now, target = TARGET) {
  const total = Math.max(0, Math.ceil((target - now) / 1000));
  return {
    total,
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60
  };
}

// Actualise l'affichage, puis prévient quand on arrive à zéro
export function startCountdown(onTick, onZero) {
  // Mode essai : ajouter ?apercu=10 à l'adresse pour simuler 10 secondes
  const test = Number(new URLSearchParams(location.search).get('apercu'));
  const target = test > 0 ? Date.now() + test * 1000 : TARGET;
  let timer;

  function update() {
    const time = remaining(Date.now(), target);
    if (time.total === 0) {
      clearInterval(timer);
      onZero();
    } else onTick(time);
  }

  timer = setInterval(update, 250);
  update();
}