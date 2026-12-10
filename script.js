// North Star Bakery: favorites, product preference, and request validation.
const products = ['Breads', 'Pastries', 'Cakes'];
const storageKeys = { favorites: 'northStarFavorites', preference: 'northStarPreference' };
function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function saveStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}
const saved = readStorage(storageKeys.favorites, []);
let favorites = Array.isArray(saved) ? products.filter(item => saved.includes(item)) : [];
function renderFavorites() {
  const list = document.querySelector('#favorite-list');
  list.replaceChildren();
  document.querySelector('#favorite-count').textContent = favorites.length;
  for (const name of favorites.length ? favorites : ['No favorites saved yet.']) {
    const item = document.createElement('li');
    item.textContent = name;
    list.append(item);
  }
  document.querySelectorAll('.favorite-button').forEach(button => {
    const active = favorites.includes(button.dataset.product);
    button.setAttribute('aria-pressed', String(active));
    button.textContent = `${active ? 'Remove' : 'Save'} ${button.dataset.product}`;
  });
}
function toggleFavorite(name) {
  if (!products.includes(name)) return;
  favorites = favorites.includes(name) ? favorites.filter(item => item !== name) : [...favorites, name];
  const success = saveStorage(storageKeys.favorites, favorites);
  renderFavorites();
  if (!success) document.querySelector('#favorite-list').append(' (Storage unavailable.)');
}
function initProducts() {
  const preference = document.querySelector('#preference');
  const remembered = readStorage(storageKeys.preference, '');
  preference.value = products.includes(remembered) ? remembered : '';
  const status = document.querySelector('#preference-status');
  status.textContent = preference.value ? `Remembered preference: ${preference.value}` : 'Choose a category to remember.';
  preference.addEventListener('change', () => {
    const success = saveStorage(storageKeys.preference, preference.value);
    status.textContent = success ? (preference.value ? `Saved preference: ${preference.value}` : 'Preference cleared.') : 'Preference could not be saved.';
  });
  document.querySelectorAll('.favorite-button').forEach(button => button.addEventListener('click', () => toggleFavorite(button.dataset.product)));
  renderFavorites();
}
const validationRules = {
  name: value => value.trim().length < 2 ? 'Enter your full name (at least 2 characters).' : '',
  email: value => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? 'Enter a valid email address.' : '',
  request: value => !['preorder', 'question'].includes(value) ? 'Choose a request type.' : '',
  details: value => value.trim().length < 10 ? 'Enter at least 10 characters about your request.' : ''
};
function validateField(id) {
  const field = document.getElementById(id);
  const message = validationRules[id](field.value);
  document.getElementById(`${id}-error`).textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}
function initForm(form) {
  form.noValidate = true;
  const status = document.querySelector('#form-status');
  const fields = Object.keys(validationRules);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = fields.filter(id => !validateField(id));
    if (invalid.length) {
      status.textContent = 'Please correct the highlighted fields.';
      document.getElementById(invalid[0]).focus();
    } else {
      status.textContent = 'Request validated successfully. This practice form does not send orders.';
    }
  });
  fields.forEach(id => {
    const field = document.getElementById(id);
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) validateField(id);
      status.textContent = '';
    });
  });
}
if (document.querySelector('#saved-panel')) initProducts();
const form = document.querySelector('#request-form');
if (form) initForm(form);
