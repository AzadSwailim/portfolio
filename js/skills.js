// Skill tree. The tree itself is in index.html; these are the words shown for each skill.
{
  const SKILLS = {
    curiosity: 'Where it all started. I wanted to find out how things work, and code turned out to be a good place to look.',
    fullstack: 'Building a web app all the way through, from the database to the buttons. I did this as an AI and full stack intern at APM Kingstrack.',
    mongodb: 'The database in the MERN stack: where an app keeps its data.',
    express: 'The part of the MERN stack that answers requests on the server.',
    react: 'The part of the MERN stack people see and click.',
    node: 'Runs JavaScript on the server, underneath Express.',
    ai: 'The focus of my final year project, my internship at APM Kingstrack and my next one at Prolync.',
    explainable: "AI that shows its reasons. My final year project flags weaknesses in source code and says why. The boss fight in the arcade is a taste of the idea.",
    vibe: 'Building quickly by describing what I want to an AI tool, then testing and shaping what comes back.',
  };
  const buttons = [...document.querySelectorAll('#tree button')];
  const text = document.getElementById('skill-text');

  function pick(button) {
    for (const b of buttons) {
      b.classList.remove('lit', 'picked');
      b.setAttribute('aria-pressed', b === button);
    }
    button.classList.add('picked');
    // Walk up from the skill to the root, lighting each button on the way.
    for (let li = button.closest('li'); li; li = li.parentElement.closest('li')) li.querySelector('button').classList.add('lit');
    const h = document.createElement('h3'), p = document.createElement('p');
    h.textContent = button.textContent;
    p.textContent = SKILLS[button.dataset.skill];
    text.replaceChildren(h, p);
  }
  for (const b of buttons) b.addEventListener('click', () => { pick(b); sfx('pick'); });
  pick(buttons.find((b) => b.dataset.skill === 'explainable'));
}
