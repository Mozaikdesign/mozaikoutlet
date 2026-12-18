/* global React, I18N */
// Short-term extra discount campaign.
// Bands: current outlet discount → new total discount off list price.
// Phase 1 countdown ends ANNOUNCED_END; then banner shows "extended" and counts to FINAL_END.
// After FINAL_END everything reverts automatically to catalogue prices.
const PROMO_CFG = {
  ENABLED: true, // set to false to switch the whole campaign off instantly
  START: new Date('2026-12-18T00:00:00+03:00'), // starts by itself at midnight (Istanbul)
  END: new Date('2026-12-31T23:59:59+03:00'),   // ends by itself after 31 December
  EXTRA: 20, // extra % off the current outlet price (6.500 € → 5.200 €)
};

// ?extra=1 in the address forces the campaign on (for previewing before it starts).
const promoForced = () => { try { return new URLSearchParams(location.search).get('extra') === '1'; } catch (e) { return false; } };
const promoActive = (now = new Date()) => PROMO_CFG.ENABLED && ((now >= PROMO_CFG.START && now <= PROMO_CFG.END) || (promoForced() && now <= PROMO_CFG.END));
const promoWeekLabel = (lang) => lang === 'tr' ? '31 Aralık’a kadar' : 'Until 31 Dec';

function applyPromo(list) {
  if (!promoActive() || !Array.isArray(list)) return list;
  return list.map(p => {
    if (!p.saleEur) return p;
    const newSale = Math.round((p.saleEur * (1 - PROMO_CFG.EXTRA / 100)) / 10) * 10;
    if (newSale >= p.saleEur) return p;
    const pct = p.listEur ? Math.round((1 - newSale / p.listEur) * 100) : p.discountPct;
    return { ...p, prevSaleEur: p.saleEur, prevDiscountPct: p.discountPct, saleEur: newSale, outletEur: newSale, discountPct: pct, promo: true, extra10: true };
  });
}

function useCountdown(target) {
  const [now, setNow] = React.useState(Date.now());
  React.useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const ms = Math.max(0, target - now);
  const s = Math.floor(ms / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}

function PromoBanner() {
  const { lang } = I18N.useI18n();
  const c = useCountdown(PROMO_CFG.END);
  const pad = n => String(n).padStart(2, '0');
  const tr = lang === 'tr';
  const u = tr ? ['g', 's', 'dk', 'sn'] : ['d', 'h', 'm', 's'];
  return (
    <div className="promo-banner" role="status">
      <span className="promo-banner__big">{tr ? <>+%{PROMO_CFG.EXTRA} EKSTRA İNDİRİM</> : <>+{PROMO_CFG.EXTRA}% EXTRA OFF</>}</span>
      <span className="promo-banner__msg"><strong>{tr ? 'İkonik Tasarımlar. Bir Daha Görülmeyecek Fiyatlar.' : 'Iconic designs. Prices you won’t see again.'}</strong></span>
      <span className="promo-banner__clock" aria-label="countdown">
        <em>{tr ? 'Bitimine' : 'Ends in'}</em>
        <b>{c.d}{u[0]}</b><b>{pad(c.h)}{u[1]}</b><b>{pad(c.m)}{u[2]}</b><b>{pad(c.s)}{u[3]}</b>
      </span>
    </div>
  );
}

function Extra10({ className }) {
  const { lang } = I18N.useI18n();
  return <span className={'promo-extra ' + (className || '')}>{lang === 'tr' ? `%${PROMO_CFG.EXTRA} ek indirim ile` : `with extra ${PROMO_CFG.EXTRA}% off`}</span>;
}

const goCatalogue = () => setTimeout(() => { const el = document.querySelector('.catalogue-main'); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); }, 50);

function PromoHero() {
  const { lang } = I18N.useI18n();
  const l = lang === 'tr' ? 'tr' : 'en';
  return (
    <button type="button" className="promo-hero" onClick={goCatalogue} aria-label={l === 'tr' ? 'Hemen keşfet' : 'Discover now'}>
      <picture>
        <source media="(max-width: 720px)" srcSet="assets/promo/ek20-31aralik-mobile.webp"/>
        <img src="assets/promo/ek20-31aralik.webp" alt={l === 'tr' ? '31 Aralık’a kadar: Tasarımlar tükenmeden! Mevcut indirimlere ek %20 indirim.' : 'Until 31 Dec: an extra 20% off existing discounts.'}/>
      </picture>
    </button>
  );
}

function PromoPopup() {
  const { lang } = I18N.useI18n();
  const l = lang === 'tr' ? 'tr' : 'en';
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    if (sessionStorage.getItem('mozaik.promoPopup20')) return;
    const id = setTimeout(() => { setOpen(true); sessionStorage.setItem('mozaik.promoPopup20', '1'); }, window.__promoIntro ? 5200 : 1500);
    return () => clearTimeout(id);
  }, []);
  if (!open) return null;
  const close = () => setOpen(false);
  return (
    <div className="promo-popup" onClick={close}>
      <div className="promo-popup__dialog" onClick={e => e.stopPropagation()}>
        <button className="promo-popup__close" onClick={close} aria-label="Close">×</button>
        <button type="button" className="promo-popup__img" onClick={() => { close(); goCatalogue(); }}>
          <img src="assets/promo/ek20-31aralik.webp" alt={l === 'tr' ? 'Mevcut indirimlere ek %20 indirim, 31 Aralık’a kadar' : 'An extra 20% off existing discounts, until 31 Dec'}/>
        </button>
      </div>
    </div>
  );
}

function PromoStrip() {
  const { lang } = I18N.useI18n();
  const tr = lang === 'tr';
  return (
    <div className="promo-strip">
      <span className="promo-strip__big">{tr ? '+%' + PROMO_CFG.EXTRA : '+' + PROMO_CFG.EXTRA + '%'}</span>
      <span className="promo-strip__txt">
        <b>{tr ? 'EKSTRA İNDİRİM' : 'EXTRA OFF'}</b>
        <strong className="promo-strip__tag">{tr ? 'İkonik Tasarımlar. Bir Daha Görülmeyecek Fiyatlar.' : 'Iconic designs. Prices you won’t see again.'}</strong>
        <em>{tr ? 'Tüm ürünlerde, outlet fiyatına ek olarak · 31 Aralık’a kadar' : 'On every piece, on top of the outlet price · until 31 Dec'}</em>
      </span>
    </div>
  );
}

// Opening "tape" intro: the page is covered with red/black bands carrying the
// campaign line; after ~3 s they tear in the middle one by one and fly away.
// Once per browser session, only while the campaign runs; click skips it.
const TAPE_FWD = '✦ OUTLET FİYATLARINA EK %20 İNDİRİM ✦ İKONİK TASARIMLAR, BİR DAHA GÖRÜLMEYECEK FİYATLAR ';
const TAPE_FWD_EN = '✦ AN EXTRA 20% OFF OUTLET PRICES ✦ ICONIC DESIGNS, PRICES YOU WON’T SEE AGAIN ';
const TAPE_BANDS = [
  { top: -6, rot: -9, dark: false }, { top: 8, rot: 6, dark: true }, { top: 20, rot: -5, dark: false },
  { top: 33, rot: 8, dark: true }, { top: 45, rot: -7, dark: false }, { top: 57, rot: 5, dark: true },
  { top: 69, rot: -8, dark: false }, { top: 81, rot: 6, dark: true }, { top: 93, rot: -5, dark: false },
];
function PromoIntro() {
  const { lang } = I18N.useI18n();
  const [phase, setPhase] = React.useState(() => {
    try {
      if (sessionStorage.getItem('mozaik.intro20')) return 'gone';
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'gone';
    } catch (e) {}
    window.__promoIntro = true;
    return 'in';
  });
  React.useEffect(() => {
    if (phase !== 'in') return;
    try { sessionStorage.setItem('mozaik.intro20', '1'); } catch (e) {}
    document.documentElement.style.overflow = 'hidden';
    const t1 = setTimeout(() => setPhase('hold'), 60);
    const t2 = setTimeout(() => setPhase('break'), 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  React.useEffect(() => {
    if (phase !== 'break') return;
    const t = setTimeout(() => { setPhase('gone'); document.documentElement.style.overflow = ''; }, 1700);
    return () => clearTimeout(t);
  }, [phase]);
  if (phase === 'gone') return null;
  const txt = (lang === 'tr' ? TAPE_FWD : TAPE_FWD_EN).repeat(6);
  return (
    <div className={'tape-intro is-' + phase} onClick={() => setPhase('break')} aria-hidden="true">
      <div className="tape-intro__bg"/>
      {TAPE_BANDS.map((b, i) => (
        <div key={i} className={'tape' + (b.dark ? ' tape--dark' : '')}
             style={{ top: b.top + '%', '--rot': b.rot + 'deg', '--i': i, '--dir': i % 2 ? 1 : -1 }}>
          {['l', 'r'].map(h => (
            <div key={h} className={'tape__half tape__half--' + h}>
              <div className="tape__track"><span>{txt}</span><span>{txt}</span></div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

window.PROMO = { PromoIntro, PromoStrip, PROMO_CFG, promoActive, promoWeekLabel, applyPromo, PromoBanner, Extra10, PromoHero, PromoPopup };
