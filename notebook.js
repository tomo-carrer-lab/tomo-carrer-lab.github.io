const tools = document.querySelector('#tools');
const search = document.querySelector('#search');
const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('.project')];
const menu = window.matchMedia('(min-width: 800px)');
const compact = value => value.normalize('NFKC').toLocaleLowerCase('ja').trim();
const text = cards.map(card => compact(card.textContent + ' ' + card.dataset.keywords));
let category = 'all';

function placeTools() {
  const slot = document.querySelector(menu.matches ? '#desktop-tools' : '#mobile-tools');
  slot.append(tools);
}
function showMatches() {
  const terms = compact(search.value).split(/\s+/u).filter(Boolean);
  let count = 0;
  cards.forEach((card, i) => {
    const matches = (category === 'all' || category === card.dataset.category) && terms.every(term => text[i].includes(term));
    card.hidden = !matches;
    if (matches) count++;
  });
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  document.querySelector('#count').textContent = count + '件';
  document.querySelector('#empty').hidden = count > 0;
}
filters.forEach(button => button.addEventListener('click', () => {
  category = button.dataset.filter;
  showMatches();
}));
search.addEventListener('input', showMatches);
document.querySelector('#reset').addEventListener('click', () => {
  search.value = '';
  category = 'all';
  showMatches();
  search.focus();
});
menu.addEventListener('change', placeTools);
placeTools();
tools.hidden = false;
showMatches();
