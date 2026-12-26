// High scores. They live in this browser for now.
// For a board everyone shares, replace load() and save() with calls to a small server and database.
let scoreButton;
{
  const KEY = 'azad-scores', KEEP = 5;
  const $ = (id) => document.getElementById(id);
  let boards = { boss: [], ride: [] };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
      for (const game of Object.keys(boards)) {
        if (Array.isArray(saved[game])) boards[game] = saved[game].filter((s) => typeof s?.name === 'string' && Number.isFinite(s?.points)).slice(0, KEEP);
      }
    } catch { /* No storage: scores last until the page closes. */ }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(boards)); } catch { /* see above */ }
  }

  function draw() {
    if (!$('scores-boss')) return; // only the arcade page lists them
    for (const [game, list] of Object.entries(boards)) {
      const rows = list.map((s) => {
        const li = document.createElement('li'), name = document.createElement('span'), points = document.createElement('span');
        name.textContent = s.name;
        points.textContent = s.points;
        li.append(name, points);
        return li;
      });
      if (!rows.length) {
        const li = document.createElement('li');
        li.className = 'none';
        li.textContent = 'No scores yet. Finish a game and save yours.';
        rows.push(li);
      }
      $(`scores-${game}`).replaceChildren(...rows);
    }
  }

  const box = $('name-box'), input = $('name');
  let pending = null;

  // Makes the "Save my score" button that a finished game shows.
  scoreButton = (game, points) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'button plain';
    b.textContent = `Save my score: ${points}`;
    b.addEventListener('click', () => {
      pending = { game, points, button: b };
      $('name-title').textContent = `${points} points`;
      box.returnValue = '';
      box.showModal();
      input.select();
    });
    return b;
  };

  box?.addEventListener('close', () => {
    const name = input.value.trim();
    if (box.returnValue !== 'save' || !pending || !name) return;
    const { game, points, button } = pending;
    pending = null;
    boards[game] = [...boards[game], { name, points }].sort((a, b) => b.points - a.points).slice(0, KEEP);
    save();
    draw();
    button.textContent = 'Saved. See it in the arcade';
    button.disabled = true;
    unlock('highscore');
  });

  load();
  draw();
}
