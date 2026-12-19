/* FindIt — community board logic (vanilla JS, no dependencies) */
const photoSet = window.FindItPhotos;

const storage = {
  read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } }
};

let userItems = storage.read('findit-items', []);
let savedIds = storage.read('findit-saved', []);
const all = () => [...userItems, ...sampleItems];

const state = { q: '', type: 'all', cat: 'all', sort: 'new' };
const $ = (id) => document.getElementById(id);
const itemGrid = $('items-grid'), savedGrid = $('saved-grid'), dialog = $('item-dialog');
let toastTimer;

const esc = (v = '') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (v) => v ? new Intl.DateTimeFormat('en', {day:'numeric', month:'short', year:'numeric'}).format(new Date(`${v}T12:00:00`)) : 'Date not added';

function showToast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
const updateSavedCount = () => { $('saved-count').textContent = savedIds.length; };

function cardMarkup(item) {
  const saved = savedIds.includes(item.id);
  return `
  <article class="item-card">
    <button class="save-item ${saved ? 'is-saved' : ''}" data-save="${esc(item.id)}" aria-label="${saved ? 'Remove from saved' : 'Save item'}" aria-pressed="${saved}">${icon('heart')}</button>
    <button class="item-image" data-detail="${esc(item.id)}" aria-label="View ${esc(item.title)}">
      <img loading="lazy" src="${esc(item.image || photoSet.notebook)}" alt="${esc(item.title)}">
      <span class="badge ${item.type}">${item.type === 'lost' ? 'Lost' : 'Found'}</span>
    </button>
    <div class="item-body">
      <span class="item-cat">${esc(item.category)}</span>
      <h3>${esc(item.title)}</h3>
      <span class="item-line">${icon('pin')} ${esc(item.place)}</span>
      <p class="item-desc">${esc(item.description)}</p>
      <div class="item-foot"><span>${fmt(item.date)}</span><button class="item-detail-link" data-detail="${esc(item.id)}">Details ${icon('arrow')}</button></div>
    </div>
  </article>`;
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  const list = all().filter(i =>
    (!q || `${i.title} ${i.place} ${i.description} ${i.category}`.toLowerCase().includes(q)) &&
    (state.cat === 'all' || i.category === state.cat) &&
    (state.type === 'all' || i.type === state.type));
  if (state.sort === 'az') list.sort((x, y) => x.title.localeCompare(y.title));
  else if (state.sort === 'old') list.sort((x, y) => x.date.localeCompare(y.date));
  else list.sort((x, y) => y.date.localeCompare(x.date));
  return list;
}

function renderDiscover() {
  const list = filtered();
  itemGrid.innerHTML = list.map(cardMarkup).join('');
  $('empty-message').classList.toggle('hidden', list.length > 0);
  $('result-count').innerHTML = `<strong>${list.length}</strong> ${list.length === 1 ? 'item' : 'items'} found`;
  bindCards(itemGrid);
}
function renderSaved() {
  const list = all().filter(i => savedIds.includes(i.id));
  savedGrid.innerHTML = list.map(cardMarkup).join('');
  $('saved-empty').classList.toggle('hidden', list.length > 0);
  bindCards(savedGrid);
}

function bindCards(root) {
  root.querySelectorAll('[data-save]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.save;
    savedIds = savedIds.includes(id) ? savedIds.filter(s => s !== id) : [...savedIds, id];
    storage.write('findit-saved', savedIds);
    updateSavedCount(); renderDiscover(); renderSaved();
    showToast(savedIds.includes(id) ? 'Saved.' : 'Removed from saved items.');
  }));
  root.querySelectorAll('[data-detail]').forEach(b => b.addEventListener('click', () => openItem(b.dataset.detail)));
}

function openItem(id) {
  const item = all().find(e => e.id === id);
  if (!item) return;
  $('dialog-content').innerHTML = `
  <div class="dialog-grid">
    <div class="dialog-photo"><img src="${esc(item.image || photoSet.notebook)}" alt="${esc(item.title)}"></div>
    <div class="dialog-copy">
      <div><span class="badge ${item.type}" style="position:static;display:inline-block">${item.type === 'lost' ? 'Lost' : 'Found'}</span></div>
      <h2>${esc(item.title)}</h2>
      <div class="dialog-meta">
        <span>${icon('tag')} ${esc(item.category)}</span>
        <span>${icon('pin')} ${esc(item.place)}</span>
        <span>${icon('calendar')} ${fmt(item.date)}</span>
      </div>
      <p>${esc(item.description)}</p>
      <div class="dialog-owner"><span class="owner-avatar">${esc((item.contactName || '?').slice(0,1).toUpperCase())}</span><span><strong>Posted by ${esc(item.contactName)}</strong><small>Community member (demo profile)</small></span></div>
      <div class="dialog-safety">${icon('shield')}<span>Verify ownership with a detail not shown in this listing, and meet in a public place.</span></div>
      <div class="dialog-actions">
        <button class="btn btn-primary" id="demo-contact">Contact poster</button>
        <button class="btn btn-ghost" id="copy-link" aria-label="Copy link">${icon('link')}</button>
      </div>
    </div>
  </div>`;
  dialog.showModal();
  $('demo-contact').addEventListener('click', () => { dialog.close(); showToast('Demo only: messaging is not connected yet.'); });
  $('copy-link').addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}?item=${encodeURIComponent(item.id)}`;
    try { await navigator.clipboard.writeText(url); showToast('Link copied.'); } catch { showToast('Could not copy the link.'); }
  });
}

function setView(name, scroll = true) {
  document.querySelectorAll('.app-view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
  if (name === 'saved') renderSaved();
  $('main-nav').classList.remove('open'); $('menu-toggle').setAttribute('aria-expanded', 'false');
  if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
document.querySelectorAll('[data-open-report]').forEach(b => b.addEventListener('click', () => {
  setView('report'); $('report-type').value = b.dataset.openReport;
}));
$('menu-toggle').addEventListener('click', () => {
  const open = $('main-nav').classList.toggle('open'); $('menu-toggle').setAttribute('aria-expanded', open);
});

/* Filters */
function syncControls() {
  $('search-items').value = state.q; $('sort-by').value = state.sort;
  document.querySelectorAll('.segmented button').forEach(b => b.classList.toggle('on', b.dataset.type === state.type));
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.cat === state.cat));
}
$('search-items').addEventListener('input', e => { state.q = e.target.value; renderDiscover(); });
$('sort-by').addEventListener('change', e => { state.sort = e.target.value; renderDiscover(); });
document.querySelectorAll('.segmented button').forEach(b => b.addEventListener('click', () => { state.type = b.dataset.type; syncControls(); renderDiscover(); }));
document.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => { state.cat = c.dataset.cat; syncControls(); renderDiscover(); }));
const clearAll = () => { Object.assign(state, { q: '', type: 'all', cat: 'all', sort: 'new' }); syncControls(); renderDiscover(); };
$('clear-filters').addEventListener('click', clearAll);
$('clear-filters-2').addEventListener('click', clearAll);

$('dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

/* Report form */
const form = $('report-form');
form.date.max = new Date().toISOString().slice(0, 10);
form.date.value = form.date.max;
form.image.addEventListener('input', () => {
  const p = $('img-preview'), v = form.image.value.trim();
  if (/^https?:\/\//i.test(v)) { p.src = v; p.classList.remove('hidden'); } else p.classList.add('hidden');
});
$('img-preview').addEventListener('error', e => e.target.classList.add('hidden'));

form.addEventListener('submit', (e) => {
  e.preventDefault();
  let ok = true;
  form.querySelectorAll('.field').forEach(f => {
    const input = f.querySelector('input,select,textarea');
    const bad = input && !input.checkValidity();
    f.classList.toggle('invalid', !!bad);
    if (bad) ok = false;
  });
  if (!form.confirm.checked) { ok = false; showToast('Please confirm the report is accurate.'); }
  if (!ok) { form.querySelector('.invalid input, .invalid select, .invalid textarea')?.focus(); return; }

  const d = new FormData(form);
  const item = {
    id: `user-${Date.now()}`, type: d.get('type'), title: d.get('title').trim(), category: d.get('category'),
    place: d.get('place').trim(), date: d.get('date'), description: d.get('description').trim(),
    image: (d.get('image') || '').trim() || photoSet.notebook, contactName: d.get('contactName').trim(), created: Date.now()
  };
  userItems = [item, ...userItems];
  storage.write('findit-items', userItems);
  form.reset(); form.date.value = form.date.max; $('img-preview').classList.add('hidden');
  clearAll(); setView('discover');
  showToast('Report published.');
});
form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('invalid'));

/* Init + URL parameters (index page links) */
const params = new URLSearchParams(location.search);
if (params.get('q')) state.q = params.get('q');
if (['lost', 'found'].includes(params.get('type'))) state.type = params.get('type');
syncControls(); updateSavedCount(); renderDiscover(); renderSaved();
if (['lost', 'found'].includes(params.get('mode'))) { setView('report', false); $('report-type').value = params.get('mode'); }
else if (['saved', 'guide', 'report'].includes(params.get('view'))) setView(params.get('view'), false);
if (params.get('item')) openItem(params.get('item'));
