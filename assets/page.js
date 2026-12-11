/* لقطة / Loqta — shared bits for the static pages */
(function () {
  const KEY = 'loqtaLang';
  const lang = () => (localStorage.getItem(KEY) === 'en' ? 'en' : 'ar');

  function apply() {
    const l = lang();
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-lang]').forEach((el) => {
      el.hidden = el.getAttribute('data-lang') !== l;
    });
    const btn = document.getElementById('lang');
    if (btn) btn.textContent = l === 'en' ? 'العربية' : 'English';
    document.title = (l === 'en' ? (document.body.dataset.titleEn || '') : (document.body.dataset.titleAr || '')) || document.title;
  }

  function toggle() {
    localStorage.setItem(KEY, lang() === 'en' ? 'ar' : 'en');
    apply();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('lang');
    if (btn) btn.addEventListener('click', toggle);
    apply();
    loadContact();
  });

  function loadContact() {
    fetch('data/products.json', { cache: 'no-cache' })
      .then((r) => r.json())
      .then((d) => {
        const c = (d.site && d.site.contact) || {};
        const box = document.getElementById('contact-box');
        if (!box) return;
        const wa = (c.whatsapp || '').replace(/[^0-9]/g, '');
        const mail = c.email || '';
        if (!wa && !mail) return;
        box.innerHTML = '';
        if (wa) {
          const a = document.createElement('a');
          a.href = 'https://wa.me/' + wa;
          a.textContent = 'WhatsApp: +' + wa;
          box.appendChild(a);
        }
        if (mail) {
          const a = document.createElement('a');
          a.href = 'mailto:' + mail;
          a.textContent = mail;
          box.appendChild(a);
        }
        box.hidden = false;
      })
      .catch(() => {});
  }
})();
