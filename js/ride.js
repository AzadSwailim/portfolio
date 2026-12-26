// Bike ride. Drawn on a small canvas that CSS scales up, so every unit is one chunky pixel.
{
  // To add a stop, add a line here and a scene in SCENES. The road gets longer by itself.
  const STOPS = [
    ['Crescent University', 'Computer science and engineering, Vandalur'],
    ['APM Kingstrack', 'AI and full stack internship, Chennai'],
    ['Inventory system', 'Keeps track of stock. Built.'],
    ['Code security AI', 'My final year project, in progress'],
    ['Bookstore website', 'A full online store, in progress'],
    ['Prolync', 'My next stop: an AI internship, Chennai'],
  ];
  const GAP = 1000;     // distance between stops
  const H = 136;        // canvas height
  const SKY = 24;       // sky cut off above the canvas
  const ROAD = 132;     // where the wheels touch
  const BIKE_X = 30;
  const JUMP = 285;
  const GRAVITY = 880;
  const FINISH = GAP * (STOPS.length - 1);

  const C = { far: '#5fa8a0', near: '#0b5d5e', ink: '#12302f', cream: '#fff6e0', red: '#ff5a43', dark: '#cf3b28', yellow: '#ffc93c', skin: '#c98458', blue: '#2b69a3', grey: '#6f8f8a' };
  const PAINT = { k: C.ink, r: C.red, R: C.dark, w: C.cream, s: C.skin, b: C.blue, g: C.grey, y: C.yellow };
  const BIKE = [
    '..........kkkkkk',
    '.........kkkkkkkk',
    '.........kkkkssss',
    '.........kkkkssss',
    '.........kkkkkkkk',
    '..........kkkkk',
    '........yyyyy',
    '.......yyyyyyy',
    '.......yyyyyyyyy',
    '.......yyyyy.yyyyyk',
    '.......yyyyy....sskk',
    '........bbbb.....kkww',
    '..kkkkkkbbbbbrrrrkkww',
    '.rrrrkkkkbbbbbrrrrrk',
    '....rrrrrrbbbrrrrrkk',
    '.....gggggbbgggg.kkrrr',
    '..kkkk.gggbbggg..kkkkkr',
    '.kk..kk.ggkkkg..kk..kk',
    'kk....kk.gggg..kk....kk',
    'k......kkkkkk..k......k',
    'k......k.......k......k',
    'kk....kk.......kk....kk',
    '.kk..kk.........kk..kk',
    '..kkkk...........kkkk',
  ];

  // The same road every time, so it can be learned.
  const things = [], coins = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let s = 0; s < STOPS.length - 1; s++) {
    let x = s * GAP + 260;
    while (x < (s + 1) * GAP - 130) {
      const kind = rnd() < 0.5 ? 'hole' : 'barrier';
      things.push({ x, w: kind === 'hole' ? 18 : 10, kind });
      if (rnd() < 0.75) coins.push({ x: x + 5, y: 72 });
      else coins.push({ x: x + 85, y: 114 });
      x += 170 + rnd() * 110 - s * 6;
    }
  }

  const $ = (id) => document.getElementById(id);
  const canvas = $('ride-canvas'), g = canvas.getContext('2d');
  const start = $('ride-start'), message = $('ride-message'), play = $('ride-play');
  const sign = $('ride-sign'), hud = $('ride-coins'), game = $('ride-game');
  let W = 320;
  let speed = 112;      // per second
  let playing = false, at = 0, y = 0, vy = 0, stop = 0, got = new Set(), crash = 0, crashes = 0, last = 0, frame = 0;

  const box = (c, x, y0, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y0), w, h); };

  function hills(color, base, size, drift, height) {
    const off = (at * drift) % size;
    for (let x = -off - size; x < W + size; x += size) {
      for (let i = 0; i < 8; i++) box(color, x + i * size / 16, base - i * height / 8, size - i * size / 8, height / 8 + 1);
    }
  }

  function palm(x, base) {
    box(C.ink, x, base - 34, 3, 34);
    for (const [dx, dy, w] of [[-9, -38, 9], [-12, -35, 4], [3, -38, 9], [11, -35, 4], [-5, -42, 13]]) box(C.near, x + dx, base + dy, w, 3);
  }

  // Scenery. There is one scene for each stop, in the same order, and it lasts until the next stop.
  // The day moves on too: morning, afternoon, sunset, night, dawn, then a new morning.
  const mix = (i, n) => (((i * 31 + 7) * 17) % n + n) % n; // the same "random" number for the same i

  // Repeats a drawing along the road. A small drift makes it look far away.
  function repeat(size, drift, paint) {
    for (let i = Math.floor(at * drift / size) - 1; i * size - at * drift < W + size; i++) paint(i * size - at * drift, i);
  }

  function windows(x, top, w, h, color, i) {
    for (let r = 0; r * 8 + 4 < h - 6; r++) {
      for (let c = 0; c * 7 + 4 < w - 5; c++) if (mix(i * 5 + r * 3 + c, 4)) box(color, x + 4 + c * 7, top + 4 + r * 8, 3, 4);
    }
  }

  function lamp(x, light) {
    box(C.ink, x, 88, 2, 30);
    box(C.ink, x, 87, 10, 2);
    box(light, x + 6, 89, 5, 3);
  }

  const SCENES = [
    { // Crescent University: a campus among the hills, in the morning
      sky: '#8ccbf2', sun: '#fff6e0', high: 40, verge: '#e8c98a', road: '#5d7f7b',
      paint() {
        hills(C.far, 112, 150, 0.12, 48);
        hills(C.near, 118, 96, 0.3, 24);
        repeat(300, 0.5, (x) => {
          box('#fff6e0', x + 40, 88, 100, 30);
          box('#cf3b28', x + 36, 84, 108, 5);
          for (let k = 0; k < 4; k++) box('#cf3b28', x + 72 + k * 4, 80 - k * 4, 36 - k * 8, 4);
          box(C.ink, x + 89, 52, 2, 16);
          box(C.yellow, x + 91, 52, 10, 6);
          for (let k = 0; k < 8; k++) box('#e8c98a', x + 46 + k * 12, 89, 4, 29);
          box(C.ink, x + 85, 102, 10, 16);
        });
        repeat(130, 0.7, (x) => palm(x + 10, 118));
      },
    },
    { // APM Kingstrack: the city in the afternoon
      sky: '#ffd9a0', sun: '#fff6e0', high: 52, verge: '#c9a98a', road: '#6d7480',
      paint() {
        repeat(34, 0.12, (x, i) => box('#e8a87c', x, 112 - 26 - mix(i, 30), 30, 60));
        repeat(46, 0.3, (x, i) => {
          const h = 28 + mix(i, 5) * 9;
          box(['#b5586b', '#7a4a7a', '#c9705a'][mix(i, 3)], x, 118 - h, 40, h);
          windows(x, 118 - h, 40, h, '#ffe9ad', i);
          if (mix(i, 2)) box('#7a4a7a', x + 16, 118 - h - 10, 3, 10);
        });
        repeat(120, 0.7, (x) => lamp(x + 30, C.cream));
      },
    },
    { // Inventory system: warehouses and stacked crates at sunset
      sky: '#ff9a7a', sun: '#ffe08a', high: 68, verge: '#b98a6a', road: '#7a6a78',
      paint() {
        repeat(150, 0.12, (x) => { // cranes
          box('#c9536a', x + 40, 58, 4, 60);
          box('#c9536a', x + 20, 58, 60, 4);
          box('#c9536a', x + 70, 62, 1, 16);
          box('#c9536a', x + 66, 78, 10, 7);
        });
        repeat(130, 0.3, (x) => { // warehouses
          for (let k = 0; k < 5; k++) box('#5c3a66', x + k * 9, 84 - k * 3, 100 - k * 18, 4);
          box('#7a4a7a', x, 86, 100, 32);
          for (let k = 0; k < 2; k++) {
            box('#5c3a66', x + 12 + k * 44, 96, 30, 22);
            for (let r = 0; r < 3; r++) box('#a0688f', x + 12 + k * 44, 99 + r * 6, 30, 1);
          }
        });
        repeat(96, 0.7, (x, i) => { // crates
          const crate = (cx, cy, c) => { box(C.ink, cx, cy, 14, 14); box(c, cx + 1, cy + 1, 12, 12); box(C.ink, cx + 6, cy + 1, 2, 12); };
          crate(x + 10, 104, C.yellow);
          crate(x + 24, 104, '#8ccbf2');
          if (mix(i, 3)) crate(x + 17, 90, C.red);
        });
      },
    },
    { // Code security AI: server towers at night
      sky: '#1d2a5c', sun: '#dfe8ff', high: 36, verge: '#3d5a8c', road: '#6a7ba6',
      paint() {
        repeat(23, 0.04, (x, i) => box('#dfe8ff', x, 28 + mix(i, 50), 1, 1));
        repeat(40, 0.12, (x, i) => box('#2c3f7d', x, 74 - mix(i, 20), 34, 60));
        repeat(58, 0.3, (x, i) => {
          const h = 40 + mix(i, 3) * 10, top = 118 - h;
          box('#4a63a8', x, top, 40, h);
          for (let r = 0; r * 9 + 9 < h; r++) {
            box('#24346b', x + 3, top + 3 + r * 9, 34, 6);
            for (let k = 0; k < 3; k++) box([C.red, C.yellow, '#7ff0c0'][mix(i + r * 2 + k + Math.floor(at / 45), 3)], x + 6 + k * 5, top + 5 + r * 9, 2, 2);
            box('#8ccbf2', x + 24, top + 5 + r * 9, 5 + mix(r + i, 3) * 2, 1);
          }
        });
        repeat(190, 0.7, (x) => { // a shield on a post
          box('#dfe8ff', x + 50, 98, 2, 20);
          box('#7ff0c0', x + 43, 80, 16, 10);
          box('#7ff0c0', x + 45, 90, 12, 4);
          box('#7ff0c0', x + 48, 94, 6, 3);
          for (const [dx, y0] of [[46, 85], [48, 87], [50, 85], [52, 83]]) box('#1d2a5c', x + dx, y0, 2, 3);
        });
      },
    },
    { // Bookstore website: a street of giant books at dawn
      sky: '#c9a6e8', sun: '#ffd9c7', high: 60, verge: '#e8b9a0', road: '#7c6f96',
      paint() {
        hills('#a583cc', 112, 170, 0.12, 40);
        repeat(24, 0.3, (x, i) => {
          const h = 34 + mix(i, 5) * 7, c = [C.red, C.blue, C.yellow, C.near, '#ff86b4'][mix(i * 3, 5)];
          box(c, x, 118 - h, 21, h);
          box(C.cream, x + 4, 118 - h + 6, 13, 3);
          box(C.cream, x + 4, 118 - h + 11, 13, 1);
          box(C.cream, x + 8, 118 - 9, 5, 4);
        });
        repeat(210, 0.7, (x) => { // the shop
          box(C.cream, x + 40, 90, 64, 28);
          for (let k = 0; k < 8; k++) box(k % 2 ? C.cream : C.red, x + 40 + k * 8, 84, 8, 9);
          box(C.ink, x + 40, 82, 64, 2);
          box('#8ccbf2', x + 46, 98, 30, 14);
          for (let k = 0; k < 5; k++) box([C.red, C.yellow, C.blue][k % 3], x + 49 + k * 5, 103, 4, 9);
          box(C.near, x + 84, 98, 13, 20);
          box(C.yellow, x + 93, 108, 2, 2);
        });
      },
    },
    { // Prolync: glass towers on a bright new morning
      sky: '#aee9e4', sun: '#ffc93c', high: 44, verge: '#ffe9ad', road: '#5b8791',
      paint() {
        repeat(44, 0.12, (x, i) => box('#7fd0cf', x, 66 - mix(i, 24), 26, 60));
        repeat(62, 0.3, (x, i) => {
          const h = 44 + mix(i, 4) * 9, top = 118 - h;
          box('#2f8f9d', x, top, 36, h);
          box('#d8fbf6', x + 4, top + 4, 7, h - 4);
          box('#5fc3c9', x + 14, top + 4, 7, h - 4);
          box('#5fc3c9', x + 24, top + 4, 7, h - 4);
          for (let r = 1; r * 10 < h; r++) box('#2f8f9d', x, top + r * 10, 36, 2);
          box('#2f8f9d', x + 17, top - 9, 2, 9);
          box(C.red, x + 16, top - 11, 4, 3);
        });
        repeat(26, 0.7, (x, i) => { // flags along the road
          box(C.ink, x, 98, 1, 20);
          box([C.red, C.yellow, C.cream][mix(i, 3)], x + 1, 98, 9, 6);
        });
      },
    },
  ];

  // Draws each scene in its own stretch of the screen, with a ragged pixel edge where two meet.
  function scenery() {
    const edge = (i) => (i <= 0 ? -99 : i >= SCENES.length ? W + 99 : i * GAP - at + BIKE_X + 55);
    SCENES.forEach((s, i) => {
      const from = edge(i), to = edge(i + 1);
      if (from > W + 16 || to < -16) return;
      g.save();
      g.beginPath();
      for (let row = SKY; row < 160; row += 4) {
        const x = Math.max(-99, Math.round(from) + mix(row / 4, 4) * 4 - 8);
        g.rect(x, row, W + 99 - x, 4);
      }
      g.clip();
      box(s.sky, 0, 0, W, 160);
      box(s.sun, W * 0.6, s.high, 20, 20);
      box(s.sun, W * 0.6 - 3, s.high + 3, 26, 14);
      s.paint();
      box(s.verge, 0, 116, W, 10);
      box(s.road, 0, 126, W, 34);
      g.restore();
    });
  }

  function draw() {
    g.setTransform(1, 0, 0, 1, 0, -SKY);
    scenery();
    box(C.ink, 0, 126, W, 1);
    for (let x = -(at % 32); x < W; x += 32) box(C.cream, x, 147, 16, 3);

    STOPS.forEach((s, i) => {
      const x = i * GAP - at + BIKE_X + 40;
      if (x < -40 || x > W + 10) return;
      box(C.ink, x + 14, 84, 3, 42);
      box(C.ink, x, 62, 32, 24);
      box(i <= stop ? C.yellow : C.cream, x + 2, 64, 28, 20);
      box(C.ink, x + 8, 73, 11, 3);
      box(C.ink, x + 15, 69, 3, 11);
      box(C.ink, x + 18, 71, 3, 7);
      box(C.ink, x + 21, 73, 2, 3);
    });
    for (const t of things) {
      const x = t.x - at + BIKE_X;
      if (x < -20 || x > W) continue;
      if (t.kind === 'hole') {
        box(C.ink, x, ROAD - 3, t.w, 7);
        box(C.ink, x + 2, ROAD - 4, t.w - 5, 9);
      } else {
        box(C.cream, x, ROAD - 14, t.w, 14);
        box(C.red, x, ROAD - 14, t.w, 4);
        box(C.red, x, ROAD - 6, t.w, 4);
      }
    }
    coins.forEach((c, i) => {
      const x = c.x - at + BIKE_X;
      if (got.has(i) || x < -10 || x > W) return;
      box(C.ink, x - 1, c.y, 10, 8);
      box(C.ink, x, c.y - 1, 8, 10);
      box(C.yellow, x, c.y, 8, 8);
      box(C.cream, x + 2, c.y + 2, 2, 4);
    });

    if (crash && Math.floor(crash * 12) % 2) return; // blink after a crash
    const top = ROAD - BIKE.length - y;
    BIKE.forEach((row, j) => [...row].forEach((p, i) => { if (PAINT[p]) box(PAINT[p], BIKE_X + i, top + j, 1, 1); }));
    const turn = at / 7;
    for (const wx of [3.5, 18.5]) {
      for (let k = -2; k <= 2; k++) box(C.cream, BIKE_X + wx + Math.cos(turn) * k, top + 19.5 + Math.sin(turn) * k, 1, 1);
    }
  }

  function showStop(i) {
    const name = document.createElement('strong');
    name.textContent = STOPS[i][0];
    sign.replaceChildren(name, STOPS[i][1]);
  }

  function countCoins() { hud.textContent = `Coins: ${got.size} of ${coins.length}`; }

  function step(dt) {
    if (crash) {
      crash = Math.max(0, crash - dt);
      if (!crash) { at = stop * GAP; y = vy = 0; }
      return;
    }
    at += speed * dt;
    vy -= GRAVITY * dt;
    y = Math.max(0, y + vy * dt);
    if (!y) vy = 0;

    // The bike's hit box is smaller than its picture, to be kind.
    for (const t of things) {
      if (at + 18 > t.x + 2 && at + 5 < t.x + t.w - 2 && y < (t.kind === 'hole' ? 2 : 12)) {
        crash = 0.9;
        crashes += 1;
        sfx('miss');
        sign.textContent = 'Ouch! Back to the last stop.';
        return;
      }
    }
    coins.forEach((c, i) => {
      if (!got.has(i) && at + 22 > c.x && at < c.x + 8 && ROAD - y > c.y && ROAD - y - 24 < c.y + 8) {
        got.add(i);
        sfx('coin');
        countCoins();
        if (got.size === 10) unlock('coins');
      }
    });
    if (stop < STOPS.length - 1 && at >= (stop + 1) * GAP) {
      stop += 1;
      showStop(stop);
      sfx('hit');
      if (at >= FINISH) finish();
    }
  }

  function loop(now) {
    if (!playing) return;
    // Fixed small steps keep the ride the same on fast and slow screens.
    let left = Math.min(0.1, (now - last) / 1000);
    last = now;
    while (left > 0 && playing) { step(Math.min(left, 1 / 120)); left -= 1 / 120; }
    draw();
    if (playing) frame = requestAnimationFrame(loop);
  }

  function run() {
    playing = true;
    start.hidden = true;
    hud.hidden = false;
    last = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(loop);
  }

  function halt(text, label) {
    playing = false;
    cancelAnimationFrame(frame);
    message.textContent = text;
    play.textContent = label;
    start.hidden = false;
  }

  function finish() {
    unlock('rider');
    earnCoins(got.size);
    // 50 for each coin and 500 for finishing, less 100 for each crash.
    $('ride-score').replaceChildren(scoreButton('ride', Math.max(0, 500 + got.size * 50 - crashes * 100)));
    halt(`You made it to Prolync with ${got.size} of ${coins.length} coins. Spend them in the bookstore.`, 'Ride again');
    at = FINISH;
    play.focus({ preventScroll: true });
  }

  function jump() { if (playing && !crash && y === 0) { vy = JUMP; sfx('jump'); } }

  play.addEventListener('click', () => {
    if (at === 0 || at >= FINISH) {
      at = y = vy = crash = crashes = stop = 0;
      $('ride-score').replaceChildren();
      got = new Set();
      showStop(0);
      countCoins();
    }
    play.blur();
    run();
  });
  addEventListener('keydown', (e) => {
    if (!playing) return;
    if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) jump(); }
    if (e.key === 'Escape') { halt('Paused.', 'Keep riding'); play.focus({ preventScroll: true }); }
  });
  game.addEventListener('pointerdown', (e) => { if (playing) { e.preventDefault(); jump(); } });

  // Pause when the game is scrolled away or the tab is hidden.
  const pause = () => { if (playing) halt('Paused.', 'Keep riding'); };
  const watch = new IntersectionObserver(([e]) => { if (!e.isIntersecting) pause(); });
  watch.observe(game);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  const size = new ResizeObserver(() => {
    W = canvas.width = Math.round(H * canvas.clientWidth / canvas.clientHeight) || 320;
    canvas.height = H;
    speed = W < 200 ? 94 : 112; // a narrow screen shows less road ahead
    draw();
  });
  size.observe(canvas);
}
