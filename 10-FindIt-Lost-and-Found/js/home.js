/* Home page behaviour */
(function () {
  const lost = sampleItems.filter(i => i.type === 'lost').length;
  const found = sampleItems.length - lost;
  document.getElementById('stat-total').textContent = sampleItems.length;
  document.getElementById('stat-lost').textContent = lost;
  document.getElementById('stat-found').textContent = found;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = v => new Intl.DateTimeFormat('en', {day:'numeric', month:'short'}).format(new Date(v + 'T12:00:00'));

  // newest 8 by date
  const latest = [...sampleItems].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  document.getElementById('home-grid').innerHTML = latest.map(i => `
    <article class="item-card">
      <a class="item-image" href="app.html?item=${esc(i.id)}" aria-label="View ${esc(i.title)}">
        <img loading="lazy" src="${esc(i.image)}" alt="${esc(i.title)}">
        <span class="badge ${i.type}">${i.type === 'lost' ? 'Lost' : 'Found'}</span>
      </a>
      <div class="item-body">
        <span class="item-cat">${esc(i.category)}</span>
        <h3>${esc(i.title)}</h3>
        <span class="item-line">${icon('pin')} ${esc(i.place)}</span>
        <div class="item-foot"><span>${fmt(i.date)}</span><a class="item-detail-link" href="app.html?item=${esc(i.id)}">Details ${icon('arrow')}</a></div>
      </div>
    </article>`).join('');

  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', e => { if (e.target.tagName === 'A') nav.classList.remove('open'); });
})();
