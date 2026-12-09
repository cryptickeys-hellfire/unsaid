// Intro: letters flip and spin into the word, a count-up runs to 100, then red ink floods
// the screen (blobs merging through a goo filter) and drains away to reveal the hero.
import { letters, countUp, reduced } from './fx.js';

export function runIntro({ el, word, count, ink, onReveal }) {
  const done = () => { el.classList.add('gone'); document.documentElement.classList.remove('intro-on'); onReveal?.(); };
  if (reduced || sessionStorage.getItem('unsaid-intro')) { done(); return; }
  sessionStorage.setItem('unsaid-intro', '1');
  document.documentElement.classList.add('intro-on');
  window.lenis?.stop();

  // goo filter: blur, then a steep alpha curve so overlapping blobs fuse like liquid
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0';
  svg.innerHTML = '<filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="18"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 36 -16"/></filter>';
  el.append(svg); ink.style.filter = 'url(#goo)';

  letters(word);
  countUp(count, 100, { ms: 1500 });

  const blobs = [];
  const W = innerWidth, H = innerHeight, R = Math.hypot(W, H);
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('i');
    const x = i === 0 ? W / 2 : Math.random() * W, y = i === 0 ? H / 2 : Math.random() * H, s = (i === 0 ? .9 : .25 + Math.random() * .35) * R;
    Object.assign(b.style, { left: x + 'px', top: y + 'px', width: s + 'px', height: s + 'px' });
    ink.append(b); blobs.push(b);
  }
  let skipped = false;
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  function flood() {
    blobs.forEach((b, i) => b.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: 'translate(-50%,-50%) scale(1.15)' }],
      { duration: 700, delay: i * 25, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' }));
    at(820, () => { el.classList.add('out'); el.style.pointerEvents = 'none'; onReveal?.(); drain(); });
  }
  function drain() {
    blobs.forEach((b, i) => b.animate([{ transform: 'translate(-50%,-50%) scale(1.15)' }, { transform: 'translate(-50%,-50%) scale(0)' }],
      { duration: 800, delay: 60 + (blobs.length - i) * 22, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }));
    at(1350, () => { el.classList.add('gone'); document.documentElement.classList.remove('intro-on'); window.lenis?.start(); });
  }
  at(1750, flood);
  const skip = () => { if (skipped) return; skipped = true; timers.forEach(clearTimeout); timers.length = 0; flood(); };
  el.addEventListener('pointerdown', skip, { once: true });
  addEventListener('keydown', skip, { once: true });
}
