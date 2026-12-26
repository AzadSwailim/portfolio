// Click the character to make it jump.
const player = document.querySelector('.player');
let jumps = 0;
player.addEventListener('click', () => {
  player.classList.add('jump');
  sfx('jump');
  jumps += 1;
  if (jumps === 5) unlock('bouncy');
});
player.addEventListener('animationend', () => player.classList.remove('jump'));
