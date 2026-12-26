// Boss fight. Each round is a piece of code with one unsafe line.
// `bad` is that line's position, counting from 0. `hints` answer a wrong pick, by position.
{
  const ROUNDS = [
    {
      task: 'The bookstore search. Which line is unsafe?',
      code: [
        "app.get('/books', async (req, res) => {",
        '  const title = req.query.title;',
        '  const sql = "SELECT * FROM books WHERE title = \'" + title + "\'";',
        '  const rows = await db.query(sql);',
        '  res.json(rows);',
        '});',
      ],
      bad: 2,
      hints: {
        1: 'Reading what the visitor typed is fine. Look at what happens to it next.',
        3: 'Close. This runs the query, but the damage was done when the query was put together.',
      },
      name: 'SQL injection',
      why: "The visitor's text is glued into the query, so a title with a quote mark in it can change what the query does.",
      fix: 'const sql = "SELECT * FROM books WHERE title = ?";  // then db.query(sql, [title])',
    },
    {
      task: 'Showing a book review. Which line is unsafe?',
      code: [
        'const review = await getReview(bookId);',
        "const box = document.querySelector('#review');",
        'box.innerHTML = review.text;',
        'box.hidden = false;',
      ],
      bad: 2,
      hints: { 0: 'Fetching a review is fine. The question is how it gets onto the page.' },
      name: 'Cross-site scripting',
      why: 'A customer wrote that review. As HTML, it can carry a script that runs for everyone who reads it.',
      fix: 'box.textContent = review.text;',
    },
    {
      task: 'Looking up an order. Which line is unsafe?',
      code: [
        "app.get('/orders/:id', requireLogin, async (req, res) => {",
        '  const order = await Order.findById(req.params.id);',
        '  if (!order) return res.sendStatus(404);',
        '  res.json(order);',
        '});',
      ],
      bad: 1,
      hints: {
        0: 'You do have to be logged in here. But logged in as whom?',
        3: 'Close. This sends the order, but the missing check belongs where the order is looked up.',
      },
      name: 'Broken access control',
      why: "It never checks who owns the order. Anyone with an account can change the number in the address and read a stranger's order.",
      fix: 'const order = await Order.findOne({ _id: req.params.id, owner: req.user.id });',
    },
    {
      task: 'Final round. Logging in. Which line is unsafe?',
      code: [
        'const { email, password } = loginSchema.parse(req.body);',
        'const user = await User.findOne({ email });',
        'if (!user) return res.sendStatus(401);',
        'const ok = await bcrypt.compare(password, user.passwordHash);',
        'if (!ok) return res.sendStatus(401);',
        "const token = jwt.sign({ id: user.id }, 'bookstore123');",
        'res.json({ token });',
      ],
      bad: 5,
      hints: {
        0: 'This one is careful: it checks the shape of the input first.',
        3: 'This is the right way to check a password against its hash.',
      },
      name: 'Hard-coded secret',
      why: 'The signing key is written in the code. Anyone who sees the code can make a valid login for any user.',
      fix: 'const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);',
    },
  ];
  const LIVES = 3;

  const $ = (id) => document.getElementById(id);
  const code = $('boss-code'), reply = $('boss-reply'), next = $('boss-next');
  const sprite = document.querySelector('.foe img');
  let round, lives, over, began;

  function blocks(el, left, total, label) {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `${label}: ${left} of ${total}`);
    el.replaceChildren(...Array.from({ length: total }, (_, i) => {
      const b = document.createElement('i');
      b.classList.toggle('full', i < left);
      return b;
    }));
  }

  function say(title, text, fix) {
    const h = document.createElement('h3');
    h.textContent = title;
    const p = document.createElement('p');
    p.textContent = text;
    reply.replaceChildren(h, p);
    if (fix) {
      const label = document.createElement('p');
      label.textContent = 'The safe version:';
      const c = document.createElement('code');
      c.textContent = fix;
      reply.append(label, c);
    }
  }

  function offer(text) {
    next.textContent = text;
    next.hidden = false;
    next.focus({ preventScroll: true });
  }

  function play(name) {
    sprite.classList.remove('hit', 'bite');
    void sprite.offsetWidth; // lets the same animation run again
    sprite.classList.add(name);
  }

  function pick(i, button) {
    began ??= performance.now();
    const r = ROUNDS[round];
    if (i !== r.bad) {
      lives -= 1;
      button.disabled = true;
      button.classList.add('wrong');
      blocks($('boss-lives'), lives, LIVES, 'Your lives');
      play('bite');
      sfx('miss');
      if (lives) {
        say('Missed!', r.hints[i] ?? 'That line is safe. Look for a line that trusts someone it should not.');
        return;
      }
      over = true;
      lock();
      say('The bug got you', `It was hiding in line ${r.bad + 1}: ${r.name.toLowerCase()}. ${r.why}`);
      offer('Try again');
      return;
    }
    lock();
    button.classList.add('right');
    play('hit');
    sfx('hit');
    round += 1;
    blocks($('boss-health'), ROUNDS.length - round, ROUNDS.length, 'Boss health');
    if (round < ROUNDS.length) {
      say(`Hit! ${r.name}`, r.why, r.fix);
      offer('Next round');
      return;
    }
    over = true;
    sprite.classList.add('beaten');
    say(`You beat the bug! ${r.name}`, r.why, r.fix);
    offer('Fight again');
    // 200 for each life left, plus up to 300 for speed.
    const seconds = Math.round((performance.now() - began) / 1000);
    reply.append(scoreButton('boss', lives * 200 + Math.max(0, 300 - seconds * 2)));
    unlock('slayer');
    if (lives === LIVES) unlock('flawless');
  }

  function lock() {
    for (const b of code.querySelectorAll('button')) b.disabled = true;
  }

  function show() {
    const r = ROUNDS[round];
    $('boss-task').textContent = r.task;
    code.replaceChildren(...r.code.map((text, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.addEventListener('click', () => pick(i, b));
      li.append(b);
      return li;
    }));
    say(`Round ${round + 1} of ${ROUNDS.length}`, 'Pick the line an attacker would use.');
    next.hidden = true;
  }

  function reset() {
    round = 0;
    lives = LIVES;
    over = false;
    sprite.classList.remove('beaten', 'hit', 'bite');
    blocks($('boss-health'), ROUNDS.length, ROUNDS.length, 'Boss health');
    blocks($('boss-lives'), LIVES, LIVES, 'Your lives');
    show();
  }

  next.addEventListener('click', () => {
    if (over) { reset(); began = performance.now(); } else show();
    code.querySelector('button').focus({ preventScroll: true });
  });
  reset();
}
