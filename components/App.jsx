/* global React, ReactDOM, DATA, CHROME, FILTERS, CARDS, MODAL, I18N */
const { useState, useEffect, useMemo } = React;
const { TopBar, Hero, BrandStrip, BrandCarousel, OutletBanner, Selections, Footer } = CHROME;
const { Filters } = FILTERS;
const { GridCard, EditorialCard, ListRow } = CARDS;
const { QuickView } = MODAL;
const { I18nProvider, useI18n } = I18N;

// New Year theme (red product area, snow, music button) until this moment.
const XMAS_ON = Date.now() < Date.parse('2027-01-01T00:00:00+03:00') || /[?&]xmas=1/.test(location.search);


// Category rows for the default catalogue view
const CAT_ROWS = [
  { key: 'sofas', tr: 'Kanepeler', en: 'Sofas', test: p => p.category === 'Sofas', filter: { category: 'Sofas' } },
  { key: 'arm', tr: 'Koltuklar & Puflar', en: 'Armchairs & Poufs', test: p => ['Armchairs', 'Poufs & Ottomans'].includes(p.category), filter: { categories: ['Armchairs', 'Poufs & Ottomans'] } },
  { key: 'chairs', tr: 'Sandalyeler', en: 'Chairs', test: p => p.category === 'Chairs', filter: { category: 'Chairs' } },
  { key: 'tables', tr: 'Masalar & Konsollar', en: 'Tables & Consoles', test: p => p.category === 'Tables & Consoles', filter: { category: 'Tables & Consoles' } },
  { key: 'coffee', tr: 'Sehpalar', en: 'Coffee & Side Tables', test: p => p.category === 'Coffee & Side Tables', filter: { category: 'Coffee & Side Tables' } },
  { key: 'beds', tr: 'Yatak, Şezlong & Depolama', en: 'Beds, Daybeds & Storage', test: p => ['Beds & Daybeds', 'Storage & Bookcases'].includes(p.category), filter: { categories: ['Beds & Daybeds', 'Storage & Bookcases'] } },
  { key: 'light', tr: 'Aydınlatma', en: 'Lighting', test: p => p.section === 'LIGHTING', filter: { section: 'LIGHTING' } },
  { key: 'outdoor', tr: 'Dış Mekan', en: 'Outdoor', test: p => p.section === 'OUTDOOR', filter: { section: 'OUTDOOR' } },
  { key: 'rugs', tr: 'Halılar', en: 'Rugs', test: p => ['Rugs', 'Outdoor Rugs'].includes(p.category), filter: { categories: ['Rugs', 'Outdoor Rugs'] } },
  { key: 'objects', tr: 'Objeler', en: 'Objects', test: p => p.category === 'Objects & Vases', filter: { category: 'Objects & Vases' } },
];

// Render a string, turning any email address into a mailto: link.
function linkifyEmail(text) {
  const parts = String(text).split(/([\w.+-]+@[\w.-]+\.\w+)/g);
  return parts.map((p, i) =>
    /^[\w.+-]+@[\w.-]+\.\w+$/.test(p)
      ? <a key={i} href={'mailto:' + p} className="faq-item__mail">{p}</a>
      : p
  );
}

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "cardStyle": "framed",
  "accent": "cognac",
  "typography": "modern",
  "density": "roomy",
  "showLifeOnHover": true
}/*EDITMODE-END*/;

function App() {
  const { t, lang } = useI18n();
  const [catalogue, setCatalogue] = useState([]);
  const [filters, setFilters] = useState({
    section: 'All',
    category: null,
    brand: null,
    minDiscount: 0,
    discountBand: 'any',
    sort: 'featured',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState(() => {
    const v = localStorage.getItem('dekupe.view');
    return (v === 'grid' || v === 'list') ? v : 'grid';
  });
  const [openProduct, setOpenProduct] = useState(null);
  const [savedIds, setSavedIds] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('dekupe.saved') || '[]')); }
    catch { return new Set(); }
  });
  const [cartIds, setCartIds] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('dekupe.cart') || '[]')); }
    catch { return new Set(); }
  });
  const [tweaks, setTweaks] = useState(TWEAK_DEFAULTS);
  const [tweakOpen, setTweakOpen] = useState(false);
  const [infoPanel, setInfoPanel] = useState(null); // { group: 'services'|'house', idx }
  const [savedTrayOpen, setSavedTrayOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [selectionsOpen, setSelectionsOpen] = useState(false);
  const [toast, setToast] = useState(null); // { msg, action?: { label, onClick } }
  const [page, setPage] = useState(1);
  const [subFiltOpen, setSubFiltOpen] = useState(false);
  const [flatAll, setFlatAll] = useState(false); // 'Tüm ürünleri gör': plain list instead of category rows
  const PAGE_SIZE = 24;

  // Load catalogue
  useEffect(() => {
    // thumbs.json (made by tools/make_thumbs.py): small photos for cards and the moving banner,
    // and which cutouts have a white background.
    const bundled = typeof window.__resolveCatalogue__ === 'function'; // standalone preview: inlined JSON + blob URLs
    const thumbs = fetch('data/thumbs.json?v=1222d').then(r => r.json()).catch(() => ({ have: [], white: [] }));
    const cat = bundled ? Promise.resolve(window.__resolveCatalogue__()) : fetch('data/catalogue.json?v=1222d').then(r => r.json());
    Promise.all([cat, thumbs])
      .then(([d, th]) => {
        const have = new Set(th.have || []), white = new Set(th.white || []);
        d = d.map(p => {
          const b = p.dekupe ? p.dekupe.split('/').pop().replace(/\.[a-z]+$/i, '.webp') : null;
          if (!b || !have.has(b)) return p;
          return { ...p, thumb: bundled ? undefined : 'photos/thumb/' + b, white: white.has(b) };
        });
        window.CAT_COUNT = d.length; window.CAT_BRANDS = new Set(d.map(p => p.brand)).size;
        setCatalogue(window.PROMO ? window.PROMO.applyPromo(d) : d);
      });
  }, []);

  // Persist state
  useEffect(() => { localStorage.setItem('dekupe.view', view); }, [view]);
  useEffect(() => { localStorage.setItem('dekupe.saved', JSON.stringify([...savedIds])); }, [savedIds]);
  useEffect(() => { localStorage.setItem('dekupe.cart', JSON.stringify([...cartIds])); }, [cartIds]);

  // Apply theme tweaks to document
  useEffect(() => {
    document.body.dataset.accent = tweaks.accent;
    document.body.dataset.density = tweaks.density;
    document.body.dataset.typography = tweaks.typography;
  }, [tweaks]);

  // Tweaks host protocol
  useEffect(() => {
    const handler = (e) => {
      if (e.data?.type === '__activate_edit_mode') setTweakOpen(true);
      if (e.data?.type === '__deactivate_edit_mode') setTweakOpen(false);
    };
    window.addEventListener('message', handler);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', handler);
  }, []);

  const updateTweak = (key, val) => {
    const next = { ...tweaks, [key]: val };
    setTweaks(next);
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { [key]: val } }, '*');
  };

  // Filtered + sorted products
  const visible = useMemo(() => {
    let list = catalogue;
    if (filters.section !== 'All') list = list.filter(p => p.section === filters.section);
    if (filters.category) list = list.filter(p => p.category === filters.category);
    if (filters.categories && filters.categories.length) list = list.filter(p => filters.categories.includes(p.category));
    if (filters.brand) list = list.filter(p => p.brand === filters.brand);
    if (filters.newOnly) list = list.filter(p => p.added === filters.newOnly);
    if (filters.discountBand && filters.discountBand !== 'any') {
      const bandTests = {
        '15-29': p => p.discountPct >= 15 && p.discountPct < 30,
        '30-44': p => p.discountPct >= 30 && p.discountPct < 45,
        '45-59': p => p.discountPct >= 45 && p.discountPct < 60,
        '60-plus': p => p.discountPct >= 60,
      };
      (window.DISCOUNT_BANDS || []).forEach(b => { bandTests[b.key] = p => (p.discountPct || 0) >= b.min && (p.discountPct || 0) <= b.max; });
      const t = bandTests[filters.discountBand];
      if (t) list = list.filter(t);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    list = [...list];
    switch (filters.sort) {
      case 'discount': list.sort((a, b) => b.discountPct - a.discountPct); break;
      case 'price-low': list.sort((a, b) => a.saleEur - b.saleEur); break;
      case 'price-high': list.sort((a, b) => b.saleEur - a.saleEur); break;
      case 'brand': list.sort((a, b) => a.brand.localeCompare(b.brand)); break;
      default: break;
    }
    return list;
  }, [catalogue, filters, searchQuery]);

  // Flat list of lifestyle/product images for the 3D hero cube.
  // The cube has 6 faces × 9 tiles = 54 slots — cap at 54 so we don't
  // trigger the browser to fetch hundreds of images on page load.
  const cubeImages = useMemo(() => {
    const seen = new Set();
    const out = [];
    catalogue.forEach(p => {
      (p.lifes || []).forEach(src => {
        if (out.length < 54 && src && !seen.has(src)) { seen.add(src); out.push(src); }
      });
    });
    catalogue.forEach(p => {
      if (out.length < 54 && p.dekupe && !seen.has(p.dekupe)) { seen.add(p.dekupe); out.push(p.thumb || p.dekupe); }
    });
    return out;
  }, [catalogue]);

  // Two full-bleed lifestyle images per section card (base + hover swap).
  const pickerImages = useMemo(() => {
    const imgsFor = (pred, n = 2) => {
      const out = [];
      const push = (s) => { if (s && out.indexOf(s) === -1) out.push(s); };
      catalogue.forEach(p => { if (out.length < n && pred(p)) (p.lifes || []).forEach(s => { if (out.length < n) push(s); }); });
      catalogue.forEach(p => { if (out.length < n && pred(p) && p.dekupe) push(p.thumb || p.dekupe); });
      return out.slice(0, n);
    };
    const objects = imgsFor(p => /vase|object|lamp|light|bowl|console|shelf|table/i.test((p.category || '') + ' ' + (p.name || '')));
    return {
      indoor: imgsFor(p => p.section === 'INDOOR'),
      lighting: ['photos/life/flos-overlap-s2-life.webp', 'photos/life/dcw-here-comes-the-sun-life.webp'],
      outdoor: [
        'photos/life/bb-bay-small-armchair-life-2.webp',
        'photos/life/bb-mirto-outdoor-life1.webp',
      ],
      all: objects.length >= 2 ? objects : imgsFor(() => true),
    };
  }, [catalogue]);

  // Reset to page 1 whenever filters/search/sort change
  useEffect(() => { setPage(1); }, [filters, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const pageItems = useMemo(
    () => visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [visible, page]
  );

  const goToPage = (n) => {
    const next = Math.min(Math.max(1, n), totalPages);
    setPage(next);
    setTimeout(() => {
      document.querySelector('.catalogue-main__grid-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const showToast = (msg, action) => {
    setToast({ msg, action });
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => setToast(null), 4000);
  };

  const toggleSave = (product) => {
    setSavedIds(prev => {
      const n = new Set(prev);
      const wasSaved = n.has(product.id);
      wasSaved ? n.delete(product.id) : n.add(product.id);
      if (wasSaved) {
        showToast(`Removed "${product.name}" from your list`);
      } else {
        showToast(`Added "${product.name}" to your list`, {
          label: 'View list',
          onClick: () => { setToast(null); setSavedTrayOpen(true); }
        });
      }
      return n;
    });
  };

  const [inquiryProduct, setInquiryProduct] = useState(null);
  const addToCart = (product) => {
    setCartIds(prev => new Set([...prev, product.id]));
    setOpenProduct(null);
    showToast(t.reserveMail.toast(product));
  };

  const resetFilters = () => {
    setFilters({ section: 'All', category: null, brand: null, newOnly: null, minDiscount: 0, discountBand: 'any', sort: 'featured' });
    setSearchQuery('');
  };

  // Scroll grid back into view when the visible count changes (filter/search/sort applied).
  const prevCountRef = React.useRef(visible.length);
  useEffect(() => {
    if (prevCountRef.current !== visible.length && catalogue.length > 0) {
      const grid = document.querySelector('.catalogue-main__grid-wrap');
      if (grid) {
        const rect = grid.getBoundingClientRect();
        // Only re-align if user is already past the top of the grid
        if (rect.top < 0) {
          const top = window.scrollY + rect.top - 90;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    }
    prevCountRef.current = visible.length;
  }, [visible.length, catalogue.length]);

  // Default view (nothing selected): one swipeable row per category instead of one endless list.
  const rowsMode = !flatAll && view === 'grid' && !searchQuery && filters.section === 'All' && !filters.category &&
    !(filters.categories && filters.categories.length) && !filters.brand && !filters.newOnly &&
    (!filters.discountBand || filters.discountBand === 'any') && !filters.minDiscount &&
    (!filters.sort || filters.sort === 'featured');

  if (catalogue.length === 0) {
    return (
      <div className="loading">
        <span>{t.loading}</span>
      </div>
    );
  }

  return (
    <div className="app">
      <TopBar
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
        cartCount={savedIds.size}
        onBagClick={() => setSavedTrayOpen(true)}
        onOpenFilters={() => setMobileFiltersOpen(true)}
        products={catalogue}
        onFilter={(patch) => {
          setSelectionsOpen(false);
          setFilters({ ...filters, section: 'All', category: null, categories: null, brand: null, newOnly: null, discountBand: 'any', minDiscount: 0, ...patch });
          setTimeout(() => {
            document.querySelector('.catalogue-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 50);
        }}
        onNav={(key) => {
          if (key !== 'brands') setSelectionsOpen(false);
          const scrollToCatalogue = () => setTimeout(() => {
            document.querySelector('.catalogue-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 50);
          if (key === 'indoor') {
            setFilters({ ...filters, section: 'INDOOR', category: null, categories: null });
            scrollToCatalogue();
          } else if (key === 'outdoor') {
            setFilters({ ...filters, section: 'OUTDOOR', category: null, categories: null });
            scrollToCatalogue();
          } else if (key === 'lighting') {
            setFilters({ ...filters, section: 'LIGHTING', category: null, categories: null });
            scrollToCatalogue();
          } else if (key === 'office') {
            setFilters({ ...filters, section: 'OFFICE', category: null, categories: null });
            scrollToCatalogue();
          } else if (key === 'objects') {
            setFilters({ ...filters, section: 'All', category: 'Objects & Vases', categories: null });
            scrollToCatalogue();
          } else if (key === 'rugs') {
            setFilters({ ...filters, section: 'All', category: null, categories: ['Rugs', 'Outdoor Rugs'] });
            scrollToCatalogue();
          } else if (key === 'brands') {
            setBrandsOpen(true);
          } else if (key === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />

      {selectionsOpen ? (
        <Selections
          products={catalogue}
          onOpen={(p) => setOpenProduct(p)}
          onAll={() => {
            setSelectionsOpen(false);
            setFilters({ ...filters, section: 'All', category: null, categories: null, brand: null, newOnly: null, discountBand: 'any', sort: 'featured' });
            setTimeout(() => document.querySelector('.catalogue-main')?.scrollIntoView({ block: 'start' }), 80);
          }}
          onSelection={(patch) => {
            setSelectionsOpen(false);
            setFilters({ ...filters, section: 'All', category: null, categories: null, brand: null, newOnly: null, discountBand: 'any', ...patch });
            setTimeout(() => document.querySelector('.catalogue-main')?.scrollIntoView({ block: 'start' }), 80);
          }}
        />
      ) : (<>
      {window.PROMO && window.PROMO.promoActive() && <div className="hero__lead--promo promo-top"><window.PROMO.PromoHero/></div>}
      <OutletBanner
        products={catalogue}
        onOpen={(p) => setOpenProduct(p)}
        onExplore={() => setSelectionsOpen(true)}
      />

      <Hero
        view={view}
        setView={setView}
        cubeImages={cubeImages}
        pickerImages={pickerImages}
        section={filters.section}
        setSection={(s) => {
          setFilters({ ...filters, section: s, category: null });
          // scroll to catalogue after pick
          setTimeout(() => {
            document.querySelector('.catalogue-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 50);
        }}
        counts={{
          indoor: catalogue.filter(p => p.section === 'INDOOR').length,
          outdoor: catalogue.filter(p => p.section === 'OUTDOOR').length,
          lighting: catalogue.filter(p => p.section === 'LIGHTING').length,
          total: catalogue.length,
        }}
      />


      {/* New Year look for the product area: on until 1 January 2027 (Istanbul) */}
      <div className={'catalogue-zone' + (XMAS_ON ? ' is-xmas' : '')}>
      <main className="catalogue-main">
        <div className="catalogue-main__layout">
          <button
            className="filters__mobile-toggle"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="17" x2="14" y2="17"/>
            </svg>
            {lang === 'tr' ? 'Filtrele & Sırala' : 'Filter & Sort'}
          </button>

          <div className={'catalogue-main__filters' + (mobileFiltersOpen ? ' is-open' : '')}>
            <div className="filters__backdrop" onClick={() => setMobileFiltersOpen(false)}/>
            <div className="filters__drawer">
              <div className="filters__drawer-head">
                <span>{lang === 'tr' ? 'Filtrele & Sırala' : 'Filter & Sort'}</span>
                <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close">×</button>
              </div>
              <Filters products={catalogue} filters={filters} setFilters={setFilters} resetFilters={resetFilters}/>
              <button className="filters__drawer-apply" onClick={() => setMobileFiltersOpen(false)}>
                {lang === 'tr' ? `${visible.length} ürünü göster` : `Show ${visible.length} pieces`}
              </button>
            </div>
          </div>

          <section className="catalogue-main__grid-wrap">
            {window.PROMO && window.PROMO.promoActive() && <window.PROMO.PromoStrip/>}
            {(() => {
              const tr = lang === 'tr';
              const secLabel = { INDOOR: t.hero.indoorTitle, OUTDOOR: t.hero.outdoorTitle, LIGHTING: t.hero.lightingTitle, OFFICE: t.hero.officeTitle };
              const band = filters.discountBand && filters.discountBand !== 'any' ? filters.discountBand : null;
              const bandLabel = band && (/plus$/.test(band) ? (tr ? `%${parseInt(band)} ve üzeri indirim` : `${parseInt(band)}%+ off`)
                : band === 'under-30' ? (tr ? '%30 altı indirim' : 'under 30% off')
                : (tr ? `%${band.replace('-', '–')} indirim` : `${band.replace('-', '–')}% off`));
              const parts = [
                filters.section !== 'All' && secLabel[filters.section],
                filters.category,
                filters.categories && filters.categories.length && (filters.categories.join() === 'Rugs,Outdoor Rugs' ? (tr ? 'Halılar' : 'Rugs') : filters.categories.join(', ')),
                filters.brand,
                bandLabel,
                filters.newOnly && 'New Arrivals',
                searchQuery && `“${searchQuery}”`,
              ].filter(Boolean);
              return (
                <>
                <div className="catalogue-main__breadcrumb">
                  <div className="crumbs">
                    {parts.length === 0
                      ? <span className="crumbs__current">{t.breadcrumb.whole}</span>
                      : parts.map((x, i) => (
                          <span key={i} className={i === parts.length - 1 ? 'crumbs__current' : 'crumbs__part'}>{x}</span>
                        ))}
                    {parts.length === 0 && view === 'grid' && (
                      <button type="button" className="crumbs__toggle" onClick={() => { setFlatAll(!flatAll); setPage(1); }}>
                        {flatAll ? (tr ? 'Kategorilere göre gör' : 'View by category') : (tr ? 'Tüm ürünleri gör →' : 'See all pieces →')}
                      </button>
                    )}
                    {parts.length > 0 && (
                      <button type="button" className="crumbs__all" onClick={resetFilters}>
                        {tr ? 'Tümü' : 'All'} <span aria-hidden="true">×</span>
                      </button>
                    )}
                  </div>
                  <strong>{visible.length} {t.breadcrumb.pieces}</strong>
                </div>
                {(() => {
                  // Sub-category chips for the open section (e.g. Aydınlatma → Table Lamps, Floor Lamps …)
                  const RUGS = ['Rugs', 'Outdoor Rugs'];
                  const isRugs = filters.section === 'All' && ((filters.categories && filters.categories.join() === RUGS.join()) || RUGS.includes(filters.category));
                  if (filters.section === 'All' && !isRugs) return null;
                  const scope = isRugs ? catalogue.filter(p => RUGS.includes(p.category)) : catalogue.filter(p => p.section === filters.section);
                  const base = isRugs ? { section: 'All', category: null, categories: RUGS } : { section: filters.section, category: null, categories: null };
                  const counts = {};
                  scope.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });
                  const order = window.DATA.CATEGORY_ORDER;
                  const cats = Object.keys(counts).sort((a, b) => ((order.indexOf(a) + 1) || 99) - ((order.indexOf(b) + 1) || 99) || a.localeCompare(b));
                  if (cats.length < 2) return null;
                  const pickCat = (patch) => { setFilters({ ...filters, ...patch }); setPage(1); };
                  return (
                    <div className="subcats">
                      <button type="button" className={'subcats__chip' + (!filters.category ? ' is-active' : '')} onClick={() => pickCat(base)}>
                        {tr ? 'Tümü' : 'All'} <em>{scope.length}</em>
                      </button>
                      {cats.map(c => (
                        <button type="button" key={c} className={'subcats__chip' + (filters.category === c ? ' is-active' : '')}
                          onClick={() => pickCat(isRugs ? { section: 'All', category: c, categories: null } : { section: filters.section, category: c, categories: null })}>
                          {c} <em>{counts[c]}</em>
                        </button>
                      ))}
                      <button type="button" className={'subcats__chip subcats__chip--filter' + (subFiltOpen || filters.brand || (filters.discountBand && filters.discountBand !== 'any') ? ' is-open' : '')}
                        onClick={() => setSubFiltOpen(o => !o)}>
                        {tr ? 'Filtrele' : 'Filter'} <span aria-hidden="true">{subFiltOpen ? '▴' : '▾'}</span>
                      </button>
                      {subFiltOpen && (() => {
                        const inCat = filters.category ? scope.filter(p => p.category === filters.category) : scope;
                        const brands = {};
                        inCat.forEach(p => { brands[p.brand] = (brands[p.brand] || 0) + 1; });
                        const BANDS = [
                          { key: '30-44', label: tr ? '%30–44' : '30–44%', test: p => p.discountPct >= 30 && p.discountPct < 45 },
                          { key: '45-59', label: tr ? '%45–59' : '45–59%', test: p => p.discountPct >= 45 && p.discountPct < 60 },
                          { key: '60-plus', label: tr ? '%60 ve üzeri' : '60% and more', test: p => p.discountPct >= 60 },
                        ].map(b => ({ ...b, n: inCat.filter(b.test).length })).filter(b => b.n > 0);
                        const band = filters.discountBand || 'any';
                        return (
                          <div className="subcats__panel">
                            <div className="subcats__col">
                              <h5>{tr ? 'İndirim aralığı' : 'Discount'}</h5>
                              {BANDS.map(b => (
                                <button type="button" key={b.key} className={band === b.key ? 'is-active' : ''}
                                  onClick={() => pickCat({ discountBand: band === b.key ? 'any' : b.key })}>{b.label} <em>{b.n}</em></button>
                              ))}
                            </div>
                            <div className="subcats__col subcats__col--brands">
                              <h5>{tr ? 'Markalar' : 'Brands'}</h5>
                              <div className="subcats__brands">
                                {Object.keys(brands).sort((a, b) => a.localeCompare(b)).map(b => (
                                  <button type="button" key={b} className={filters.brand === b ? 'is-active' : ''}
                                    onClick={() => pickCat({ brand: filters.brand === b ? null : b })}>{b} <em>{brands[b]}</em></button>
                                ))}
                              </div>
                            </div>
                            {(filters.brand || band !== 'any') && (
                              <button type="button" className="subcats__clear" onClick={() => pickCat({ brand: null, discountBand: 'any' })}>
                                {tr ? 'Filtreleri temizle' : 'Clear filters'} ×
                              </button>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}
                </>
              );
            })()}

            {rowsMode && (
              <div className="cat-rows">
                {CAT_ROWS.map(r => {
                  const items = catalogue.filter(r.test);
                  if (!items.length) return null;
                  return (
                    <section className="cat-row" key={r.key}>
                      <div className="cat-row__head">
                        <h3>{lang === 'tr' ? r.tr : r.en} <em>{items.length}</em></h3>
                        <button type="button" className="cat-row__all" onClick={() => {
                          setFilters({ ...filters, ...r.filter });
                          setTimeout(() => document.querySelector('.catalogue-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
                        }}>{lang === 'tr' ? 'Tümünü gör' : 'See all'} →</button>
                      </div>
                      <div className="cat-row__track">
                        {items.slice(0, 10).map(p => (
                          <div className="cat-row__item" key={p.id}>
                            <GridCard product={p} onOpen={setOpenProduct} onSave={toggleSave} saved={savedIds.has(p.id)} cardStyle={tweaks.cardStyle}/>
                          </div>
                        ))}
                        {items.length > 10 && (
                          <button type="button" className="cat-row__more" onClick={() => {
                            setFilters({ ...filters, ...r.filter });
                            setTimeout(() => document.querySelector('.catalogue-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
                          }}>
                            <span>+{items.length - 10}</span>
                            {lang === 'tr' ? 'Tümünü gör' : 'See all'} →
                          </button>
                        )}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {view === 'grid' && !rowsMode && (
              <div className={'grid grid--' + tweaks.density}>
                {pageItems.map(p => (
                  <GridCard
                    key={p.id}
                    product={p}
                    onOpen={setOpenProduct}
                    onSave={toggleSave}
                    saved={savedIds.has(p.id)}
                    cardStyle={tweaks.cardStyle}
                  />
                ))}
              </div>
            )}

            {view === 'editorial' && (
              <div className="ed-grid">
                {pageItems.map((p, i) => (
                  <EditorialCard
                    key={p.id}
                    product={p}
                    index={i}
                    onOpen={setOpenProduct}
                    onSave={toggleSave}
                    saved={savedIds.has(p.id)}
                  />
                ))}
              </div>
            )}

            {view === 'list' && (
              <table className="list-view">
                <thead>
                  <tr>
                    <th></th>
                    <th>{t.list.house}</th>
                    <th>{t.list.piece}</th>
                    <th>{t.list.qty}</th>
                    <th>{t.list.list}</th>
                    <th>{t.list.outlet}</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map(p => (
                    <ListRow
                      key={p.id}
                      product={p}
                      onOpen={setOpenProduct}
                      onSave={toggleSave}
                      saved={savedIds.has(p.id)}
                    />
                  ))}
                </tbody>
              </table>
            )}

            {!rowsMode && visible.length > 0 && totalPages > 1 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                onGoTo={goToPage}
                total={visible.length}
                pageSize={PAGE_SIZE}
              />
            )}

            {visible.length === 0 && (
              <div className="empty">
                <h3>{t.empty.title}</h3>
                <p>{t.empty.body}</p>
                <button
                  className="btn btn--ghost"
                  onClick={resetFilters}
                >
                  {t.empty.clear}
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
      </div>
      </>)}

      <Footer onShopFilter={(action) => {
        setFilters({
          section: action.section || 'All',
          category: null,
          categories: action.categories || null,
          brand: null,
          discountBand: 'any',
          sort: filters.sort,
        });
        setTimeout(() => {
          document.querySelector('.catalogue-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      }} onInfo={(group, idx) => setInfoPanel({ group, idx })} onBrands={() => setBrandsOpen(true)}/>

      {infoPanel && (() => {
        const panels = t.footer.infoPanels?.[infoPanel.group] || [];
        const data = panels[infoPanel.idx];
        if (!data) return null;
        return (
          <div className="info-panel" onClick={() => setInfoPanel(null)}>
            <div className={'info-panel__dialog' + (data.qa ? ' info-panel__dialog--faq' : '')} onClick={(e) => e.stopPropagation()}>
              <button className="info-panel__close" onClick={() => setInfoPanel(null)}>×</button>
              <div className="info-panel__eyebrow">{infoPanel.group === 'services' ? t.footer.services : t.footer.house}</div>
              <h2 className="info-panel__title">{data.title}</h2>
              {data.qa ? (
                <div className="info-panel__faq">
                  {data.qa.map((item, qi) => (
                    <div className="faq-item" key={qi}>
                      <h3 className="faq-item__q">{item.q}</h3>
                      {item.a.map((block, bi) => (
                        Array.isArray(block)
                          ? <ul className="faq-item__list" key={bi}>{block.map((li, li2) => <li key={li2}>{li}</li>)}</ul>
                          : <p className="faq-item__a" key={bi}>{linkifyEmail(block)}</p>
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="info-panel__body">{data.body}</p>
              )}
            </div>
          </div>
        );
      })()}

      {brandsOpen && (() => {
        const counts = {};
        catalogue.forEach(p => { counts[p.brand] = (counts[p.brand] || 0) + 1; });
        const brandList = Object.keys(counts).sort((a, b) => a.localeCompare(b));
        return (
          <div className="info-panel" onClick={() => setBrandsOpen(false)}>
            <div className="info-panel__dialog info-panel__dialog--faq" onClick={(e) => e.stopPropagation()}>
              <button className="info-panel__close" onClick={() => setBrandsOpen(false)}>×</button>
              <div className="info-panel__eyebrow">{t.nav.brands}</div>
              <h2 className="info-panel__title">{t.filters.allHouses}</h2>
              <div className="brand-list">
                {brandList.map(b => (
                  <button
                    key={b}
                    type="button"
                    className="brand-list__brand"
                    onClick={() => {
                      setFilters({ ...filters, section: 'All', category: null, categories: null, brand: b });
                      setBrandsOpen(false);
                      setTimeout(() => {
                        document.querySelector('.catalogue-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 50);
                    }}
                  >
                    {b} <em>{counts[b]}</em>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {openProduct && (
        <QuickView
          product={openProduct}
          onClose={() => setOpenProduct(null)}
          onSave={toggleSave}
          saved={savedIds.has(openProduct.id)}
          onAdd={addToCart}
        />
      )}

      {inquiryProduct && window.INQUIRY && (
        <window.INQUIRY.InquiryForm product={inquiryProduct} onClose={() => setInquiryProduct(null)} onSent={() => {}}/>
      )}

      {savedTrayOpen && (
        <div className="info-panel" onClick={() => setSavedTrayOpen(false)}>
          <div className="info-panel__dialog info-panel__dialog--wide" onClick={(e) => e.stopPropagation()}>
            <button className="info-panel__close" onClick={() => setSavedTrayOpen(false)}>×</button>
            <div className="info-panel__eyebrow">{t.savedTray.eyebrow}</div>
            <div className="saved-tray__header">
              <h2 className="info-panel__title">{t.savedTray.title} ({savedIds.size})</h2>
              {savedIds.size > 0 && (
                <button
                  className="saved-tray__clear"
                  onClick={() => {
                    if (window.confirm(t.savedTray.clearConfirm)) {
                      setSavedIds(new Set());
                    }
                  }}
                >{t.savedTray.clearAll}</button>
              )}
            </div>
            {savedIds.size === 0 ? (
              <p className="info-panel__body">{t.savedTray.empty}</p>
            ) : (
              <ul className="saved-tray__list">
                {catalogue.filter(p => savedIds.has(p.id)).map(p => (
                  <li key={p.id} className="saved-tray__item">
                    <img src={p.thumb || p.dekupe} alt="" className="saved-tray__img" onError={e => { const i = e.currentTarget; if (p.dekupe && !i.dataset.fb) { i.dataset.fb = '1'; i.src = p.dekupe; } }} onClick={() => { setSavedTrayOpen(false); setOpenProduct(p); }}/>
                    <div className="saved-tray__meta" onClick={() => { setSavedTrayOpen(false); setOpenProduct(p); }}>
                      <div className="saved-tray__brand">{p.brand}</div>
                      <div className="saved-tray__name">{p.name}</div>
                      <div className="saved-tray__price">€{p.saleEur?.toLocaleString('de-DE')}</div>
                    </div>
                    <div className="saved-tray__actions">
                      <button className="btn btn--primary btn--sm" onClick={() => setInquiryProduct(p)}>{t.savedTray.reserve}</button>
                      <button className="btn btn--ghost btn--sm" onClick={() => toggleSave(p)}>{t.savedTray.remove}</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tweakOpen && (
        <TweakPanel tweaks={tweaks} update={updateTweak} onClose={() => setTweakOpen(false)}/>
      )}

      {window.PROMO && window.PROMO.promoActive() && <window.PROMO.PromoIntro/>}
      {window.PROMO && window.PROMO.promoActive() && <window.PROMO.PromoPopup/>}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span className="toast__msg">{toast.msg}</span>
          {toast.action && (
            <button className="toast__action" onClick={toast.action.onClick}>
              {toast.action.label}
            </button>
          )}
          <button className="toast__close" aria-label="Dismiss" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  );
}

function Pagination({ page, totalPages, onGoTo, total, pageSize }) {
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  // Build a compact page list: 1 … (p-1) p (p+1) … N
  const pages = [];
  const push = (v) => { if (!pages.includes(v)) pages.push(v); };
  push(1);
  for (let i = page - 1; i <= page + 1; i++) {
    if (i > 1 && i < totalPages) push(i);
  }
  if (totalPages > 1) push(totalPages);

  return (
    <nav className="pagination" aria-label="Catalogue pages">
      <div className="pagination__count">
        Showing <strong>{from}–{to}</strong> of <strong>{total}</strong>
      </div>
      <div className="pagination__controls">
        <button
          className="pagination__btn pagination__btn--arrow"
          onClick={() => onGoTo(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
        >← Prev</button>
        {pages.map((p, i) => {
          const prev = pages[i - 1];
          const gap = prev && p - prev > 1;
          return (
            <React.Fragment key={p}>
              {gap && <span className="pagination__dots">…</span>}
              <button
                className={'pagination__btn' + (p === page ? ' is-active' : '')}
                onClick={() => onGoTo(p)}
                aria-current={p === page ? 'page' : undefined}
              >{p}</button>
            </React.Fragment>
          );
        })}
        <button
          className="pagination__btn pagination__btn--arrow"
          onClick={() => onGoTo(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
        >Next →</button>
      </div>
    </nav>
  );
}

function TweakPanel({ tweaks, update, onClose }) {
  return (
    <div className="tweaks">
      <div className="tweaks__header">
        <strong>Tweaks</strong>
        <button onClick={onClose}>×</button>
      </div>
      <div className="tweaks__body">
        <TweakGroup label="Accent">
          {['aubergine', 'cognac', 'ink', 'sage'].map(a => (
            <button
              key={a}
              onClick={() => update('accent', a)}
              className={'tweaks__swatch tweaks__swatch--' + a + (tweaks.accent === a ? ' is-active' : '')}
              title={a}
            >
              <span/>
              <em>{a}</em>
            </button>
          ))}
        </TweakGroup>
        <TweakGroup label="Card style">
          {['quiet', 'framed', 'tagged'].map(s => (
            <button
              key={s}
              onClick={() => update('cardStyle', s)}
              className={'tweaks__opt ' + (tweaks.cardStyle === s ? 'is-active' : '')}
            >
              {s}
            </button>
          ))}
        </TweakGroup>
        <TweakGroup label="Typography">
          {['editorial', 'modern', 'quiet'].map(t => (
            <button
              key={t}
              onClick={() => update('typography', t)}
              className={'tweaks__opt ' + (tweaks.typography === t ? 'is-active' : '')}
            >
              {t}
            </button>
          ))}
        </TweakGroup>
        <TweakGroup label="Density">
          {['roomy', 'compact'].map(d => (
            <button
              key={d}
              onClick={() => update('density', d)}
              className={'tweaks__opt ' + (tweaks.density === d ? 'is-active' : '')}
            >
              {d}
            </button>
          ))}
        </TweakGroup>
      </div>
    </div>
  );
}

function TweakGroup({ label, children }) {
  return (
    <div className="tweaks__group">
      <label>{label}</label>
      <div className="tweaks__row">{children}</div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <I18nProvider><App/></I18nProvider>
);
