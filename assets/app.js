const state = { data: null, cat: 'all', q: '' };
const L = () => window.LOQTA.get();
const T = (k) => window.LOQTA.t(k);
const P = (v) => window.LOQTA.pick(v);

const money = (n, cur) => {
  if (n === null || n === undefined || n === '') return L() === 'ar' ? 'السعر على المتجر' : 'Price on the retailer';
  const loc = L() === 'ar' ? 'ar-EG' : 'en-EG';
  const s = new Intl.NumberFormat(loc, { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2 }).format(Number(n));
  return L() === 'ar' ? `${s} ${cur === 'EGP' ? 'جنيه' : cur}` : `EGP ${s}`;
};

async function load() {
  const res = await fetch('data/products.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('catalogue failed');
  return res.json();
}

function paintStatic(data) {
  document.title = P(data.site.name) + ' · ' + (L() === 'ar' ? 'Loqta' : 'لقطة');
  document.getElementById('brand-name').textContent = P(data.site.name);
  document.getElementById('tagline').textContent = P(data.site.tagline);
  document.getElementById('lead-note').textContent = L() === 'ar'
    ? 'كل منتج هنا بيفتح على صفحته في المتجر الأصلي. مفيش سلة ولا دفع على الموقع ده.'
    : 'Every product opens on its page at the retailer. There is no cart and no checkout on this site.';
  document.getElementById('q').placeholder = T('search');
  document.getElementById('q').setAttribute('aria-label', T('searchLabel'));
  document.getElementById('lang').textContent = T('switchTo');
  document.getElementById('foot-disclose').textContent = P(data.site.disclosure);
  document.getElementById('foot-note').textContent = P(data.site.note);
  const setTxt = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = T(key); };
  setTxt('f-home', 'home'); setTxt('f-about', 'fAbout'); setTxt('f-contact', 'fContact'); setTxt('f-returns', 'fReturns');
  document.getElementById('empty').textContent = T('empty');
  const strip = document.getElementById('demo-strip');
  const hasDemo = data.products.some((p) => p.demo);
  strip.hidden = !hasDemo;
  if (hasDemo) document.getElementById('demo-text').textContent = T('demo');
}

function renderCats(data) {
  const box = document.getElementById('cats');
  const items = [{ id: 'all', name: { ar: T('all'), en: T('all') } }, ...data.categories];
  box.innerHTML = items.map((c) =>
    `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === state.cat}">${P(c.name)}</button>`
  ).join('');
  box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    state.cat = b.dataset.cat;
    box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === state.cat)));
    renderGrid();
  }));
}

function renderGrid() {
  const { products, categories } = state.data;
  const catName = (id) => P((categories.find((c) => c.id === id) || {}).name || '');
  const q = state.q.trim().toLowerCase();
  const list = products.filter((p) => !p.hidden)
    .filter((p) => state.cat === 'all' || p.category === state.cat)
    .filter((p) => !q || (P(p.name) + ' ' + P(p.blurb) + ' ' + catName(p.category)).toLowerCase().includes(q));
  document.getElementById('empty').hidden = list.length > 0;
  document.getElementById('grid').innerHTML = list.map((p) => {
    const badge = P(p.badge);
    return `
    <a class="card" href="product.html?id=${encodeURIComponent(p.id)}">
      <div class="card-img">${badge ? `<span class="badge">${badge}</span>` : ''}
        <img src="${p.image}" alt="${P(p.name)}" loading="lazy" width="400" height="400">
      </div>
      <div class="card-body">
        <div class="card-name">${P(p.name)}</div>
        <div class="card-blurb">${P(p.blurb) || catName(p.category)}</div>
        <div class="price">${money(p.price, p.currency)}</div>
      </div>
    </a>`;
  }).join('');
}

function boot() {
  load().then((data) => {
    state.data = data;
    paintStatic(data);
    renderCats(data);
    renderGrid();
    document.getElementById('q').addEventListener('input', (e) => { state.q = e.target.value; renderGrid(); });
    document.getElementById('lang').addEventListener('click', () => {
      window.LOQTA.set(L() === 'ar' ? 'en' : 'ar');
      window.LOQTA.apply();
      paintStatic(data);
      renderCats(data);
      renderGrid();
    });
  }).catch(() => {
    document.getElementById('grid').innerHTML = `<p class="empty">${T('loadFail')}</p>`;
  });
}
boot();
