// Copy the email address.
const copy = document.getElementById('copy');
const said = document.getElementById('said');
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copy.dataset.email);
    said.textContent = 'Email copied.';
    unlock('contact');
  } catch {
    said.textContent = "Your browser didn't allow copying. Select the address above instead.";
  }
});
