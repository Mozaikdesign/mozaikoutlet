/* global React */
// Catalogue data is fetched async at startup; components that use it read from window.CATALOGUE.

// Category ordering for UI
const CATEGORY_ORDER = [
  'Sofas', 'Armchairs', 'Chairs', 'Beds & Daybeds',
  'Tables & Consoles', 'Coffee & Side Tables',
  'Storage & Bookcases', 'Poufs & Ottomans', 'Objects & Vases', 'Rugs',
  'Outdoor Seating', 'Outdoor Chairs', 'Outdoor Tables',
  'Outdoor Accents', 'Outdoor Architecture', 'Outdoor Rugs', 'Outdoor',
  'Indoor',
  'Pendants & Chandeliers', 'Table Lamps', 'Floor Lamps', 'Wall Lights',
];

// Helpers
const eurFmt = (n) => '€' + (n || 0).toLocaleString('en-US');
const pctFmt = (n) => '−' + n + '%';

// Placeholder SVG used when a photo fails to load
const PLACEHOLDER_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'>
      <rect width='200' height='200' fill='#efece6'/>
      <text x='100' y='108' text-anchor='middle' font-family='serif' font-size='14' fill='#7a6f55' font-style='italic'>No image</text>
    </svg>`
  );

function Img({ src, alt, style, className, fallback }) {
  const [err, setErr] = React.useState(0); // 1 = small photo failed (use fallback), 2 = show placeholder
  React.useEffect(() => setErr(0), [src]);
  const cur = err === 0 ? src : err === 1 && fallback ? fallback : null;
  return (
    <img
      src={cur || PLACEHOLDER_SVG}
      alt={alt || ''}
      loading="lazy"
      decoding="async"
      onError={() => setErr(e => (e === 0 && fallback && fallback !== src) ? 1 : 2)}
      style={style}
      className={className}
    />
  );
}

window.DATA = { CATEGORY_ORDER, eurFmt, pctFmt, Img, PLACEHOLDER_SVG };
