// Sound effects and music, made in the browser. Everything stays silent until the visitor turns sound on.
let audio = null, soundOn = false;

function beep(from, to, length, at = 0, volume = 0.05, type = 'square') {
  const t = audio.currentTime + at;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length);
}

const EFFECTS = {
  pick: () => beep(520, 520, 0.06),
  jump: () => beep(220, 560, 0.16),
  coin: () => { beep(880, 880, 0.07); beep(1320, 1320, 0.16, 0.07); },
  hit: () => { beep(300, 700, 0.1); beep(500, 1000, 0.14, 0.1); },
  miss: () => beep(260, 70, 0.32, 0, 0.06, 'sawtooth'),
  win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, f, 0.13, i * 0.1)),
};
function sfx(name) { if (soundOn) EFFECTS[name](); }

{
  // Music: a melody over a bass line, one note per step. 0 is a rest.
  const STEP = 0.17;
  const TUNE = [392, 0, 494, 587, 0, 494, 440, 0, 330, 0, 392, 494, 0, 440, 392, 0, 440, 0, 523, 659, 0, 587, 523, 0, 494, 440, 392, 0, 440, 0, 0, 0];
  const BASS = [98, 98, 82, 82, 110, 110, 73, 73]; // one note for every four steps
  const button = document.getElementById('sound');
  let timer, step = 0, due = 0;

  function schedule() {
    while (due < audio.currentTime + 0.4) {
      const at = Math.max(0, due - audio.currentTime);
      const note = TUNE[step % TUNE.length];
      if (note) beep(note, note, STEP * 1.6, at, 0.018);
      if (step % 2 === 0) { const b = BASS[Math.floor(step / 4) % BASS.length]; beep(b, b, STEP * 1.8, at, 0.035, 'triangle'); }
      step += 1;
      due += STEP;
    }
  }

  function start() {
    clearInterval(timer);
    due = audio.currentTime + 0.05;
    timer = setInterval(schedule, 150);
  }

  const KEY = 'azad-sound';

  async function set(on) {
    soundOn = on;
    button.textContent = `Sound: ${on ? 'on' : 'off'}`;
    button.setAttribute('aria-pressed', on);
    try { if (on) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch { /* No storage: this page only. */ }
    if (on) {
      audio ??= new AudioContext();
      await audio.resume();
      if (soundOn) start();
    } else {
      clearInterval(timer);
      audio.suspend();
    }
  }
  button.addEventListener('click', () => set(!soundOn));

  // If sound was on, the next page picks it up again. Browsers only allow that after a click or a key press.
  let wasOn = false;
  try { wasOn = !!sessionStorage.getItem(KEY); } catch { /* see above */ }
  if (wasOn) {
    const wake = (e) => {
      removeEventListener('pointerup', wake);
      removeEventListener('keydown', wake);
      if (!soundOn && e.target !== button) set(true);
    };
    addEventListener('pointerup', wake);
    addEventListener('keydown', wake);
  }
  // Go quiet when the visitor switches to another tab.
  document.addEventListener('visibilitychange', async () => {
    if (!soundOn) return;
    clearInterval(timer);
    if (document.hidden) { audio.suspend(); return; }
    await audio.resume();
    if (soundOn && !document.hidden) start();
  });
}
