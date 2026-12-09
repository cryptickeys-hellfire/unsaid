// Small motion kit shared by every section: shake, burst, glitch, typewriter, count-up,
// pop-in, kinetic letters. Everything respects prefers-reduced-motion.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAL = ['#ff4a1c', '#f6b8c2', '#f7d046', '#b9a5e8', '#9cc6e8', '#2f5d3a'];

/** Impact shake: decaying random offsets on an element (or the page). */
export function shake(el = document.body, power = 10, ms = 420) {
  if (reduced) return;
  const t0 = performance.now();
  (function step(n) {
    const k = (n - t0) / ms;
    if (k >= 1) { el.style.translate = ''; return; }
    const a = power * Math.pow(1 - k, 2);
    el.style.translate = `${(Math.random() - .5) * 2 * a}px ${(Math.random() - .5) * 2 * a}px`;
    requestAnimationFrame(step);
  })(t0);
}

/** Burst: lines and dots shoot out from a point (viewport coords). */
let burstCv = null, burstCtx = null, parts = [], running = false, lastT = 0;
function ensureLayer() {
  if (burstCv) return;
  burstCv = document.createElement('canvas'); burstCv.className = 'fx-layer'; document.body.append(burstCv);
  burstCtx = burstCv.getContext('2d');
  const fit = () => { const d = Math.min(devicePixelRatio, 2); burstCv.width = innerWidth * d; burstCv.height = innerHeight * d; burstCtx.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener('resize', fit);
}
function loop(now) {
  const dt = Math.min(.1, lastT ? (now - lastT) / 1000 : 1 / 60), f = dt * 60; lastT = now;
  running = true;
  burstCtx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life > 0);
  for (const p of parts) {
    p.life -= dt; p.x += p.vx * f; p.y += p.vy * f; p.vx *= Math.pow(.9, f); p.vy = p.vy * Math.pow(.9, f) + p.g * f;
    const a = Math.max(0, p.life / p.max);
    burstCtx.globalAlpha = a;
    if (p.kind === 'line') {
      burstCtx.strokeStyle = p.c; burstCtx.lineWidth = 3; burstCtx.lineCap = 'round';
      burstCtx.beginPath(); burstCtx.moveTo(p.x, p.y); burstCtx.lineTo(p.x - p.vx * 4, p.y - p.vy * 4); burstCtx.stroke();
    } else if (p.kind === 'petal') {
      burstCtx.save(); burstCtx.translate(p.x, p.y); burstCtx.rotate(p.rot += p.vr); burstCtx.fillStyle = p.c;
      burstCtx.beginPath(); burstCtx.ellipse(0, 0, p.r, p.r * .5, 0, 0, Math.PI * 2); burstCtx.fill(); burstCtx.restore();
    } else { burstCtx.fillStyle = p.c; burstCtx.beginPath(); burstCtx.arc(p.x, p.y, p.r * a + .5, 0, Math.PI * 2); burstCtx.fill(); }
  }
  burstCtx.globalAlpha = 1;
  if (parts.length) requestAnimationFrame(loop); else { running = false; lastT = 0; burstCtx.clearRect(0, 0, innerWidth, innerHeight); }
}
export function burst(x, y, { n = 22, colors = PAL, speed = 9, petals = false, gravity = 0 } = {}) {
  if (reduced) return;
  ensureLayer();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * .3, s = speed * (.5 + Math.random() * .7);
    const kind = petals ? 'petal' : i % 2 ? 'line' : 'dot';
    const life = .6 + Math.random() * .5 + (petals ? .9 : 0);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (petals ? 3 : 0), g: petals ? .25 : gravity, r: petals ? 6 + Math.random() * 6 : 3 + Math.random() * 3,
      c: colors[i % colors.length], kind, life, max: life, rot: Math.random() * 6, vr: (Math.random() - .5) * .3 });
  }
  if (!running) requestAnimationFrame(loop);
}
export function burstAt(el, opts) { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, opts); }

/** Glitch: RGB-split + sliced jitter for a moment (CSS-driven, see .glitching). */
export function glitch(el, ms = 520) {
  if (reduced) return;
  el.classList.remove('glitching'); void el.offsetWidth; el.classList.add('glitching');
  clearTimeout(el._gt); el._gt = setTimeout(() => el.classList.remove('glitching'), ms);
}

/** Typewriter: reveals text one character at a time; returns a cancel fn. */
export function typewriter(el, text, { cps = 55, caret = true } = {}) {
  clearInterval(el._tw);
  if (reduced) { el.textContent = text; return () => {}; }
  let i = 0; el.textContent = ''; el.classList.toggle('typing-caret', caret);
  el._tw = setInterval(() => {
    i = Math.min(text.length, i + Math.max(1, Math.round(cps / 60)));
    el.textContent = text.slice(0, i);
    if (i >= text.length) { clearInterval(el._tw); setTimeout(() => el.classList.remove('typing-caret'), 900); }
  }, 1000 / 60);
  return () => clearInterval(el._tw);
}

/** Count-up: runs fast then lands (expo-out). */
export function countUp(el, to, { from = 0, ms = 1400, fmt = (v) => Math.round(v).toString() } = {}) {
  if (reduced) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  (function step(n) {
    const k = Math.min(1, (n - t0) / ms), e = k === 1 ? 1 : 1 - Math.pow(2, -10 * k);
    el.textContent = fmt(from + (to - from) * e);
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}

/** Kinetic letters: wrap each character so CSS can flip/spin them in. */
export function letters(el) {
  const txt = el.textContent; el.setAttribute('aria-label', txt);
  // letters grouped per word so a line can only break between words
  let i = 0;
  el.innerHTML = txt.split(' ').map((w) => {
    const html = [...w].map((c) => `<span class="kl" style="--i:${i++}">${c}</span>`).join(''); i++;
    return `<span class="kw" aria-hidden="true">${html}</span>`;
  }).join(' ');
  return el.querySelectorAll('.kl');
}

/** Pop-in with overshoot for anything that enters the viewport (.pop). */
export function observePops(root = document) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('popped'); io.unobserve(e.target); } }), { threshold: .25 });
  root.querySelectorAll('.pop').forEach((el) => io.observe(el));
  return io;
}

/** Magnetic hover: elements lean toward the pointer. */
export function magnetic(el, strength = .25) {
  if (reduced || matchMedia('(hover:none)').matches) return;
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.translate = `${(e.clientX - r.left - r.width / 2) * strength}px ${(e.clientY - r.top - r.height / 2) * strength}px`; });
  el.addEventListener('pointerleave', () => { el.style.translate = ''; });
}

/** Sting: a gentle recoil and a soft red wash, instead of a shake. */
export function sting(el) {
  el.classList.remove('stung'); void el.offsetWidth; el.classList.add('stung');
  clearTimeout(el._st); el._st = setTimeout(() => el.classList.remove('stung'), 1100);
}
