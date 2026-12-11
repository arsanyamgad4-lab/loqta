/* لوحة إدارة المتجر: تحرير الكتالوج ونشره */
const LS = {
  hash: 'shopAdminHash',
  draft: 'shopDraft',
  gh: 'shopGithub',
  unlocked: 'shopUnlocked'
};
const $ = (id) => document.getElementById(id);

let data = null;
let editingId = null;
let imageDataUrl = '';

const sha256 = async (text) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

const setStatus = (el, msg, kind) => {
  const node = $(el);
  node.textContent = msg || '';
  node.className = 'status' + (kind ? ' ' + kind : '');
};

/* ---------- gate ---------- */
function showGate() {
  $('app').hidden = true;
  $('gate').hidden = false;
  const hasPass = !!localStorage.getItem(LS.hash);
  $('gate-title').textContent = hasPass ? 'ادخل كلمة السر' : 'اختار كلمة سر للوحة';
  $('gate-hint').textContent = hasPass
    ? 'الكلمة دي بتتخزن على الجهاز ده بس.'
    : 'الكلمة دي بتحمي اللوحة على الجهاز ده. لو نسيتها، امسح بيانات الموقع من المتصفح وحدد واحدة جديدة.';
  $('gate-btn').textContent = hasPass ? 'دخول' : 'حفظ و دخول';
}

async function gateSubmit() {
  const val = $('pass').value.trim();
  if (val.length < 4) { setStatus('gate-status', 'كلمة السر قصيرة، خليها أربع حروف على الأقل.', 'err'); return; }
  const stored = localStorage.getItem(LS.hash);
  if (!stored) {
    localStorage.setItem(LS.hash, await sha256(val));
    localStorage.setItem(LS.unlocked, '1');
    $('pass').value = '';
    start();
    return;
  }
  if (await sha256(val) === stored) {
    localStorage.setItem(LS.unlocked, '1');
    $('pass').value = '';
    start();
  } else {
    setStatus('gate-status', 'كلمة السر غلط.', 'err');
  }
}

/* ---------- data ---------- */
async function loadData() {
  const res = await fetch('data/products.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('failed');
  return res.json();
}

function persistDraft() {
  localStorage.setItem(LS.draft, JSON.stringify(data));
}

function currentData() {
  const draft = localStorage.getItem(LS.draft);
  if (draft) {
    try { return JSON.parse(draft); } catch (e) { /* ignore */ }
  }
  return data;
}

/* ---------- render ---------- */
function fillCats() {
  $('f-cat').innerHTML = data.categories.map((c) => {
    const nm = typeof c.name === 'string' ? c.name : (c.name.ar || c.name.en || c.id);
    return `<option value="${c.id}">${nm}</option>`;
  }).join('');
}

function renderList() {
  const d = currentData();
  $('count').textContent = d.products.length;
  $('list').innerHTML = d.products.map((p) => `
    <div class="item ${p.hidden ? 'hidden' : ''}" data-id="${p.id}">
      <img src="${p.image}" alt="">
      <div class="grow">
        <div class="nm">${(typeof p.name === 'string' ? p.name : (p.name.ar || p.name.en || ''))}</div>
        <div class="sub">${p.price ? p.price + ' جنيه' : 'من غير سعر'} · ${p.hidden ? 'مخفي' : 'ظاهر'}</div>
      </div>
      <button class="btn alt" data-act="edit" type="button">تعديل</button>
      <button class="btn alt" data-act="hide" type="button">${p.hidden ? 'إظهار' : 'إخفاء'}</button>
    </div>`).join('');
  $('list').querySelectorAll('button[data-act]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.closest('.item').dataset.id;
      if (b.dataset.act === 'edit') editProduct(id);
      else toggleHidden(id);
    });
  });
}

/* ---------- form ---------- */
function resetForm() {
  editingId = null;
  imageDataUrl = '';
  $('form-title').textContent = 'منتج جديد';
  ['f-name', 'f-name-en', 'f-blurb', 'f-blurb-en', 'f-price', 'f-image', 'f-link', 'f-badge', 'f-badge-en'].forEach((id) => { $(id).value = ''; });
  $('f-retailer').value = '';
  $('f-retailer-en').value = '';
  $('f-preview').hidden = true;
  setStatus('form-status', '');
}

function editProduct(id) {
  const p = currentData().products.find((x) => x.id === id);
  if (!p) return;
  editingId = id;
  imageDataUrl = '';
  $('form-title').textContent = 'تعديل: ' + p.name;
  const nm = typeof p.name === 'string' ? { ar: p.name, en: '' } : (p.name || {});
  const bl = typeof p.blurb === 'string' ? { ar: p.blurb, en: '' } : (p.blurb || {});
  const bd = typeof p.badge === 'string' ? { ar: p.badge, en: '' } : (p.badge || {});
  const rt = typeof p.retailer === 'string' ? { ar: p.retailer, en: '' } : (p.retailer || {});
  $('f-name').value = nm.ar || '';
  $('f-name-en').value = nm.en || '';
  $('f-cat').value = p.category || (data.categories[0] || {}).id;
  $('f-blurb').value = bl.ar || '';
  $('f-blurb-en').value = bl.en || '';
  $('f-price').value = p.price === null || p.price === undefined ? '' : p.price;
  $('f-retailer').value = rt.ar || '';
  $('f-retailer-en').value = rt.en || '';
  $('f-image').value = (p.image || '').startsWith('data:') ? '' : (p.image || '');
  $('f-link').value = p.link || '';
  $('f-badge').value = bd.ar || '';
  $('f-badge-en').value = bd.en || '';
  if (p.image) { $('f-preview').src = p.image; $('f-preview').hidden = false; }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const slug = (name) => name.trim().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}-]/gu, '').slice(0, 40) || ('p-' + Date.now());

function saveProduct() {
  const name = $('f-name').value.trim();
  const nameEn = $('f-name-en').value.trim();
  const link = $('f-link').value.trim();
  if (!name) { setStatus('form-status', 'المنتج محتاج اسم.', 'err'); return; }
  if (!link) { setStatus('form-status', 'المنتج محتاج لينك شراء.', 'err'); return; }
  const d = currentData();
  const image = imageDataUrl || $('f-image').value.trim() || 'assets/img/placeholder.svg';
  const rec = {
    id: editingId || slug(name),
    name: { ar: name, en: nameEn || name },
    category: $('f-cat').value,
    price: $('f-price').value === '' ? null : Number($('f-price').value),
    currency: 'EGP',
    blurb: { ar: $('f-blurb').value.trim(), en: $('f-blurb-en').value.trim() },
    image,
    retailer: { ar: $('f-retailer').value.trim(), en: $('f-retailer-en').value.trim() },
    link,
    badge: { ar: $('f-badge').value.trim(), en: $('f-badge-en').value.trim() },
    hidden: editingId ? (d.products.find((x) => x.id === editingId) || {}).hidden || false : false
  };
  if (editingId) {
    d.products = d.products.map((p) => (p.id === editingId ? rec : p));
  } else {
    if (d.products.some((p) => p.id === rec.id)) rec.id = rec.id + '-' + Date.now();
    d.products.unshift(rec);
  }
  data = d;
  persistDraft();
  renderList();
  resetForm();
  setStatus('form-status', 'اتحفظ في المسودة على الجهاز. للنشر على الموقع، اضغط «نشر على الموقع» تحت.', 'ok');
}

function toggleHidden(id) {
  const d = currentData();
  d.products = d.products.map((p) => (p.id === id ? { ...p, hidden: !p.hidden } : p));
  data = d;
  persistDraft();
  renderList();
}

/* ---------- export + publish ---------- */
function exportJson() {
  const blob = new Blob([JSON.stringify(currentData(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'products.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  setStatus('pub-status', 'الملف اتنزل. ارفعه مكان data/products.json في المستودع.', 'ok');
}

const b64 = (str) => btoa(String.fromCharCode(...new TextEncoder().encode(str)));

async function publish() {
  const cfg = JSON.parse(localStorage.getItem(LS.gh) || '{}');
  if (!cfg.owner || !cfg.repo || !cfg.token) {
    setStatus('pub-status', 'محتاج إعدادات GitHub الأول: الحساب، المستودع، والتوكن.', 'err');
    return;
  }
  const path = cfg.path || 'data/products.json';
  const branch = cfg.branch || 'main';
  const api = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${cfg.token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  setStatus('pub-status', 'بنشر…');
  try {
    const cur = await fetch(`${api}?ref=${branch}`, { headers });
    let sha;
    if (cur.ok) { sha = (await cur.json()).sha; }
    else if (cur.status !== 404) { throw new Error('read ' + cur.status); }
    const body = {
      message: 'تحديث كتالوج المتجر',
      content: b64(JSON.stringify(currentData(), null, 2)),
      branch
    };
    if (sha) body.sha = sha;
    const put = await fetch(api, { method: 'PUT', headers, body: JSON.stringify(body) });
    if (!put.ok) throw new Error('write ' + put.status);
    localStorage.removeItem(LS.draft);
    setStatus('pub-status', 'اتنشر. الموقع بياخد دقيقة تقريبًا يبني النسخة الجديدة.', 'ok');
    renderList();
  } catch (e) {
    setStatus('pub-status', 'النشر فشل (' + e.message + '). جرّب تنزيل الملف وترفعه بنفسك.', 'err');
  }
}

function saveSettings() {
  const cfg = {
    owner: $('s-owner').value.trim(),
    repo: $('s-repo').value.trim(),
    branch: $('s-branch').value.trim() || 'main',
    path: $('s-path').value.trim() || 'data/products.json',
    token: $('s-token').value.trim()
  };
  localStorage.setItem(LS.gh, JSON.stringify(cfg));
  setStatus('pub-status', 'إعدادات GitHub اتحفظت على الجهاز ده.', 'ok');
}

function loadSettings() {
  const cfg = JSON.parse(localStorage.getItem(LS.gh) || '{}');
  $('s-owner').value = cfg.owner || 'arsanyamgad4-lab';
  $('s-repo').value = cfg.repo || 'loqta';
  $('s-branch').value = cfg.branch || 'main';
  $('s-path').value = cfg.path || 'data/products.json';
  $('s-token').value = cfg.token || '';
}

/* ---------- boot ---------- */
async function start() {
  $('gate').hidden = true;
  $('app').hidden = false;
  try {
    if (!data) data = await loadData();
  } catch (e) {
    setStatus('pub-status', 'مش قادر أقرأ data/products.json.', 'err');
    return;
  }
  fillCats();
  loadSettings();
  renderList();
  resetForm();
}

function bind() {
  $('gate-btn').addEventListener('click', gateSubmit);
  $('pass').addEventListener('keydown', (e) => { if (e.key === 'Enter') gateSubmit(); });
  $('save-btn').addEventListener('click', saveProduct);
  $('reset-btn').addEventListener('click', resetForm);
  $('export-btn').addEventListener('click', exportJson);
  $('publish-btn').addEventListener('click', publish);
  $('save-settings').addEventListener('click', saveSettings);
  $('lock-btn').addEventListener('click', () => { localStorage.removeItem(LS.unlocked); showGate(); });
  $('f-file').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 700 * 1024) { setStatus('form-status', 'الصورة كبيرة. خليها أقل من سبعمية كيلو.', 'err'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      imageDataUrl = String(reader.result);
      $('f-preview').src = imageDataUrl;
      $('f-preview').hidden = false;
    };
    reader.readAsDataURL(file);
  });
}

bind();
if (localStorage.getItem(LS.unlocked) === '1') start(); else showGate();
