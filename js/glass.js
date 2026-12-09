// Liquid glass, after dashersw/liquid-glass-js (MIT). That library snapshots the page with
// html2canvas and refracts it in WebGL; here the same shape maths (signed distance to a
// rounded rect / pill / circle, exponential edge + rim intensity) bakes a displacement map
// that an SVG filter applies to the live backdrop. Chromium renders the refraction;
// other browsers get a frosted fallback from CSS.
const NS = 'http://www.w3.org/2000/svg';
const brands = navigator.userAgentData?.brands?.map((b) => b.brand).join(' ') || '';
export const canRefract = /Chromium|Google Chrome|Microsoft Edge|Opera/.test(brands);
let svg = null, uid = 0;
function host() {
  if (svg) return svg;
  svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.append(svg); return svg;
}
// signed distance to a rounded box centred at 0 (negative inside)
function sdBox(px, py, hw, hh, r) {
  const qx = Math.abs(px) - hw + r, qy = Math.abs(py) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}
/** Bake an RG displacement map: vectors point toward the centre, strongest near the rim. */
function bake(w, h, radius, { edge = 7, base = .08, rim = .5, magnify = 0 } = {}) {
  const S = 2, cw = Math.max(2, Math.round(w / S)), ch = Math.max(2, Math.round(h / S));
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'), img = g.createImageData(cw, ch), d = img.data;
  const hw = w / 2, hh = h / 2, r = Math.min(radius, hw, hh), m = Math.min(hw, hh);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const px = (x + .5) * S - hw, py = (y + .5) * S - hh;
    const sd = sdBox(px, py, hw, hh, r);
    const n = Math.max(0, -sd) / m;                                  // 0 at edge → 1 deep inside
    // gradient of the SDF by central differences = outward normal
    const e = 1, gx = sdBox(px + e, py, hw, hh, r) - sdBox(px - e, py, hw, hh, r), gy = sdBox(px, py + e, hw, hh, r) - sdBox(px, py - e, hw, hh, r);
    const gl = Math.hypot(gx, gy) || 1;
    const k = sd > 0 ? 0 : Math.exp(-n * edge) + rim * Math.exp(-n * edge * 3) + base * n + magnify * (1 - n);
    const vx = -gx / gl * k, vy = -gy / gl * k;                     // pull samples inward
    const i = (y * cw + x) * 4;
    d[i] = 128 + Math.max(-127, Math.min(127, vx * 127));
    d[i + 1] = 128 + Math.max(-127, Math.min(127, vy * 127));
    d[i + 2] = 128; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c.toDataURL();
}
/**
 * Make an element liquid glass. opts: radius (px or 'pill'), strength (px of refraction),
 * blur, edge, magnify (lens), tint.
 */
export function glassify(el, opts = {}) {
  el.classList.add('lg');
  if (opts.tint) el.style.setProperty('--lg-tint', opts.tint);
  if (!canRefract) { el.classList.add('lg-fallback'); return { update() {} }; }
  const id = `lg${++uid}`;
  const f = document.createElementNS(NS, 'filter');
  f.setAttribute('id', id); f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
  f.setAttribute('x', 0); f.setAttribute('y', 0);
  f.innerHTML = `<feImage result="map" preserveAspectRatio="none"/>
    <feGaussianBlur in="SourceGraphic" stdDeviation="${opts.blur ?? 1.2}" result="soft"/>
    <feDisplacementMap in="soft" in2="map" scale="${opts.strength ?? 40}" xChannelSelector="R" yChannelSelector="G" result="bent"/>
    <feColorMatrix in="bent" type="saturate" values="${opts.saturate ?? 1.5}"/>`;
  host().append(f);
  const im = f.querySelector('feImage');
  let lw = 0, lh = 0;
  function update() {
    const r = el.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
    if (!w || !h || (w === lw && h === lh)) return; lw = w; lh = h;
    const rad = opts.radius === 'pill' ? h / 2 : opts.radius === 'circle' ? Math.min(w, h) / 2 : (opts.radius ?? 24);
    f.setAttribute('width', w); f.setAttribute('height', h);
    im.setAttribute('width', w); im.setAttribute('height', h);
    im.setAttribute('href', bake(w, h, rad, opts));
    el.style.backdropFilter = el.style.webkitBackdropFilter = `url(#${id})`;
  }
  new ResizeObserver(update).observe(el); update();
  el.classList.add('lg-live');
  return { update };
}
