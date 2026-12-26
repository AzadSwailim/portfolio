// The secret code: up up down down left right left right B A. On a phone, tap the character 10 times.
{
  const KEYS = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let typed = [], taps = 0, tapTimer;

  const KEY = 'azad-cheat';
  // The colours stay changed from page to page, until the code is entered again.
  try { if (sessionStorage.getItem(KEY)) document.body.classList.add('cheat'); } catch { /* No storage: this page only. */ }

  function cheat() {
    const on = document.body.classList.toggle('cheat');
    try { if (on) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch { /* see above */ }
    unlock('cheat');
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 40; i++) {
      const coin = new Image(32, 32);
      coin.src = 'img/coin.svg';
      coin.alt = '';
      coin.className = 'rain';
      coin.style.left = `${Math.random() * 96}vw`;
      coin.style.animationDelay = `${Math.random() * 1.5}s`;
      coin.addEventListener('animationend', () => coin.remove());
      document.body.append(coin);
    }
  }

  addEventListener('keydown', (e) => {
    typed = [...typed, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KEYS.length);
    if (typed.join() === KEYS.join()) { typed = []; cheat(); }
  });
  document.querySelector('.player')?.addEventListener('click', () => {
    taps += 1;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => { taps = 0; }, 1500);
    if (taps === 10) { taps = 0; cheat(); }
  });
}
