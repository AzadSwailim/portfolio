// Talking character. To add a question, add a line: [question, answer].
{
  const TALK = [
    ['Why should I hire you?', "I like finding out how things work, so I don't stop at \"it runs\". I build full stack web apps, I'm finishing an AI project about code security, and I've already done one internship in both."],
    ['What are you building now?', "Two things: a complete online store for a local bookstore, and my final year project, which finds security weaknesses in source code and explains why it flagged them."],
    ['What do you build with?', 'The MERN stack: MongoDB, Express, React and Node.js. I also use AI tools to build faster.'],
    ['Where have you worked?', 'I was an AI and full stack intern at APM Kingstrack in Chennai. My next internship is in AI, at Prolync.'],
    ['What do you do for fun?', 'I hang out with my friends, play video games and go on bike rides. There is one you can try in the arcade.'],
    ['How do I reach you?', 'Email me at swailim17feb@gmail.com. My GitHub and LinkedIn are at the bottom of the page.'],
  ];
  const speech = document.getElementById('speech'), full = document.getElementById('speech-full');
  const asked = new Set();
  let timer;

  function say(words) {
    clearInterval(timer);
    full.textContent = words; // screen readers get the whole answer at once
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { speech.textContent = words; return; }
    let n = 0;
    timer = setInterval(() => {
      n += 2;
      speech.textContent = words.slice(0, n);
      if (n >= words.length) clearInterval(timer);
    }, 24);
  }

  document.getElementById('asks').append(...TALK.map(([question, answer]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = question;
    b.addEventListener('click', () => {
      b.classList.add('asked');
      say(answer);
      sfx('pick');
      asked.add(question);
      if (asked.size === TALK.length) unlock('chatty');
    });
    return b;
  }));
  speech.textContent = "Hi, I'm Azad. Ask me something.";
}
