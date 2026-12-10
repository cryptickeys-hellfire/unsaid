// Grid collage: six portraits cut into a 6×6 grid of tiles. Tiles flip in waves from one face
// to the next, so for a moment every portrait is made of several people. Hover a tile to flip it.
const B = 'https://upload.wikimedia.org/wikipedia/commons/thumb/';
const P = [
  { f: '0/0f/1665_Girl_with_a_Pearl_Earring.jpg', cx: 0.47, cy: 0.42, s: 0.78, n: 'Vermeer, Girl with a Pearl Earring, c.1665' },
  { f: 'e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg', cx: 0.5, cy: 0.27, s: 0.56, n: 'Leonardo, Mona Lisa, c.1503' },
  { f: '4/4c/Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project_%28454045%29.jpg', cx: 0.5, cy: 0.4, s: 0.78, n: 'Van Gogh, Self-Portrait, 1887' },
  { f: 'b/bd/Rembrandt_van_Rijn_-_Self-Portrait_-_Google_Art_Project.jpg', cx: 0.5, cy: 0.34, s: 0.7, n: 'Rembrandt, Self-Portrait, 1659' },
  { f: '2/20/Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg', cx: 0.43, cy: 0.27, s: 0.5, n: 'Vermeer, The Milkmaid, c.1658' },
  { f: '0/06/Frida_Kahlo%2C_by_Guillermo_Kahlo.jpg', cx: 0.5, cy: 0.33, s: 0.72, n: 'Guillermo Kahlo, Frida Kahlo, 1932' },
];
const SAY = ["I'm sorry.", 'I was wrong.', "I'm not okay.", 'That hurt me.', 'I need help.', "I'm proud of you.", 'I miss you.', 'Can we talk?', 'I forgive you.', 'I love you.'];
// phones get Wikimedia's 500px thumbnails (about a quarter of the bytes); larger screens the 960px ones
const SIZE = typeof innerWidth !== 'undefined' && innerWidth < 700 ? 500 : 960;
const url = (p) => { const name = p.f.split('/').pop(); return `${B}${p.f}/${SIZE}px-${name}`; };

export function createCollage({ grid, say, cred }) {
  const N = 6, tiles = [];
  let srcs = P.map(() => null), cur = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const t = document.createElement('div'); t.className = 'tile';
    t.innerHTML = '<div></div><div></div>';
    const pos = `${i / (N - 1) * 100}% ${j / (N - 1) * 100}%`;
    t.children[0].style.backgroundPosition = pos; t.children[1].style.backgroundPosition = pos;
    const st = { el: t, i, j, face: 0, showing: -1, flipped: false };
    t.addEventListener('pointerenter', () => flipTo(st, (st.showing + 1 + Math.floor(Math.random() * (P.length - 1))) % P.length));
    grid.append(t); tiles.push(st);
  }
  function setFace(st, p) {
    const hidden = st.el.children[st.flipped ? 0 : 1];
    if (srcs[p]) hidden.style.backgroundImage = `url(${srcs[p]})`;
    return hidden;
  }
  function flipTo(st, p) {
    if (!srcs[p] || p === st.showing) return;
    setFace(st, p); st.flipped = !st.flipped; st.el.classList.toggle('f', st.flipped); st.showing = p;
  }
  // load + crop each portrait to a square around the face, only once the collage is getting close
  const load = (p, k) => {
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      const S = 720, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
      const side = p.s * img.naturalWidth, x = p.cx * img.naturalWidth - side / 2, y = p.cy * img.naturalHeight - side / 2;
      c.drawImage(img, Math.max(0, x), Math.max(0, y), side, side, 0, 0, S, S);
      try { srcs[k] = cv.toDataURL('image/jpeg', 0.86); } catch (e) { srcs[k] = url(p); }
      if (k === 0) tiles.forEach((st) => { st.el.children[0].style.backgroundImage = `url(${srcs[0]})`; st.showing = 0; });
    };
    img.src = url(p);
  };
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; near.disconnect();
    load(P[0], 0); setTimeout(() => P.slice(1).forEach((p, k) => load(p, k + 1)), 600);
  }, { rootMargin: '150% 0px' });
  near.observe(grid);
  // waves: every few seconds the whole portrait sweeps to the next face, diagonally
  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(grid);
  function wave() {
    if (!visible) return;
    let next = (cur + 1) % P.length, tries = 0; while (!srcs[next] && tries++ < P.length) next = (next + 1) % P.length;
    if (!srcs[next]) return; cur = next;
    const dir = Math.random() < 0.5;
    tiles.forEach((st) => { const d = dir ? st.i + st.j : (N - 1 - st.i) + st.j; setTimeout(() => flipTo(st, cur), d * 90 + Math.random() * 60); });
    cred.textContent = P[cur].n;
    scramble(SAY[Math.floor(Math.random() * SAY.length)]);
  }
  setInterval(wave, 3800);
  cred.textContent = P[0].n;
  // scramble text
  const glyphs = 'abcdefghijklmnopqrstuvwxyz!?.';
  let sid = 0;
  function scramble(to) {
    const id = ++sid, from = say.textContent, len = Math.max(from.length, to.length), t0 = performance.now();
    (function step() {
      if (id !== sid) return;
      const k = (performance.now() - t0) / 700; let out = '';
      for (let i = 0; i < len; i++) { const th = i / len; out += k > th + 0.25 ? (to[i] || '') : k > th ? glyphs[Math.floor(Math.random() * glyphs.length)] : (from[i] || ''); }
      say.textContent = out; if (k < 1.3) setTimeout(step, 30); else say.textContent = to;
    })();
  }
}
