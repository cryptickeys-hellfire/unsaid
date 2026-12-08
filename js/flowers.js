// Floral scramble: procedurally drawn flowers (pre-rendered to sprites) on spring physics.
// The cursor pushes them out of the way, a click scatters them, and they always find their way home.
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const PAL = {
  daisy: [['#fbf8f1', '#f2c230'], ['#f6b8c2', '#ff4a1c'], ['#fbf8f1', '#ff8a3d']],
  poppy: [['#ff4a1c', '#171412'], ['#ff6f91', '#2a1a2e'], ['#f7d046', '#3b2a12']],
  cosmos: [['#b9a5e8', '#f7d046'], ['#f6b8c2', '#f7d046'], ['#ff8fab', '#fff1a8']],
  tulip: [['#ff4a1c', '#c2300f'], ['#f7d046', '#e3a812'], ['#f6b8c2', '#e17d92']],
  bloom: [['#9cc6e8', '#fbf8f1'], ['#b9a5e8', '#fbf8f1'], ['#ff8a3d', '#fbe1a8']],
};

function petal(c, len, wid, tipRound = 1) {
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(wid, -len * 0.3, wid * tipRound, -len * 0.9, 0, -len);
  c.bezierCurveTo(-wid * tipRound, -len * 0.9, -wid, -len * 0.3, 0, 0);
  c.fill();
}
function makeSprite(type, pal, seed) {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d'), R = rng(seed); c.translate(S / 2, S / 2);
  const [p, q] = pal;
  if (type === 'daisy') {
    const n = 14 + Math.floor(R() * 8);
    for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * Math.PI * 2 + R() * 0.08); c.fillStyle = p; petal(c, 104 + R() * 10, 15, 0.9); c.restore(); }
    c.fillStyle = q; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 40; i++) { const a = R() * 7, r = Math.sqrt(R()) * 26; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 2, 0, 7); c.fill(); }
  } else if (type === 'poppy') {
    for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * Math.PI * 2 + R() * 0.3); c.fillStyle = p; c.beginPath(); c.ellipse(0, -52, 58, 62, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * Math.PI * 2); c.beginPath(); c.ellipse(0, -30, 22, 34, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = q; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fill();
    c.strokeStyle = q; c.lineWidth = 3; for (let i = 0; i < 18; i++) { const a = i / 18 * 7; c.beginPath(); c.moveTo(Math.cos(a) * 20, Math.sin(a) * 20); c.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); c.stroke(); c.beginPath(); c.arc(Math.cos(a) * 39, Math.sin(a) * 39, 3, 0, 7); c.fillStyle = q; c.fill(); }
  } else if (type === 'cosmos') {
    const n = 8;
    for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * Math.PI * 2); c.fillStyle = p; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(34, -30, 40, -90, 26, -108); c.lineTo(12, -98); c.lineTo(0, -110); c.lineTo(-12, -98); c.lineTo(-26, -108); c.bezierCurveTo(-40, -90, -34, -30, 0, 0); c.fill(); c.restore(); }
    c.fillStyle = q; c.beginPath(); c.arc(0, 0, 22, 0, 7); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 24; i++) { const a = R() * 7, r = Math.sqrt(R()) * 18; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 2.2, 0, 7); c.fill(); }
  } else if (type === 'tulip') {
    c.translate(0, 30);
    c.fillStyle = '#2f5d3a'; c.fillRect(-4, 10, 8, 80);
    c.fillStyle = q; c.beginPath(); c.moveTo(-58, -40); c.bezierCurveTo(-64, 20, -30, 40, 0, 40); c.bezierCurveTo(30, 40, 64, 20, 58, -40); c.lineTo(30, -10); c.lineTo(0, -60); c.lineTo(-30, -10); c.closePath(); c.fill();
    c.fillStyle = p; c.beginPath(); c.moveTo(-40, -70); c.bezierCurveTo(-60, 10, -20, 40, 0, 40); c.bezierCurveTo(20, 40, 60, 10, 40, -70); c.bezierCurveTo(25, -40, 10, -50, 0, -78); c.bezierCurveTo(-10, -50, -25, -40, -40, -70); c.fill();
  } else if (type === 'bloom') { // round layered bloom
    for (let l = 0; l < 3; l++) { const n = 9 - l * 2, rr = 100 - l * 30; c.fillStyle = l % 2 ? q : p; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * Math.PI * 2 + l * 0.4); c.beginPath(); c.ellipse(0, -rr * 0.55, rr * 0.32, rr * 0.5, 0, 0, 7); c.fill(); c.restore(); } }
    c.fillStyle = '#f7d046'; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill();
  } else if (type === 'leaf') {
    c.fillStyle = p; c.rotate(-0.4); c.beginPath(); c.moveTo(0, 110); c.bezierCurveTo(70, 50, 60, -60, 0, -110); c.bezierCurveTo(-60, -60, -70, 50, 0, 110); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 105); c.lineTo(0, -100); c.stroke();
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, i * 26); c.lineTo(32, i * 26 - 24); c.moveTo(0, i * 26); c.lineTo(-32, i * 26 - 24); c.stroke(); }
  }
  // light it: petals cup toward the centre (darker), catch a key light from the top-left
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  const cup = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  cup.addColorStop(0, 'rgba(40,10,0,.34)'); cup.addColorStop(0.22, 'rgba(40,10,0,.12)'); cup.addColorStop(0.55, 'rgba(0,0,0,0)'); cup.addColorStop(1, 'rgba(255,255,255,.10)');
  c.fillStyle = cup; c.fillRect(0, 0, S, S);
  const key = c.createLinearGradient(0, 0, S, S);
  key.addColorStop(0, 'rgba(255,255,255,.26)'); key.addColorStop(0.5, 'rgba(255,255,255,0)'); key.addColorStop(1, 'rgba(30,10,0,.24)');
  c.fillStyle = key; c.fillRect(0, 0, S, S);
  c.globalCompositeOperation = 'source-over';
  // soft shadow version: the shape alone, blurred (shadowBlur works everywhere, unlike ctx.filter)
  const sh = document.createElement('canvas'); sh.width = sh.height = S; const s2 = sh.getContext('2d');
  s2.shadowColor = 'rgba(52,32,14,.55)'; s2.shadowBlur = 16; s2.shadowOffsetX = 4000; s2.drawImage(cv, -4000, 0);
  cv.shadow = sh;
  return cv;
}

export function buildSprites() {
  const list = []; let seed = 11;
  for (const [type, pals] of Object.entries(PAL)) for (const pal of pals) list.push(makeSprite(type, pal, seed++ * 977));
  for (const g of ['#2f5d3a', '#4f7f4a', '#1f3f2a']) list.push(Object.assign(makeSprite('leaf', [g], seed++ * 977), { leaf: true }));
  return list;
}

// A field of flowers rendered into one or two canvases (back/front) sharing physics.
export function createField({ back, front, sprites, count = 70, layout = 'hero', interactEl }) {
  const canvases = [back, front].filter(Boolean);
  const ctxs = canvases.map((c) => c.getContext('2d'));
  const R = rng(4242);
  let W = 1, H = 1, dpr = 1, mx = -9999, my = -9999, pmx = 0, pmy = 0, active = true, t0 = performance.now();
  const F = [];
  function home(i) {
    if (layout === 'hero') {
      // ring of flowers around the title, denser at the edges, a few crossing it
      const a = R() * Math.PI * 2, band = R();
      const rx = band < 0.86 ? 0.32 + R() * 0.2 : R() * 0.3;
      return [0.5 + Math.cos(a) * rx, 0.5 + Math.sin(a) * rx * 0.9];
    }
    return [R(), 0.25 + R() * 0.75];
  }
  function add(x, y, opts = {}) {
    const sp = sprites[Math.floor(R() * sprites.length)];
    const size = (sp.leaf ? 0.5 : 0.75) * (0.35 + R() * 0.75) * (opts.scale || 1);
    const f = { sp, hx: x, hy: y, x, y, vx: 0, vy: 0, rot: R() * 6.28, hr: 0, vr: 0, size, layer: opts.layer ?? (R() < 0.42 ? 1 : 0), born: performance.now() + (opts.delay ?? R() * 900), sway: R() * 6.28 };
    f.hr = f.rot; F.push(f); return f;
  }
  for (let i = 0; i < count; i++) { const [x, y] = home(i); const f = add(x, y); if (layout === 'hero' && Math.hypot(x - 0.5, (y - 0.5) * 1.2) < 0.3) { f.layer = 0; f.size *= 0.8; } }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = canvases[0].getBoundingClientRect(); W = r.width; H = r.height;
    canvases.forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
    ctxs.forEach((c) => c.setTransform(dpr, 0, 0, dpr, 0, 0));
  }
  resize(); addEventListener('resize', resize);
  const el = interactEl || canvases[canvases.length - 1].parentElement;
  el.addEventListener('pointermove', (e) => { const r = canvases[0].getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  el.addEventListener('pointerleave', () => { mx = my = -9999; });
  el.addEventListener('pointerdown', (e) => { const r = canvases[0].getBoundingClientRect(); burst(e.clientX - r.left, e.clientY - r.top, 1); });
  function burst(x, y, k = 1) {
    for (const f of F) { const dx = f.x * W - x, dy = f.y * H - y, d = Math.hypot(dx, dy) + 1; const s = k * 26 * Math.exp(-d / 380); f.vx += dx / d * s / W; f.vy += dy / d * s / H; f.vr += (Math.random() - 0.5) * 0.6 * k; }
  }
  new IntersectionObserver(([e]) => { active = e.isIntersecting; }).observe(canvases[0]);
  const base = Math.max(0.55, Math.min(1, innerWidth / 1400));
  function frame(now) {
    requestAnimationFrame(frame);
    if (!active) return;
    const t = (now - t0) / 1000;
    const mvx = mx - pmx, mvy = my - pmy; pmx = mx; pmy = my;
    const RAD = 150;
    ctxs.forEach((c) => c.clearRect(0, 0, W, H));
    for (const f of F) {
      const px = f.x * W, py = f.y * H, dx = px - mx, dy = py - my, d = Math.hypot(dx, dy);
      if (d < RAD) { const k = Math.pow(1 - d / RAD, 2); f.vx += (dx / (d + 1) * 2.4 * k + mvx * 0.02 * k) / W; f.vy += (dy / (d + 1) * 2.4 * k + mvy * 0.02 * k) / H; f.vr += (mvx * 0.0015 + (Math.random() - 0.5) * 0.02) * k; }
      f.vx += (f.hx - f.x) * 0.018; f.vy += (f.hy - f.y) * 0.018; f.vr += (f.hr - f.rot) * 0.02;
      f.vx *= 0.88; f.vy *= 0.88; f.vr *= 0.86;
      f.x += f.vx; f.y += f.vy; f.rot += f.vr;
      const age = Math.max(0, Math.min(1, (now - f.born) / 900)), grow = age === 0 ? 0 : 1 - Math.pow(1 - age, 3) * Math.cos(age * 6) ;
      if (grow <= 0) continue;
      // lift: a pushed flower rises off the paper, grows a touch and throws its shadow further
      const spd = Math.hypot(f.vx * W, f.vy * H);
      f.lift = (f.lift || 0) + (Math.min(1, spd / 9) - (f.lift || 0)) * 0.15;
      const s = f.size * base * Math.max(0, grow) * 256 * 0.5 * (1 + f.lift * 0.14);
      const c = ctxs[Math.min(ctxs.length - 1, f.layer)];
      const rot = f.rot + Math.sin(t * 0.8 + f.sway) * 0.05;
      const off = s * (0.07 + f.layer * 0.05 + f.lift * 0.22);
      if (f.sp.shadow) {
        c.save(); c.globalAlpha = 0.85 - f.lift * 0.35; c.translate(f.x * W + off * 0.6, f.y * H + off); c.rotate(rot);
        const ss = s * (1.02 + f.lift * 0.08); c.drawImage(f.sp.shadow, -ss, -ss, ss * 2, ss * 2); c.restore();
      }
      c.save(); c.translate(f.x * W, f.y * H); c.rotate(rot);
      c.drawImage(f.sp, -s, -s, s * 2, s * 2); c.restore();
    }
  }
  requestAnimationFrame(frame);
  return {
    burst,
    plant(x, y, n = 14) { // x,y in px: a cluster grows where you clicked
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.random() * 120; add((x + Math.cos(a) * r) / W, (y + Math.sin(a) * r * 0.6) / H, { delay: i * 60, layer: 0, scale: 1.1 }); }
      if (F.length > 260) F.splice(0, F.length - 260);
    },
  };
}
