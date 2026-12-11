/* لقطة / Loqta — language switch */
(function () {
  const KEY = 'loqtaLang';
  const STR = {
    ar: {
      search: 'دوّر على أداة أو منتج…',
      searchLabel: 'بحث في المتجر',
      all: 'الكل',
      back: '→ رجوع للمتجر',
      buy: 'اشتري من',
      demo: 'نسخة تجريبية: المنتجات اللي تحت نماذج تصميم بأسعار تقديرية، والكتالوج الحقيقي لسه بيتجهز.',
      empty: 'مفيش نتايج للبحث ده. جرّب كلمة تانية أو اختار قسم تاني.',
      loading: 'بيتحمّل…',
      notFound: 'المنتج مش موجود',
      notFoundBody: 'يمكن اتشال أو اللينك قديم.',
      loadFail: 'مش قادر أحمّل الكتالوج دلوقتي. جرّب تحديث الصفحة.',
      shopTitle: 'أدوات المطبخ وتنظيم البيت',
      switchTo: 'English',
      pillPay: 'الدفع والشحن على المتجر الأصلي',
      buyHere: 'اشتريه من هنا',
      payNote: 'الشراء والدفع بيتم في المتجر الأصلي.',
      home: 'الرئيسية',
      fAbout: 'عن الموقع',
      fContact: 'تواصل',
      fReturns: 'الاستبدال والاسترجاع'
    },
    en: {
      search: 'Search for a tool or a product…',
      searchLabel: 'Search the shop',
      all: 'All',
      back: '← Back to the shop',
      buy: 'Buy from',
      demo: 'Preview build: the products below are design samples with estimated prices. The real catalogue is still being filled.',
      empty: 'No results for that search. Try another word or another category.',
      loading: 'Loading…',
      notFound: 'Product not found',
      notFoundBody: 'It may have been removed, or the link is old.',
      loadFail: "Couldn't load the catalogue. Try refreshing the page.",
      shopTitle: 'Kitchen tools and home organisation',
      switchTo: 'العربية',
      pillPay: 'Payment and delivery happen on the retailer',
      buyHere: 'Buy it here',
      payNote: 'Buying and payment happen at the original store.',
      home: 'Home',
      fAbout: 'About',
      fContact: 'Contact',
      fReturns: 'Returns'
    }
  };
  const get = () => localStorage.getItem(KEY) === 'en' ? 'en' : 'ar';
  const set = (l) => { localStorage.setItem(KEY, l === 'en' ? 'en' : 'ar'); };
  const t = (key) => (STR[get()] || STR.ar)[key] || key;
  const pick = (v) => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string') return v;
    return v[get()] || v.ar || v.en || '';
  };
  const apply = () => {
    const l = get();
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  };
  window.LOQTA = { get, set, t, pick, apply, STR };
  apply();
})();
