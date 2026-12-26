// The bookstore and the backpack. Books bought in one turn up in the other.
{
  const $ = (id) => document.getElementById(id);
  const el = (tag, props, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  /* Backpack */
  const LOW = 1; // this many or fewer counts as running low
  const items = [
    { id: 'helmet', name: 'Helmet', count: 1, one: true, text: 'For bike rides. One is enough, as long as it is always there.' },
    { id: 'pad', name: 'Controller', count: 2, text: 'One for me and one for whoever is visiting.' },
    { id: 'duck', name: 'Rubber duck', count: 3, text: 'Explain the bug to the duck. By the end, you usually know the answer.' },
    { id: 'spray', name: 'Bug spray', count: 2, text: 'Has no effect on the boss. Read the code instead.' },
    { id: 'semi', name: 'Semicolons', count: 9, text: 'Spares, for when one goes missing on line 42.' },
    { id: 'book', name: 'Books', count: 0, text: 'Buy some in the bookstore above and they land here.' },
  ];
  for (const i of items) i.count = pocket.items[i.id] ?? i.count;
  let open = 'duck';

  function keep(item, count) {
    item.count = count;
    pocket.items[item.id] = count;
    savePocket();
  }

  const state = (i) => (i.count === 0 ? 'Out' : !i.one && i.count <= LOW ? 'Low' : '');

  function drawPack(focus) {
    $('pack').replaceChildren(...items.map((i) => {
      const b = el('button', { type: 'button', className: 'slot' },
        el('img', { src: `img/${i.id}.svg`, alt: '', width: 60, height: 55 }), `${i.name}: ${i.count}`);
      if (state(i)) b.append(el('span', { className: 'low', textContent: state(i) }));
      b.setAttribute('aria-pressed', i.id === open);
      b.addEventListener('click', () => { open = i.id; sfx('pick'); drawPack('slot'); });
      const li = el('li', {}, b);
      if (focus === 'slot' && i.id === open) queueMicrotask(() => b.focus({ preventScroll: true }));
      return li;
    }));
    const i = items.find((x) => x.id === open);
    const change = (label, by) => {
      const b = el('button', { type: 'button', className: 'small', textContent: label, disabled: by < 0 && i.count === 0 });
      b.addEventListener('click', () => { keep(i, i.count + by); sfx('pick'); drawPack(label); });
      return b;
    };
    const status = { Out: 'Out of stock', Low: 'Running low' }[state(i)] ?? 'In stock';
    // Books come from the shop, so they have no restock button.
    const actions = el('div', {}, change('Use one', -1), ...(i.id === 'book' ? [] : [change('Restock', 1)]));
    $('item').replaceChildren(el('h3', { textContent: i.name }), el('p', { textContent: i.text }), el('p', { textContent: `${i.count} left. ${status}.` }), actions);
    if (focus && focus !== 'slot') ([...actions.children].find((b) => b.textContent === focus && !b.disabled) ?? actions.lastChild).focus({ preventScroll: true });
  }

  /* Bookstore */
  const BOOKS = [
    { name: 'The Bug Stops Here', price: 8, color: '#ffc93c' },
    { name: 'Ride First, Debug Later', price: 5, color: '#8ccbf2' },
    { name: 'A Brief History of Semicolons', price: 6, color: '#fff6e0' },
    { name: 'It Works on My Machine', price: 7, color: '#9fd6c4' },
  ];
  const cart = new Map();
  const total = () => [...cart].reduce((sum, [book, n]) => sum + book.price * n, 0);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  function drawCart() {
    $('wallet').textContent = pocket.coins;
    $('cart').replaceChildren(...(cart.size ? [...cart].map(([book, n]) => {
      const less = el('button', { type: 'button', className: 'small', textContent: 'Remove' });
      less.setAttribute('aria-label', `Remove one ${book.name}`);
      less.addEventListener('click', () => {
        if (n > 1) cart.set(book, n - 1); else cart.delete(book);
        drawCart();
        ($('cart').querySelector('button') ?? $('shelf').querySelector('button')).focus({ preventScroll: true });
      });
      return el('li', {}, el('span', { textContent: `${n} × ${book.name}` }), less);
    }) : [el('li', { textContent: 'Empty. Pick a book from the shelf.' })]));
    const short = total() - pocket.coins;
    $('total').textContent = cart.size ? `Total: ${plural(total(), 'coin')}${short > 0 ? `. You need ${short} more.` : ''}` : '';
    $('checkout').disabled = !cart.size || short > 0;
  }

  $('shelf').append(...BOOKS.map((book) => {
    const add = el('button', { type: 'button', className: 'small', textContent: 'Add to cart' });
    add.setAttribute('aria-label', `Add to cart: ${book.name}`);
    add.addEventListener('click', () => {
      cart.set(book, (cart.get(book) ?? 0) + 1);
      $('receipt').textContent = '';
      sfx('pick');
      drawCart();
    });
    const cover = el('div', { className: 'cover', textContent: book.name });
    cover.style.background = book.color;
    return el('li', {}, cover, el('p', { textContent: plural(book.price, 'coin') }), add);
  }));

  $('checkout').addEventListener('click', () => {
    const count = [...cart.values()].reduce((a, b) => a + b, 0), paid = total();
    const books = items.find((i) => i.id === 'book');
    pocket.coins -= paid;
    keep(books, books.count + count);
    open = 'book';
    cart.clear();
    drawCart();
    drawPack();
    $('receipt').textContent = `Paid ${plural(paid, 'coin')}. Your ${count === 1 ? 'book is' : 'books are'} in the backpack.`;
    sfx('coin');
    unlock('shopper');
  });

  drawCart();
  drawPack();
}
