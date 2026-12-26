// Project picker: each button shows the panel named in its aria-controls.
document.documentElement.classList.add('js');
const tabs = [...document.querySelectorAll('.tabs button')];

const seen = new Set();

function choose(tab) {
  seen.add(tab);
  if (seen.size === tabs.length) unlock('explorer');
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute('aria-pressed', on);
    document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on);
  }
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => { choose(tab); sfx('pick'); });
  // Left and right arrows move through the projects, like a game menu.
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.focus();
    choose(next);
    sfx('pick');
  });
});
// A link such as projects.html#bookstore opens that project.
choose(tabs.find((t) => `#${t.getAttribute('aria-controls')}` === location.hash) ?? tabs[0]);
