const tools = document.querySelector('#tools');
const search = document.querySelector('#search');
const filters = [...document.querySelectorAll('[data-filter]')];
const menu = window.matchMedia('(min-width: 800px)');
const compact = value => value.normalize('NFKC').toLocaleLowerCase('ja').trim();
let category = 'all';

function placeTools() {
  const slot = document.querySelector(menu.matches ? '#desktop-tools' : '#mobile-tools');
  slot.append(tools);
}
function showMatches() {
  const terms = compact(search.value).split(/\s+/u).filter(Boolean);
  let count = 0;
  document.querySelectorAll('.project').forEach(card => {
    const text = compact(card.textContent + ' ' + (card.dataset.keywords || ''));
    const matches = (category === 'all' || category === card.dataset.category) && terms.every(term => text.includes(term));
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

async function addPublishedSites() {
  const owner = 'tomo-carrer-lab';
  const origin = 'https://' + owner + '.github.io';
  const grid = document.querySelector('#projects');
  const listed = new Set([...grid.querySelectorAll('a.source')].map(link => link.href.replace(/\/$/, '').toLowerCase()));
  for (let page = 1; ; page++) {
    const response = await fetch('https://api.github.com/users/' + owner + '/repos?type=owner&per_page=100&page=' + page);
    if (!response.ok) return;
    const repos = await response.json();
    for (const repo of repos) {
      const sourceUrl = repo.html_url.toLowerCase();
      if (!repo.has_pages || repo.archived || repo.private || repo.name.toLowerCase() === owner + '.github.io' || listed.has(sourceUrl)) continue;
      const siteUrl = origin + '/' + encodeURIComponent(repo.name) + '/';
      const card = document.createElement('article');
      card.className = 'project green';
      card.dataset.category = 'other';
      card.innerHTML = '<div class="card-content"><span class="topic"><i></i>その他の作品</span><h3><a></a></h3><p></p></div><div class="actions"><a class="visit">サイトを開く</a><a class="source">ソース</a></div>';
      const heading = card.querySelector('h3 a');
      heading.href = siteUrl;
      heading.textContent = repo.name;
      card.querySelector('p').textContent = repo.description || '';
      card.querySelector('.visit').href = siteUrl;
      card.querySelector('.source').href = repo.html_url;
      grid.append(card);
      listed.add(sourceUrl);
      document.querySelector('[data-filter="other"]').hidden = false;
    }
    showMatches();
    if (repos.length < 100) return;
  }
}
// Curated projects stay usable when GitHub is unavailable or rate-limits a visitor.
addPublishedSites().catch(() => {});
