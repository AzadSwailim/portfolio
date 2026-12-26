// Achievements. To add one: add a line here, then call unlock('its-id') wherever it is earned.
const BADGES = [
  { id: 'explorer', name: 'Explorer', how: 'Look at every project' },
  { id: 'slayer', name: 'Bug slayer', how: 'Beat the boss' },
  { id: 'flawless', name: 'Flawless', how: 'Beat the boss without losing a life' },
  { id: 'rider', name: 'Road trip', how: 'Finish the ride' },
  { id: 'coins', name: 'Pocket money', how: 'Collect 10 coins in one ride' },
  { id: 'shopper', name: 'Bookworm', how: 'Buy a book' },
  { id: 'chatty', name: 'Chatty', how: 'Ask me every question' },
  { id: 'highscore', name: 'On the board', how: 'Save a high score' },
  { id: 'bouncy', name: 'Bouncy', how: 'Make my character jump 5 times' },
  { id: 'contact', name: 'Player two', how: 'Copy my email address' },
  { id: 'cheat', name: 'Cheater', how: 'A secret. Old gamers know the keys. On a phone, tap my character 10 times.' },
];

const SAVE = 'azad-achievements';
let earned = [];
try {
  const saved = JSON.parse(localStorage.getItem(SAVE));
  if (Array.isArray(saved)) earned = BADGES.map((b) => b.id).filter((id) => saved.includes(id));
} catch { /* Storage is off, so badges last until the page closes. */ }

const badgeList = document.getElementById('badge-list');
const badgeCount = document.getElementById('badge-count');
const toast = document.getElementById('toast');
let toastTimer;

function drawBadges() {
  if (!badgeList) return; // only the arcade page lists them
  badgeCount.textContent = `${earned.length} of ${BADGES.length} unlocked`;
  badgeList.replaceChildren(...BADGES.map((b) => {
    const li = document.createElement('li');
    const got = earned.includes(b.id);
    li.classList.toggle('got', got);
    const img = new Image(48, 44);
    img.src = 'img/trophy.svg';
    img.alt = got ? 'Unlocked' : 'Locked';
    const text = document.createElement('div');
    const name = document.createElement('h3');
    name.textContent = b.name;
    const how = document.createElement('p');
    how.textContent = b.how;
    text.append(name, how);
    li.append(img, text);
    return li;
  }));
}

function unlock(id) {
  if (earned.includes(id)) return;
  earned.push(id);
  try { localStorage.setItem(SAVE, JSON.stringify(earned)); } catch { /* see above */ }
  drawBadges();
  sfx('win');
  toast.textContent = `Achievement unlocked: ${BADGES.find((b) => b.id === id).name}`;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

drawBadges();
