// Breathing pacer: phases, kinetic phase words, countdown, gentle haptics on phones.
import { letters, burstAt } from '../fx.js';

const PATTERNS = {
  calm: [['in', 'Breathe in', 4], ['out', 'Breathe out', 6]],
  box: [['in', 'Breathe in', 4], ['hold', 'Hold', 4], ['out', 'Breathe out', 4], ['rest', 'Hold', 4]],
  sleep: [['in', 'Breathe in', 4], ['hold', 'Hold', 7], ['out', 'Breathe out', 8]],
};
const GOAL = 6;

export function createPacer({ root, phaseEl, numEl, goBtn, countEl, nextEl, api }) {
  let pat = 'calm', running = false, timer = null, tick = null, breaths = 0;
  const setPhaseText = (txt) => { phaseEl.textContent = txt; letters(phaseEl); };
  root.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
    pat = b.dataset.p;
    root.querySelectorAll('[data-p]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    if (running) { stop(); start(); }
  }));
  function run(i) {
    const steps = PATTERNS[pat], [key, label, secs] = steps[i % steps.length];
    if (i > 0 && i % steps.length === 0) {
      breaths++; countEl.textContent = breaths;
      if (breaths === GOAL) { nextEl.classList.add('on'); burstAt(countEl, { n: 18, speed: 7 }); }
    }
    api.setPhase?.(key); setPhaseText(label);
    navigator.vibrate?.(key === 'in' ? 30 : key === 'out' ? [15, 60, 15] : 0);
    let left = secs; numEl.textContent = left;
    clearInterval(tick); tick = setInterval(() => { left--; numEl.textContent = left > 0 ? left : ''; }, 1000);
    timer = setTimeout(() => run(i + 1), secs * 1000);
  }
  function start() { running = true; goBtn.firstElementChild.textContent = 'Stop'; run(0); }
  function stop() {
    running = false; clearTimeout(timer); clearInterval(tick); goBtn.firstElementChild.textContent = 'Start';
    api.setPhase?.('idle'); setPhaseText(breaths ? 'Nicely done' : 'Ready when you are'); numEl.textContent = '';
  }
  goBtn.addEventListener('click', () => (running ? stop() : start()));
  // leaving the section pauses it
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && running) stop(); }, { threshold: .2 }).observe(root.closest('section'));
  setPhaseText('Ready when you are');
}
