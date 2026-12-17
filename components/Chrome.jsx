window.fillCount = s => String(s).replace('{n}', window.CAT_COUNT || '').replace('{b}', window.CAT_BRANDS || '');
/* global React, I18N */
const { useState, useRef } = React;
const { useI18n } = I18N;

/* --------------------------------------------------------------------
   Newsletter delivery — Mailchimp.
   Subscribers are added to your Mailchimp audience (mailing list).
   Get this URL from: Mailchimp → Audience → Sign-up forms →
   Embedded forms → copy the <form action="..."> value.
   It ends in /subscribe/post?u=XXXX&id=YYYY
   ⬇️ Paste your real action URL here.
   To also capture phone/address, add a Phone field and a plain-text
   "Address" field to your audience (merge tags PHONE and ADDRESS).
-------------------------------------------------------------------- */
const MAILCHIMP_ACTION = 'https://mozaikdesign.us4.list-manage.com/subscribe/post?u=fff1bb6bc3f90be73b5465817&id=374a302464&f_id=00d03beaf0';
const MAILCHIMP_BOT_FIELD = 'b_fff1bb6bc3f90be73b5465817_374a302464';

function LangToggle() {
  const { lang, setLang } = useI18n();
  return (
    <div className="lang-toggle">
      <button
        className={lang === 'en' ? 'is-active' : ''}
        onClick={() => setLang('en')}
      >EN</button>
      <span>·</span>
      <button
        className={lang === 'tr' ? 'is-active' : ''}
        onClick={() => setLang('tr')}
      >TR</button>
    </div>
  );
}

function TopBar({ onSearch, searchQuery, cartCount, onBagClick, onOpenFilters, onNav, products, onFilter }) {
  const { t, lang } = useI18n();
  const [mega, setMega] = useState(null);
  const handleNav = (key) => (e) => {
    e.preventDefault();
    setMega(null);
    onNav && onNav(key);
  };
  // Clicking/tapping a section link toggles its dropdown; hovering opens it.
  const toggleMega = (key) => (e) => { e.preventDefault(); setMega(m => m === key ? null : key); };
  const pick = (patch) => { setMega(null); onFilter && onFilter(patch); };
  const MEGA_KEYS = ['indoor', 'outdoor', 'lighting', 'office', 'objects', 'brands'];
  return (
    <header className="site-header" onMouseLeave={() => setMega(null)}>
      {window.PROMO && window.PROMO.promoActive() ? <window.PROMO.PromoBanner/> : <div className="site-header__announce">{t.announce}</div>}
      <div className="site-header__main">
        <div className="site-header__nav site-header__nav--left">
          <button type="button" className="site-header__menu" aria-label={lang === 'tr' ? 'Filtreler' : 'Filters'} onClick={() => { setMega(null); onOpenFilters && onOpenFilters(); }}>
            <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M0 1h22M0 8h22M0 15h22"/></svg>
          </button>
          {MEGA_KEYS.map(k => (
            <a key={k} href={'#' + k}
              className={'site-header__link' + (mega === k ? ' is-open' : '')}
              onMouseEnter={() => setMega(k)}
              onClick={toggleMega(k)}>{t.nav[k]}</a>
          ))}
        </div>
        <a href="#top" className="site-header__logo" onClick={handleNav('home')}>
          <img src="assets/mozaik-logo-trimmed.png" alt="Mozaik" className="logo-img"/>
          <span className="logo-tag">Outlet Catalogue</span>
        </a>
        <div className="site-header__nav site-header__nav--right">
          <label className="site-header__search site-header__search--line">
            <input
              value={searchQuery}
              onChange={e => onSearch(e.target.value)}
              placeholder={lang === 'tr' ? 'Ara' : 'Search'}
              aria-label={window.fillCount(t.searchPlaceholder)}
            />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/>
            </svg>
          </label>
          <LangToggle/>
          <a href="#newsletter" className="site-header__subscribe" onClick={(e) => {
            e.preventDefault();
            const form = document.querySelector('.newsletter__form');
            const input = form?.querySelector('input[type="email"]');
            form?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => input?.focus(), 600);
          }}>{t.subscribe}</a>
          <a href="#" className="site-header__cart site-header__icon" aria-label={t.bag} title={t.bag} onClick={(e) => { e.preventDefault(); onBagClick && onBagClick(); }}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
              <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/>
            </svg>
            {cartCount > 0 && <span className="site-header__cart-badge">{cartCount}</span>}
          </a>
        </div>
      </div>
      <div className="site-header__mobile-toolbar">
        <div className="site-header__search site-header__search--mobile">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
          </svg>
          <input
            value={searchQuery}
            onChange={e => onSearch(e.target.value)}
            placeholder={window.fillCount(t.searchPlaceholder)}
          />
        </div>
        <button className="site-header__mobile-filter" onClick={() => onOpenFilters && onOpenFilters()}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" y1="7" x2="20" y2="7"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="17" x2="14" y2="17"/>
          </svg>
          {lang === 'tr' ? 'Filtrele & Sırala' : 'Filter & Sort'}
        </button>
      </div>
      {mega && <MegaMenu kind={mega} products={products || []} onPick={pick} onClose={() => setMega(null)}/>}
    </header>
  );
}

/* Dropdown under the header links: "Tümü" + categories, brands and
   discount bands for that part of the catalogue. Everything is computed
   from the catalogue, so it stays current with the weekly updates. */
const MEGA_SECTIONS = { indoor: 'INDOOR', outdoor: 'OUTDOOR', lighting: 'LIGHTING', office: 'OFFICE' };
const MEGA_BANDS = [
  { key: '30-44', tr: '%30–44', en: '30–44%', test: p => p.discountPct >= 30 && p.discountPct < 45 },
  { key: '45-59', tr: '%45–59', en: '45–59%', test: p => p.discountPct >= 45 && p.discountPct < 60 },
  { key: '60-plus', tr: '%60 ve üzeri', en: '60% and more', test: p => p.discountPct >= 60 },
];
function MegaMenu({ kind, products, onPick, onClose }) {
  const { t, lang } = useI18n();
  const tr = lang === 'tr';
  const section = MEGA_SECTIONS[kind] || 'All';
  const isObjects = kind === 'objects';
  const scoped = products.filter(p =>
    isObjects ? p.category === 'Objects & Vases' : (section === 'All' || p.section === section));
  const base = isObjects ? { section: 'All', category: 'Objects & Vases' } : { section, category: null };
  const count = (arr, f) => { const m = {}; arr.forEach(p => { const k = f(p); if (k) m[k] = (m[k] || 0) + 1; }); return m; };
  const cats = Object.entries(count(scoped, p => p.category));
  const order = (window.DATA && window.DATA.CATEGORY_ORDER) || [];
  cats.sort((a, b) => { const ia = order.indexOf(a[0]), ib = order.indexOf(b[0]); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a[0].localeCompare(b[0]); });
  const brands = Object.entries(count(scoped, p => p.brand)).sort((a, b) => a[0].localeCompare(b[0]));
  const bands = MEGA_BANDS.map(b => ({ ...b, n: scoped.filter(b.test).length })).filter(b => b.n > 0);
  const title = t.nav[kind];
  const catLabel = c => (window.I18N && window.I18N.catLabel) ? window.I18N.catLabel(c, lang) : c;
  return (
    <div className="mega" onMouseLeave={onClose}>
      <div className="mega__inner">
        {kind !== 'brands' && (
          <div className="mega__col">
            <h5>{tr ? 'Kategoriler' : 'Categories'}</h5>
            <button type="button" className="mega__all" onClick={() => onPick(base)}>
              {tr ? 'Tümü' : 'All'} — {title} <em>{scoped.length}</em>
            </button>
            {!isObjects && cats.map(([c, n]) => (
              <button type="button" key={c} onClick={() => onPick({ section, category: c })}>{catLabel(c)} <em>{n}</em></button>
            ))}
          </div>
        )}
        <div className={'mega__col mega__col--brands' + (kind === 'brands' ? ' mega__col--wide' : '')}>
          <h5>{t.nav.brands}</h5>
          {kind === 'brands' && <button type="button" className="mega__all" onClick={() => onPick({ section: 'All', category: null })}>{tr ? 'Tüm markalar' : 'All brands'} <em>{brands.length}</em></button>}
          <div className="mega__brands">
            {brands.map(([b, n]) => (
              <button type="button" key={b} onClick={() => onPick({ ...base, brand: b })}>{b} <em>{n}</em></button>
            ))}
          </div>
        </div>
        <div className="mega__col">
          <h5>{tr ? 'İndirim aralığı' : 'Discount'}</h5>
          {bands.map(b => (
            <button type="button" key={b.key} onClick={() => onPick({ ...base, discountBand: b.key })}>{tr ? b.tr : b.en} <em>{b.n}</em></button>
          ))}
          <h5 className="mega__h-gap">{tr ? 'Öne çıkanlar' : 'Highlights'}</h5>
          <button type="button" onClick={() => onPick({ ...base, sort: 'discount' })}>{tr ? 'En yüksek indirim' : 'Biggest discounts'}</button>
          <button type="button" onClick={() => onPick({ ...base, sort: 'price-low' })}>{tr ? 'Fiyat: düşükten yükseğe' : 'Price: low to high'}</button>
        </div>
      </div>
    </div>
  );
}

function Hero({ view, setView, section, setSection, counts, cubeImages, pickerImages }) {
  const { t, lang } = useI18n();
  const Cube = window.CUBE && window.CUBE.Cube;
  const ShowroomGallery = window.CUBE && window.CUBE.ShowroomGallery;
  const pickerRef = useRef(null);
  const scrollPicker = (dir) => {
    const el = pickerRef.current;
    if (!el) return;
    const card = el.querySelector('.pick-card');
    const step = card ? card.getBoundingClientRect().width + 12 : el.clientWidth * 0.6;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };
  return (
    <section className="hero">
      <div className="hero__meta">
        <span className="hero__eyebrow">{t.hero.eyebrowLeft}</span>
        <span className="hero__dot">·</span>
        <span className="hero__eyebrow">{t.hero.eyebrowRight}</span>
      </div>
      {window.PROMO && window.PROMO.promoActive() ? <div className="hero__lead hero__lead--promo"><window.PROMO.PromoHero/></div> : <div className="hero__lead">
        <h1 className="hero__title">
          {t.hero.titlePart1}<br/><em>{t.hero.titleEm}</em>
          {t.hero.titlePart2 ? <><br/>{t.hero.titlePart2}</> : null}
          {t.hero.titleU ? <> <u>{t.hero.titleU}</u></> : null}
        </h1>
        {ShowroomGallery && <ShowroomGallery/>}
        <p className="hero__sub">
          {t.hero.sub}<em>{t.hero.subEm}</em>
        </p>
      </div>}

      <div className="hero__stats">
        {t.hero.stats.map((s, i) => (i === 2 && window.PROMO && window.PROMO.promoActive()) ? (lang === 'tr' ? ['+%' + window.PROMO.PROMO_CFG.EXTRA, "ekstra indirim · 31 Aralık’a kadar"] : ['+' + window.PROMO.PROMO_CFG.EXTRA + '%', 'extra off · until 31 Dec']) : s).map(([v, l], i) => (
          <div key={i} className={'hero__stat' + (i === 2 && window.PROMO && window.PROMO.promoActive() ? ' hero__stat--promo' : '')}><span>{window.fillCount(v)}</span><label>{l}</label></div>
        ))}
      </div>

      <div className="hero__controls">
        <span className="hero__controls-label">{t.hero.view}</span>
        <div className="hero__view-toggle">
          {['grid', 'list'].map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={view === v ? 'is-active' : ''}
            >
              {t.hero.views[v]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function BrandStrip({ products }) {
  const brands = [...new Set(products.map(p => p.brand))].slice(0, 18);
  return (
    <section className="brand-strip" id="brands">
      <div className="brand-strip__track">
        {[...brands, ...brands].map((b, i) => (
          <span key={i}>{b}</span>
        ))}
      </div>
    </section>
  );
}

/* "İndirim aralıkları" carousel (Silvera-style big photo cards).
   One card per discount band; photos, counts and bands come straight
   from the catalogue, so it updates itself with the weekly changes. */
const DISCOUNT_BANDS = [
  { key: '30-39',  min: 30, max: 39 },
  { key: '40-49',  min: 40, max: 49 },
  { key: '50-59',  min: 50, max: 59 },
  { key: '60-69',  min: 60, max: 69 },
  { key: '70-plus', min: 70, max: 100 },
];
window.DISCOUNT_BANDS = DISCOUNT_BANDS;

function BrandCarousel({ products, onBand, onAll }) {
  const { lang } = useI18n();
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const bands = React.useMemo(() => {
    const used = new Set();
    return DISCOUNT_BANDS.map(b => {
      const items = products.filter(p => (p.discountPct || 0) >= b.min && (p.discountPct || 0) <= b.max);
      const withPhoto = items.filter(p => (p.lifes || []).length)
        .sort((x, y) => (y.discountPct || 0) - (x.discountPct || 0));
      let img = null;
      for (const p of withPhoto) { const l = p.lifes[0]; if (!used.has(l)) { img = l; used.add(l); break; } }
      return { ...b, count: items.length, img };
    }).filter(b => b.count > 0 && b.img);
  }, [products]);

  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
  };
  const scroll = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector('.brand-card');
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };
  if (!bands.length) return null;
  const visibleShare = trackRef.current ? Math.min(1, trackRef.current.clientWidth / trackRef.current.scrollWidth) : 0.3;
  const tr = lang === 'tr';
  const big = b => b.key === 'under-30' ? (tr ? '%30' : '30%') : (tr ? `-%${b.min}` : `-${b.min}%`);
  const small = b => {
    if (b.key === '70-plus') return tr ? <>VE<br/>ÜZERİ</> : <>AND<br/>MORE</>;
    if (b.key === 'under-30') return tr ? <>ALTI<br/>İNDİRİM</> : <>OFF<br/>UNDER</>;
    return tr ? <>%{b.min}–{b.max}<br/>ARASI</> : <>{b.min}–{b.max}%<br/>OFF</>;
  };
  return (
    <section className="brand-carousel" id="discounts">
      <div className="brand-carousel__head">
        <h2 className="brand-carousel__title">{tr ? 'İndirim aralıkları' : 'Shop by discount'}</h2>
        <button type="button" className="brand-carousel__all" onClick={onAll}>
          {tr ? 'Tüm ürünler' : 'All pieces'}
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 2l8 8M10 3.5V10H3.5"/></svg>
        </button>
      </div>
      <div className="brand-carousel__viewport">
        <div className="brand-carousel__track" ref={trackRef} onScroll={onScroll}>
          {bands.map(b => (
            <button type="button" key={b.key} className="brand-card" onClick={() => onBand(b.key)}>
              <img className="brand-card__img" src={b.img} alt="" loading="lazy"/>
              <span className="brand-card__shade"/>
              <span className="brand-card__pct">
                <small>{small(b)}</small>
                {big(b)}
              </span>
              <span className="brand-card__brand">{b.count} {tr ? 'parça' : (b.count === 1 ? 'piece' : 'pieces')}</span>
            </button>
          ))}
        </div>
        <button type="button" className="brand-carousel__arrow brand-carousel__arrow--prev" onClick={() => scroll(-1)} aria-label="Previous">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M13 8H3M7 4L3 8l4 4"/></svg>
        </button>
        <button type="button" className="brand-carousel__arrow brand-carousel__arrow--next" onClick={() => scroll(1)} aria-label="Next">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
        </button>
      </div>
      <div className="brand-carousel__progress">
        <span style={{ width: (visibleShare * 100) + '%', left: (progress * (1 - visibleShare) * 100) + '%' }}/>
      </div>
    </section>
  );
}

/* Moving outlet banner: rows of white-background cutouts drifting sideways,
   a red striped divider and a red title block (Silvera-style holiday edit).
   Only cutouts whose corners are white are used, checked in the browser,
   so it keeps working with every weekly catalogue update. */
function useWhiteCutouts(products, limit, maxCheck = 90) {
  const [list, setList] = useState([]);
  React.useEffect(() => {
    let alive = true, finished = false;
    const cands = products.filter(p => p.dekupe).slice(0, maxCheck);
    const ok = [];
    let pending = cands.length;
    const finish = () => { if (alive && !finished) { finished = true; setList(ok.slice(0, limit)); } };
    const done = () => { if (--pending <= 0) finish(); };
    const guard = setTimeout(finish, 5000); // never wait forever on a slow photo
    cands.forEach(p => {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas'); const w = 24, h = 24; c.width = w; c.height = h;
          const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
          const d = ctx.getImageData(0, 0, w, h).data;
          let opaque = false; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) { opaque = true; break; }
          if (!opaque) return; // placeholder while the real photo loads: wait for the next load
          const px = (x, y) => { const i = (y * w + x) * 4; return d[i + 3] < 10 ? 255 : Math.min(d[i], d[i + 1], d[i + 2]); };
          const pts = [[0,0],[w-1,0],[0,h-1],[w-1,h-1],[w>>1,0],[w>>1,h-1],[0,h>>1],[w-1,h>>1]];
          if (pts.every(([x, y]) => px(x, y) > 236)) ok.push(p);
        } catch (e) {}
        done();
      };
      img.onerror = done;
      img.src = p.dekupe;
    });
    if (!cands.length) finish();
    return () => { alive = false; clearTimeout(guard); };
  }, [products, limit, maxCheck]);
  return list;
}

function OutletBanner({ products, onOpen, onExplore }) {
  const { lang } = useI18n();
  const tr = lang === 'tr';
  const items = useWhiteCutouts(products, 30);
  const rows = [0, 1, 2].map(r => items.filter((_, k) => k % 3 === r));
  const flakes = React.useMemo(() => Array.from({ length: 26 }, (_, k) => ({
    left: (k * 37) % 100, delay: -((k * 1.7) % 12), dur: 10 + (k % 7), size: 4 + (k % 4) * 2,
  })), []);
  return (
    <section className="outlet-banner">
      <div className="outlet-banner__rows">
        {items.length > 0 && rows.map((row, r) => (
          <div key={r} className={'outlet-banner__row outlet-banner__row--' + r}>
            <div className="outlet-banner__strip">
              {[...row, ...row].map((p, k) => (
                <button type="button" key={k} className="outlet-banner__item" onClick={() => onOpen(p)} title={p.brand + ' — ' + p.name}>
                  <img src={p.dekupe} alt={p.name} loading="lazy"/>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="outlet-banner__divider"/>
      <div className="outlet-banner__text">
        <h2 className="outlet-banner__title">{tr ? 'Mozaik’te Yılbaşı Outlet Seçkisi' : 'Mozaik Holiday Outlet Selection'}</h2>
        <p>{tr ? 'Showroom’umuzdan seçilen ikonik tasarımlar, yılın son günlerine özel fiyatlarla.'
               : 'Iconic pieces from our showroom, at special prices for the last days of the year.'}</p>
        <p>{tr ? 'Yeni yıla evinize ya da sevdiklerinize ilham veren bir tasarımla girin; her parçadan yalnızca bir tane var.'
               : 'Start the new year with a design that inspires you or someone you love; there is only one of each piece.'}</p>
        <button type="button" className="outlet-banner__cta" onClick={onExplore}>{tr ? 'Outlet Seçkisini Keşfet' : 'Explore the outlet selection'}</button>
      </div>
      <div className="outlet-banner__snow" aria-hidden="true">
        {flakes.map((f, k) => <span key={k} style={{ left: f.left + '%', width: f.size, height: f.size, animationDelay: f.delay + 's', animationDuration: f.dur + 's' }}/>)}
      </div>
    </section>
  );
}

/* "Seçkilerimiz" page (opened from the outlet banner): one block per theme
   with a title, short text, "Tüm ürünler" link, a big lifestyle photo and
   4 pieces. Filled from the catalogue, so it follows the weekly updates. */
const SELECTIONS = [
  { key: 'sofas', hero: 4, cats: ['Sofas'], tr: ['Kanepeler', 'Showroom’dan oturma grupları: modüler kanepeler, şezlonglar ve ikonik tasarımlar. Her biri tek parça, ilk gelen alır.'], en: ['Sofas', 'Showroom seating: modular sofas, chaises and design icons. One of each, first come first served.'] },
  { key: 'armchairs', hero: 512, cats: ['Armchairs', 'Poufs & Ottomans'], tr: ['Koltuklar', 'Okuma köşesi ya da salonun yıldızı olacak berjerler ve tekli koltuklar, outlet fiyatlarıyla.'], en: ['Armchairs', 'Lounge and accent chairs for a reading corner or the centre of the room, at outlet prices.'] },
  { key: 'lighting', hero: 315, section: 'LIGHTING', tr: ['Aydınlatma', 'Masa, lambader ve sarkıt aydınlatmalar. Flos, Artemide ve daha fazlasından ışığı tasarımla buluşturan parçalar.'], en: ['Lighting', 'Table, floor and pendant lights: pieces where light meets design.'] },
  { key: 'tables', hero: 382, cats: ['Coffee & Side Tables', 'Tables & Consoles'], tr: ['Masalar & Sehpalar', 'Yemek masaları, konsollar ve orta sehpalar. Mekânı tamamlayan, zamansız yüzeyler.'], en: ['Tables', 'Dining tables, consoles and coffee tables: timeless surfaces that complete a room.'] },
  { key: 'chairs', hero: 70, cats: ['Chairs'], tr: ['Sandalyeler', 'Yemek masası, çalışma alanı ya da kafe için ikonik sandalyeler. Bazıları set halinde.'], en: ['Chairs', 'Iconic chairs for dining, work or hospitality. Some come as sets.'] },
  { key: 'outdoor', hero: 159, section: 'OUTDOOR', tr: ['Dış Mekan', 'Teras, bahçe ve havuz başı için dayanıklı ve şık dış mekan mobilyaları.'], en: ['Outdoor', 'Durable, elegant furniture for terraces, gardens and poolside.'] },
];

function Selections({ products, onAll, onSelection, onOpen }) {
  const { lang } = useI18n();
  const tr = lang === 'tr';
  const eur = (window.DATA && window.DATA.eurFmt) || (n => '€' + Number(n).toLocaleString('en-US'));
  const white = useWhiteCutouts(products, 9999, 9999);
  const whiteIds = React.useMemo(() => new Set(white.map(p => p.id)), [white]);
  const blocks = React.useMemo(() => {
    const usedHero = new Set();
    return SELECTIONS.map(sel => {
      const items = products.filter(p => sel.section ? p.section === sel.section : sel.cats.includes(p.category));
      const byDisc = [...items].sort((a, b) => (b.discountPct || 0) - (a.discountPct || 0));
      const hero = items.find(p => p.id === sel.hero && (p.lifes || []).length) || byDisc.find(p => (p.lifes || []).length && !usedHero.has(p.lifes[0]));
      if (hero) usedHero.add(hero.lifes[0]);
      const four = byDisc.filter(p => p !== hero && p.dekupe && (!whiteIds.size || whiteIds.has(p.id))).slice(0, 4);
      return { sel, items, hero, four };
    }).filter(b => b.hero && b.four.length === 4);
  }, [products, whiteIds]);
  React.useEffect(() => { window.scrollTo({ top: 0 }); }, []);
  return (
    <section className="selections">
      <div className="selections__top">
        <h1 className="selections__title">{tr ? 'Seçkilerimiz' : 'Our selections'}</h1>
        <button type="button" className="selections__all" onClick={onAll}>
          {tr ? 'Tüm ürünleri gör' : 'See all pieces'}
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 2l8 8M10 3.5V10H3.5"/></svg>
        </button>
      </div>
      {(() => {
        // "Haftanın ürünleri / New Arrivals": pieces with the latest "added" date
        // in the catalogue (set by the weekly update for each new piece).
        const dates = products.map(p => p.added).filter(Boolean).sort();
        const last = dates[dates.length - 1];
        const fresh = last ? products.filter(p => p.added === last) : [];
        if (!fresh.length) return null;
        const d = new Date(last + 'T12:00:00');
        const dateTxt = d.toLocaleDateString(tr ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long' });
        return (
          <div className="selection selection--new">
            <div className="selection__head">
              <span className="selection__eyebrow">New Arrivals · {dateTxt}</span>
              <h2>{tr ? 'Haftanın ürünleri' : 'This week’s pieces'}</h2>
              <p>{tr ? `Bu hafta outlet’e eklenen ${fresh.length} yeni parça. Her birinden yalnızca bir tane var.`
                     : `${fresh.length} pieces added to the outlet this week. There is only one of each.`}</p>
              <button type="button" className="brand-carousel__all" onClick={() => onSelection({ newOnly: last })}>
                {tr ? `Tümünü gör (${fresh.length})` : `See all (${fresh.length})`}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 2l8 8M10 3.5V10H3.5"/></svg>
              </button>
            </div>
            <div className="new-grid">
              {fresh.map(p => (
                <button type="button" key={p.id} className="feature-tile" onClick={() => onOpen(p)}>
                  <span className="feature-tile__badge feature-tile__badge--new">{tr ? 'YENİ' : 'NEW'}</span>
                  {p.discountPct > 0 && <span className="feature-tile__badge feature-tile__badge--pct">-{p.discountPct}%</span>}
                  <img className="feature-tile__img" src={p.dekupe} alt={p.name} loading="lazy"/>
                  <span className="feature-tile__foot">
                    <span className="feature-tile__name"><small>{p.brand}</small>{p.name}</span>
                    <span className="feature-tile__price">
                      <b>{eur(p.saleEur || p.outletEur)}</b>
                      {p.listEur > (p.saleEur || p.outletEur) && <s>{eur(p.listEur)}</s>}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      })()}
      {blocks.map(({ sel, items, hero, four }) => {
        const [title, text] = tr ? sel.tr : sel.en;
        const filter = sel.section ? { section: sel.section } : (sel.cats.length === 1 ? { category: sel.cats[0] } : { categories: sel.cats });
        return (
          <div className="selection" key={sel.key}>
            <div className="selection__head">
              <h2>{title}</h2>
              <p>{text}</p>
              <button type="button" className="brand-carousel__all" onClick={() => onSelection(filter)}>
                {tr ? `Tüm ürünler (${items.length})` : `All pieces (${items.length})`}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 2l8 8M10 3.5V10H3.5"/></svg>
              </button>
            </div>
            <div className="feature-banner__grid">
              <button type="button" className="feature-banner__hero" onClick={() => onOpen(hero)}>
                <img src={hero.lifes[0]} alt={hero.name}/>
                <span className="selection__hero-info">
                  <span className="selection__hero-name"><small>{hero.brand}</small>{hero.name}</span>
                  <span className="selection__hero-price">
                    {hero.discountPct > 0 && <i>-{hero.discountPct}%</i>}
                    <b>{eur(hero.saleEur || hero.outletEur)}</b>
                    {hero.listEur > (hero.saleEur || hero.outletEur) && <s>{eur(hero.listEur)}</s>}
                  </span>
                </span>
              </button>
              <div className="feature-banner__tiles">
                {four.map(p => (
                  <button type="button" key={p.id} className="feature-tile" onClick={() => onOpen(p)}>
                    {p.discountPct > 0 && <span className="feature-tile__badge">-{p.discountPct}%</span>}
                    <img className="feature-tile__img" src={p.dekupe} alt={p.name} loading="lazy"/>
                    <span className="feature-tile__foot">
                      <span className="feature-tile__name"><small>{p.brand}</small>{p.name}</span>
                      <span className="feature-tile__price">
                        <b>{eur(p.saleEur || p.outletEur)}</b>
                        {p.listEur > (p.saleEur || p.outletEur) && <s>{eur(p.listEur)}</s>}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })}
      <div className="selections__bottom">
        <button type="button" className="selections__all" onClick={onAll}>{tr ? 'Tüm ürünleri gör' : 'See all pieces'} →</button>
      </div>
    </section>
  );
}

function NewsletterCol() {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const n = t.footer.newsletter;

  const submit = (e) => {
    e.preventDefault();
    if (!email || !consent || status === 'sending') return;

    // If the Mailchimp URL hasn't been configured yet, fail gracefully.
    if (MAILCHIMP_ACTION.includes('YOUR_U')) {
      console.warn('Mailchimp not configured — paste your action URL into MAILCHIMP_ACTION.');
      setStatus('error');
      return;
    }

    setStatus('sending');

    // Mailchimp doesn't allow cross-origin fetch, so we use JSONP:
    // hit the /post-json endpoint with a callback that receives the result.
    const cb = 'mcCallback_' + Date.now();
    const params = new URLSearchParams();
    params.set('EMAIL', email);
    if (phone.trim()) params.set('PHONE', phone.trim());
    if (address.trim()) params.set('ADDRESS', address.trim());
    params.set('LANG', lang.toUpperCase()); // only stored if a LANG field exists
    params.set(MAILCHIMP_BOT_FIELD, ''); // anti-bot honeypot — must stay empty
    params.set('c', cb);

    const url = MAILCHIMP_ACTION.replace('/post?', '/post-json?') + '&' + params.toString();
    const script = document.createElement('script');

    const cleanup = () => {
      try { delete window[cb]; } catch (err) { window[cb] = undefined; }
      if (script.parentNode) script.parentNode.removeChild(script);
    };

    window[cb] = (res) => {
      cleanup();
      const msg = (res && res.msg) || '';
      if ((res && res.result === 'success') || /already subscribed/i.test(msg)) {
        setStatus('done');
        setEmail(''); setPhone(''); setAddress(''); setConsent(false);
      } else {
        setStatus('error');
      }
    };

    script.src = url;
    script.onerror = () => { cleanup(); setStatus('error'); };
    document.body.appendChild(script);
  };

  return (
    <div className="site-footer__col site-footer__col--newsletter">
      <div className="site-footer__logo">
        <img src="assets/mozaik-logo-footer.png" alt="Mozaik" className="logo-img logo-img--footer"/>
      </div>
      <h4>{n.title}</h4>
      <p className="newsletter__body">{n.body}</p>
      {status === 'done' ? (
        <p className="newsletter__success">{n.success}</p>
      ) : (
        <form className="newsletter__form" onSubmit={submit}>
          <input
            type="email"
            placeholder={n.placeholder}
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (status === 'error') setStatus('idle'); }}
            required
          />
          <input
            type="tel"
            placeholder={n.phonePlaceholder}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <input
            type="text"
            placeholder={n.addressPlaceholder}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <button type="submit" disabled={!email || !consent || status === 'sending'}>
            {status === 'sending' ? n.sending : n.submit}
          </button>
          {status === 'error' && <p className="newsletter__error">{n.error}</p>}
        </form>
      )}
      <label className="newsletter__consent">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        <span>{n.consent}</span>
      </label>
    </div>
  );
}

function ViewModeToggle() {
  const { t } = useI18n();
  const [mode, setMode] = useState(() => {
    try { return localStorage.getItem('mozaik.viewmode') === 'desktop' ? 'desktop' : 'mobile'; }
    catch (e) { return 'mobile'; }
  });
  const apply = (m) => {
    setMode(m);
    try { localStorage.setItem('mozaik.viewmode', m); } catch (e) {}
    const vp = document.getElementById('viewport');
    if (vp) vp.setAttribute('content', m === 'desktop' ? 'width=1280' : 'width=device-width, initial-scale=1');
  };
  return (
    <div className="viewmode">
      <span className="viewmode__label">{t.footer.viewSite}</span>
      <div className="viewmode__toggle">
        <button className={mode === 'mobile' ? 'is-active' : ''} onClick={() => apply('mobile')}>{t.footer.mobile}</button>
        <button className={mode === 'desktop' ? 'is-active' : ''} onClick={() => apply('desktop')}>{t.footer.desktop}</button>
      </div>
    </div>
  );
}

function Footer({ onShopFilter, onInfo, onBrands }) {
  const { t } = useI18n();
  // shopLinks: Online Stok / Ürünler / Markalar / Tasarımcılar — most behave as catalogue filter shortcuts
  const shopActions = [
    {},                          // Online Stock — show everything
    {},                          // Products — show everything
    { focus: 'brands' },         // Brands — scroll to brand strip
    {},                          // Designers — show everything (placeholder)
  ];
  const handleShop = (i, e) => {
    e.preventDefault();
    // "Brands" / "Markalar" → open the brand list, in either language.
    if (t.footer.shopLinks[i] === t.nav.brands) {
      if (onBrands) onBrands();
      return;
    }
    const action = shopActions[i] || {};
    if (action.focus === 'brands') {
      if (onBrands) onBrands();
      return;
    }
    if (onShopFilter) onShopFilter(action);
  };
  const handleInfo = (group, i, e) => {
    e.preventDefault();
    if (onInfo) onInfo(group, i);
  };
  return (
    <footer className="site-footer">
      <div className="site-footer__grid">
        <div className="site-footer__col site-footer__col--wide">
          <div className="site-footer__logo">
            <img src="assets/mozaik-logo-footer.png" alt="Mozaik" className="logo-img logo-img--footer"/>
            <span className="logo-tag">Outlet Catalogue</span>
          </div>
          <p>
            {t.footer.desc}<br/>
            {t.footer.address}<br/>
            {t.footer.appt}
          </p>
          <div className="site-footer__social">
            <span className="site-footer__social-label">{t.footer.follow}</span>
            <div className="site-footer__social-icons">
              <a href="https://www.instagram.com/mozaikdesign/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/>
                  <circle cx="12" cy="12" r="4.2"/>
                  <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/>
                </svg>
              </a>
              <a href="https://www.facebook.com/mozaikdesigncom/?locale=tr_TR" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v1.9H8v3h2.6V21H14v-9.5h2.5l.4-3H14z"/>
                </svg>
              </a>
              <a href="https://www.linkedin.com/company/mozaikdesign" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.94 5a1.94 1.94 0 1 1-3.88 0 1.94 1.94 0 0 1 3.88 0zM3.4 8.4h3.1V21H3.4V8.4zm5.06 0h2.97v1.72h.04c.41-.78 1.42-1.6 2.93-1.6 3.13 0 3.71 2.06 3.71 4.74V21h-3.1v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94V21H8.46V8.4z"/>
                </svg>
              </a>
              <a href="https://wa.me/905395761800" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2a9.9 9.9 0 0 0-8.5 15l-1.3 4.8 4.9-1.3A9.9 9.9 0 1 0 12 2zm0 1.8a8.1 8.1 0 0 1 6.9 12.4l.0.1a8.1 8.1 0 0 1-10.9 2.9l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 0 1 12 3.8zm-2.8 4c-.1 0-.4 0-.6.3-.2.3-.8.8-.8 1.9s.8 2.2.9 2.4c.1.2 1.6 2.6 4 3.5 1.9.8 2.3.6 2.8.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.6-.3l-1.4-.7c-.2-.1-.4-.1-.5.1l-.6.8c-.1.2-.3.2-.5.1-.7-.3-1.4-.6-2.1-1.6-.2-.3.2-.3.5-.9.1-.2 0-.3 0-.4l-.7-1.6c-.2-.4-.3-.4-.5-.4h-.4z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
        <div className="site-footer__col">
          <h4>{t.footer.shop}</h4>
          {t.footer.shopLinks.map((l, i) => <a key={i} href="#" onClick={(e) => handleShop(i, e)}>{l}</a>)}
        </div>
        {t.footer.servicesLinks?.length > 0 && (
          <div className="site-footer__col">
            <h4>{t.footer.services}</h4>
            {t.footer.servicesLinks.map((l, i) => <a key={i} href="#" onClick={(e) => handleInfo('services', i, e)}>{l}</a>)}
          </div>
        )}
        {t.footer.houseLinks?.length > 0 && (
          <div className="site-footer__col">
            <h4>{t.footer.house}</h4>
            {t.footer.houseLinks.map((l, i) => <a key={i} href="#" onClick={(e) => handleInfo('house', i, e)}>{l}</a>)}
          </div>
        )}
        <NewsletterCol/>
      </div>
      <div className="site-footer__rule"/>
      <div className="site-footer__base">
        <span>{t.footer.copyright}</span>
      </div>
    </footer>
  );
}

window.CHROME = { TopBar, Hero, BrandStrip, BrandCarousel, OutletBanner, Selections, Footer };
