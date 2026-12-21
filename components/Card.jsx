/* global React, DATA, I18N */
const { useState } = React;
const { Img, eurFmt } = DATA;
const { useI18n } = I18N;

// Localized quantity label: TR "N adet fiyatı", EN "price for two"
const QTY_WORDS_EN = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' };
function qtyLabel(qty, lang) {
  if (lang === 'tr') return qty + ' adet fiyatı';
  return 'price for ' + (QTY_WORDS_EN[qty] || qty);
}
// Single chairs (not sets) show "1 adet fiyatı" so buyers know the price is per piece
function isSingleChair(p) {
  return p.qty === 1 && /^(Chairs|Outdoor Chairs)$/.test(p.category) && !/set|takım|ottoman|table/i.test(p.name);
}
function onePieceLabel(lang) { return lang === 'tr' ? '1 adet fiyatı' : 'price for one'; }
window.QTYLABEL = { isSingleChair, onePieceLabel };

// ------- Grid card — clean, neutral, showroom-catalogue style -------
function GridCard({ product, onOpen, onSave, saved, cardStyle }) {
  const [hover, setHover] = useState(false);
  const [hasHovered, setHasHovered] = useState(false);
  const { lang } = useI18n();
  const lifes = Array.isArray(product.lifes) ? product.lifes : (product.life ? [product.life] : []);
  const firstLife = lifes[0];
  const showLife = hover && firstLife;

  const handleEnter = () => { setHover(true); setHasHovered(true); };

  return (
    <article
      className={'card card--' + cardStyle + (/Rugs$/.test(product.category || '') ? ' card--photo' : '')}
      onMouseEnter={handleEnter}
      onMouseLeave={() => setHover(false)}
      onClick={() => onOpen(product)}
    >
      <div className="card__image">
        <Img src={showLife ? firstLife : (product.thumb || product.dekupe)} fallback={showLife ? null : product.dekupe} alt={product.name}/>
        {product.discountPct >= 15 && (
          <span className="card__discount">{product.promo && <s>−{product.prevDiscountPct}%</s>}−{product.discountPct}%</span>
        )}
        {product.promo && (
          <span className="card__extra">{lang === 'tr' ? <><b>+%{window.PROMO.PROMO_CFG.EXTRA}</b> EKSTRA<span className="card__extra-w"> İNDİRİM</span></> : <><b>+{window.PROMO.PROMO_CFG.EXTRA}%</b> EXTRA<span className="card__extra-w"> OFF</span></>}</span>
        )}
        {product.qty !== 1 && (
          <span className={'card__qty card__qty--' + (product.qty === 2 ? 'two' : 'many')}>
            {qtyLabel(product.qty, lang)}
          </span>
        )}
        {isSingleChair(product) && (
          <span className="card__qty card__qty--two">{onePieceLabel(lang)}</span>
        )}
        {hasHovered && firstLife && product.dekupe && (
          <div className="card__photo-flip" aria-hidden="true">
            <Img src={showLife ? (product.thumb || product.dekupe) : firstLife} fallback={showLife ? product.dekupe : null} alt=""/>
            {lifes.length > 1 && (
              <span className="card__photo-count">+{lifes.length}</span>
            )}
          </div>
        )}
        <button
          className={'card__save ' + (saved ? 'is-saved' : '')}
          onClick={(e) => { e.stopPropagation(); onSave(product); }}
          aria-label="Save"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>
      <div className="card__body">
        <div className="card__brand">{product.brand}</div>
        <div className="card__name">{product.name}</div>
        <div className="card__prices">
          {product.extra10 && <window.PROMO.Extra10/>}
          <span className={'card__price' + (product.promo ? ' is-promo' : '')}>{eurFmt(product.saleEur)}</span>
          {product.listEur > product.saleEur ? (
            <span className="card__list">{eurFmt(product.listEur)}</span>
          ) : product.promo && (
            <span className="card__list">{eurFmt(product.prevSaleEur)}</span>
          )}
          <span className="card__vat">{lang === 'tr' ? '+KDV' : '+VAT'}</span>
        </div>
      </div>
    </article>
  );
}

// ------- Editorial card — larger, magazine-style, with copywriting -------
function EditorialCard({ product, onOpen, onSave, saved, index }) {
  const { lang } = useI18n();
  const [inView, setInView] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } }, { rootMargin: '200px' });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  // vary size based on index for rhythm
  const sizes = ['span-1', 'span-1', 'span-2', 'span-1', 'span-1', 'span-1'];
  const size = sizes[index % sizes.length];

  return (
    <article
      ref={ref}
      className={'ed-card ed-card--' + size}
      onClick={() => onOpen(product)}
    >
      <div className="ed-card__image">
        <Img src={product.thumb || product.dekupe} fallback={product.dekupe} alt={product.name}/>
        {(() => {
          if (!inView) return null;
          const lifes = Array.isArray(product.lifes) ? product.lifes : (product.life ? [product.life] : []);
          return lifes[0] ? (
            <div className="ed-card__life">
              <Img src={lifes[0]} alt={product.name + ' in situ'}/>
            </div>
          ) : null;
        })()}
      </div>
      <div className="ed-card__body">
        <div className="ed-card__line">
          <span className="ed-card__brand">— {product.brand}</span>
          <span className="ed-card__qty">{isSingleChair(product) ? onePieceLabel(lang) : product.qty === 1 ? (lang === 'tr' ? 'tek adet' : 'one only') : qtyLabel(product.qty, lang)}</span>
        </div>
        <h3 className="ed-card__name">{product.name}</h3>
        <div className="ed-card__meta">{product.category}</div>
        <div className="ed-card__prices">
          <span className="ed-card__list">{eurFmt(product.listEur > product.saleEur ? product.listEur : product.prevSaleEur)}</span>
          <span className="ed-card__arrow">→</span>
          <span className="ed-card__sale">{eurFmt(product.saleEur)}</span>
          {product.extra10 && <window.PROMO.Extra10/>}
          <span className="ed-card__pct">{product.promo && <i className="promo-week">{window.PROMO.promoWeekLabel(lang)}</i>}{product.promo && <s>−{product.prevDiscountPct}%</s>} −{product.discountPct}%</span>
        </div>
      </div>
    </article>
  );
}

// ------- List row — dense, table-like -------
function ListRow({ product, onOpen, onSave, saved }) {
  const { lang } = useI18n();
  return (
    <tr className="list-row" onClick={() => onOpen(product)}>
      <td className="list-row__img">
        <Img src={product.thumb || product.dekupe} fallback={product.dekupe} alt={product.name}/>
      </td>
      <td className="list-row__brand">{product.brand}</td>
      <td className="list-row__name">
        <div>{product.name}</div>
        <div className="list-row__cat">{product.category}</div>
      </td>
      <td className="list-row__qty">{product.qty}</td>
      <td className="list-row__list">{eurFmt(product.listEur)}</td>
      <td className="list-row__sale">
        {product.promo && <span className="list-row__prev">{eurFmt(product.prevSaleEur)}</span>}
        {product.extra10 && <window.PROMO.Extra10 className="promo-extra--block"/>}
        {eurFmt(product.saleEur)}
        <span className="list-row__pct">{product.promo && <i className="promo-week">{window.PROMO.promoWeekLabel(lang)}</i>}{product.promo && <s>−{product.prevDiscountPct}%</s>} −{product.discountPct}%</span>
      </td>
      <td className="list-row__cta">
        <button onClick={(e) => { e.stopPropagation(); onOpen(product); }}>view →</button>
      </td>
    </tr>
  );
}

window.CARDS = { GridCard, EditorialCard, ListRow };
