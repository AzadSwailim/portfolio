// The visitor's coins and backpack, kept in this browser so they carry over from page to page.
const POCKET = 'azad-pocket';
const pocket = { coins: 20, items: {} };
try {
  const saved = JSON.parse(localStorage.getItem(POCKET));
  if (Number.isFinite(saved?.coins)) pocket.coins = saved.coins;
  for (const [id, count] of Object.entries(saved?.items ?? {})) if (Number.isInteger(count) && count >= 0) pocket.items[id] = count;
} catch { /* No storage: they last until the page closes. */ }

function savePocket() {
  try { localStorage.setItem(POCKET, JSON.stringify(pocket)); } catch { /* see above */ }
}
function earnCoins(n) {
  pocket.coins += n;
  savePocket();
}
