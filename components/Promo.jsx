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

// Opening intro while the campaign runs (once per browser session; a click skips it).
// Three looks, chosen with INTRO_VARIANT or ?intro=a|b|c (which also forces it to play):
//  a: thin, dense red/black bands with the campaign line; they dissolve away one by one
//  b: paper background, huge "+%20" with two thin ribbons crossing it (shopping-day look)
//  c: deep red paper that tears open to show "+%20 EKSTRA İNDİRİM", then lifts away
const INTRO_VARIANT = 'b';
const TAPE_TR = '✦ OUTLET FİYATLARINA EK %20 İNDİRİM ✦ İKONİK TASARIMLAR, BİR DAHA GÖRÜLMEYECEK FİYATLAR ';
const TAPE_EN = '✦ AN EXTRA 20% OFF OUTLET PRICES ✦ ICONIC DESIGNS, PRICES YOU WON’T SEE AGAIN ';
const introParam = () => { try { return new URLSearchParams(location.search).get('intro'); } catch (e) { return null; } };
// jagged torn-paper edge as a CSS polygon (seeded so it is the same every time)
function tornEdge(top) {
  let x = 0, seed = top ? 7 : 13; const pts = [];
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  while (x <= 100) { pts.push([x, (top ? 100 : 0) + (top ? -1 : 1) * (rnd() * 9)]); x += 1.2 + rnd() * 2.2; }
  pts.push([100, top ? 96 : 4]);
  return top ? 'polygon(0 0, 100% 0, ' + pts.reverse().map(p => p[0] + '% ' + p[1] + '%').join(', ') + ')'
             : 'polygon(' + pts.map(p => p[0] + '% ' + p[1] + '%').join(', ') + ', 100% 100%, 0 100%)';
}
function PromoIntro() {
  const { lang } = I18N.useI18n();
  const tr = lang === 'tr';
  const forced = introParam();
  const variant = /^[abc]$/.test(forced || '') ? forced : INTRO_VARIANT;
  const [phase, setPhase] = React.useState(() => {
    if (!forced) {
      try {
        if (sessionStorage.getItem('mozaik.intro20')) return 'gone';
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'gone';
      } catch (e) {}
    }
    window.__promoIntro = true;
    return 'in';
  });
  React.useEffect(() => {
    if (phase !== 'in') return;
    try { sessionStorage.setItem('mozaik.intro20', '1'); } catch (e) {}
    document.documentElement.style.overflow = 'hidden';
    const t1 = setTimeout(() => setPhase('hold'), 60);
    const t2 = setTimeout(() => setPhase('out'), 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  React.useEffect(() => {
    if (phase !== 'out') return;
    const t = setTimeout(() => { setPhase('gone'); document.documentElement.style.overflow = ''; }, 1600);
    return () => clearTimeout(t);
  }, [phase]);
  if (phase === 'gone') return null;
  const skip = () => setPhase(p => (p === 'out' ? p : 'out'));
  const line = (tr ? TAPE_TR : TAPE_EN);
  const pct = tr ? '%' + PROMO_CFG.EXTRA : PROMO_CFG.EXTRA + '%';
  if (variant === 'b') {
    const rib = (line + ' ').repeat(5);
    return (
      <div className={'intro-b is-' + phase} onClick={skip} aria-hidden="true">
        <div className="intro-b__inner">
          <div className="intro-b__date">{tr ? '18 – 31 ARALIK' : '18 – 31 DECEMBER'}</div>
          <div className="intro-b__up">{tr ? 'OUTLET FİYATLARINA EK' : 'EXTRA ON OUTLET PRICES'}</div>
          <div className="intro-b__big">{'+' + pct}</div>
          <div className="intro-b__off">{tr ? 'İNDİRİM' : 'OFF'}</div>
          <div className="intro-b__slogan">{tr ? 'İkonik Tasarımlar. Bir Daha Görülmeyecek Fiyatlar.' : 'Iconic designs. Prices you won’t see again.'}</div>
        </div>
        <div className="intro-b__rib intro-b__rib--1"><span>{rib}</span></div>
        <div className="intro-b__rib intro-b__rib--2"><span>{rib}</span></div>
      </div>
    );
  }
  if (variant === 'c') {
    return (
      <div className={'intro-c is-' + phase} onClick={skip} aria-hidden="true">
        <div className="intro-c__strip">
          <span className="intro-c__from">{tr ? 'OUTLET FİYATLARINA EK' : 'EXTRA ON OUTLET PRICES'}</span>
          <span className="intro-c__big">{'+' + pct}</span>
          <span className="intro-c__sub">{tr ? 'İkonik Tasarımlar. Bir Daha Görülmeyecek Fiyatlar.' : 'Iconic designs. Prices you won’t see again.'}</span>
        </div>
        <div className="intro-c__paper intro-c__paper--top" style={{ clipPath: tornEdge(true) }}>
          <div className="intro-c__head"><small>{tr ? '18 – 31 ARALIK' : '18 – 31 DECEMBER'}</small><b>{tr ? 'EKSTRA İNDİRİM' : 'EXTRA SALE'}</b></div>
        </div>
        <div className="intro-c__paper intro-c__paper--bot" style={{ clipPath: tornEdge(false) }}>
          <div className="intro-c__foot">mozaik <span>OUTLET</span></div>
        </div>
      </div>
    );
  }
  // a: thin, dense bands that dissolve
  const txt = line.repeat(8);
  const N = 22;
  const order = [7, 15, 2, 19, 11, 4, 21, 9, 0, 13, 17, 5, 1, 20, 8, 14, 3, 18, 10, 6, 16, 12];
  return (
    <div className={'intro-a is-' + phase} onClick={skip} aria-hidden="true">
      <div className="intro-a__bg"/>
      {Array.from({ length: N }, (_, i) => (
        <div key={i} className={'intro-a__band' + (i % 2 ? ' is-dark' : '')}
             style={{ top: (i * 100 / (N - 1) - 3) + '%', '--rot': (i % 2 ? 3 : -3) + 'deg', '--i': i, '--o': order[i], '--dir': i % 2 ? 1 : -1 }}>
          <div className="intro-a__track"><span>{txt}</span><span>{txt}</span></div>
        </div>
      ))}
    </div>
  );
}

window.PROMO = { PromoIntro, PromoStrip, PROMO_CFG, promoActive, promoWeekLabel, applyPromo, PromoBanner, Extra10, PromoHero, PromoPopup };
