const COARSE = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
// Four moves for a hard conversation, pinned while you scroll, over a warped grid.
// The grid bends toward the cursor (a lens) and its tension changes with each move:
// tight and knotted at the start, loosening as the conversation finds its footing.
export const MOVES = [
  { c: '#f6b8c2', t: 'Open with the thing you both want.', lead: 'Before the problem, name the reason you are bothering to bring it up. It tells them this is a repair, not an attack.',
    no: 'We need to talk about your attitude.', yes: 'I want us to be good flatmates, and something\'s been bugging me. Can I tell you?' },
  { c: '#f7d046', t: 'Say what happened. Not what it means.', lead: 'A camera could have recorded what you saw. It could not have recorded "lazy" or "disrespectful". Stick to what the camera saw.',
    no: 'You clearly don\'t respect my time.', yes: 'You arrived at 8:40 for an 8:00 dinner, and I hadn\'t heard from you.' },
  { c: '#9cc6e8', t: 'Say how it landed on you.', lead: 'Your feeling is the one part of the story nobody can argue with. "I felt" opens a door. "You made me feel" slams it.',
    no: 'You made me look like an idiot.', yes: 'I felt embarrassed, and a bit alone, sitting there checking my phone.' },
  { c: '#b9a5e8', t: 'Ask. Then actually listen.', lead: 'End with a real question, and give it room. Most hard conversations turn on whatever you learn in the next minute.',
    no: 'So are you going to fix it or not?', yes: 'What was going on for you? I\'d like to understand.' },
];

export function createMoves({ section, canvas, stage, dots, count }) {
  const words = (s) => s.split(' ').map((w, i) => `<span class="w"><span style="transition-delay:${i * 40}ms">${w}</span></span>`).join(' ');
  const els = MOVES.map((m, i) => {
    const d = document.createElement('div'); d.className = 'move'; d.style.setProperty('--c', m.c);
    d.innerHTML = `<div><div class="move-n">0${i + 1}</div><h3>${words(m.t)}</h3><p class="lead">${m.lead}</p></div>
      <div class="pair"><div class="no"><small>Not this</small>${m.no}</div><div class="yes"><small>Try this</small>${m.yes}</div></div>`;
    stage.append(d);
    const dot = document.createElement('i'); dot.innerHTML = '<em></em>'; dots.append(dot);
    return d;
  });
  const ctx = canvas.getContext('2d');
  let W = 1, H = 1, dpr = 1, mx = -1, my = -1, tmx = 0.5, tmy = 0.5, cur = -1, p = 0, visible = false, lens = 0, tLens = 0;
  function resize() { dpr = Math.min(devicePixelRatio, 2); const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  resize(); addEventListener('resize', resize);
  section.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(); tmx = (e.clientX - r.left) / W; tmy = (e.clientY - r.top) / H; tLens = 1;
    // the next move opens out of a circle that starts under the pointer
    stage.style.setProperty('--mx', (tmx * 100).toFixed(1) + '%'); stage.style.setProperty('--my', (tmy * 100).toFixed(1) + '%');
  });
  section.addEventListener('pointerleave', () => { tLens = 0; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  if (mx < 0) { mx = 0.5; my = 0.5; }

  function warp(x, y, t, k) {
    // k: 0 = knotted (move 1) → 1 = relaxed (move 4)
    let nx = x, ny = y;
    // knot: a twist around a wandering centre
    const kx = 0.5 + Math.sin(t * 0.3) * 0.18, ky = 0.5 + Math.cos(t * 0.23) * 0.14;
    const dx = x - kx, dy = (y - ky) * H / W, d = Math.hypot(dx, dy);
    const tw = (1 - k) * 1.3 * Math.exp(-d * d * 9);
    const a = tw * Math.sin(t * 0.6 + d * 4);
    nx = kx + dx * Math.cos(a) - dy * Math.sin(a); ny = ky + (dx * Math.sin(a) + dy * Math.cos(a)) * W / H;
    // breathing waves, calmer as k rises
    nx += Math.sin(y * 8 + t * 0.8) * 0.008 * (1.4 - k);
    ny += Math.sin(x * 7 - t * 0.7) * 0.01 * (1.4 - k);
    // cursor lens: bulge toward the pointer
    const lx = nx - mx, ly = (ny - my) * H / W, ld = Math.hypot(lx, ly), R = 0.22;
    if (ld < R && lens > 0.01) { const s = Math.pow(1 - ld / R, 2) * 0.55 * lens; nx += lx * s; ny += ly * s * W / H; }
    return [nx * W, ny * H];
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const k = Math.min(1, p * 1.15), col = MOVES[Math.max(0, cur)].c;
    // touch screens are narrow and usually slower: a lighter grid looks the same at that size
    const cols = COARSE ? 16 : 30, rows = Math.round(cols * H / W) + 1, seg = COARSE ? 24 : 40;
    ctx.lineWidth = 1;
    for (let pass = 0; pass < 2; pass++) {
      const n = pass ? rows : cols;
      for (let i = 0; i <= n; i++) {
        const u = i / n; ctx.beginPath();
        for (let s = 0; s <= seg; s++) { const v = s / seg; const [x, y] = pass ? warp(v, u, t, k) : warp(u, v, t, k); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = i % 5 === 0 ? col + '55' : 'rgba(243,239,232,.11)'; ctx.stroke();
      }
    }
  }
  (function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const r = section.getBoundingClientRect();
    p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    mx += (tmx - mx) * 0.08; my += (tmy - my) * 0.08; lens += (tLens - lens) * 0.06;
    const i = Math.min(MOVES.length - 1, Math.floor(p * MOVES.length * 0.999));
    if (i !== cur) { cur = i; els.forEach((e, k) => e.classList.toggle('on', k === i)); count.textContent = `0${i + 1} / 0${MOVES.length}`; }
    [...dots.children].forEach((d, k) => { const f = Math.max(0, Math.min(1, p * MOVES.length - k)); d.firstChild.style.transform = `scaleX(${f})`; });
    draw(now / 1000);
  })(0);
}
