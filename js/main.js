import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { buildSprites, createField } from './flowers.js';
import { createCollage } from './collage.js';
import { createMoves } from './moves.js';
import { createRewrite } from './rewrite.js';
import { createPractice } from './practice.js';
import { runIntro } from './intro.js';
import { glassify } from './glass.js';
import { letters, countUp, burst, burstAt, observePops, magnetic, reduced } from './fx.js';
import { story, PEOPLE } from './story.js';
import { sfx } from './sound.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* smooth scroll, driven by GSAP's ticker so ScrollTrigger and Lenis share one clock */
const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
window.lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { duration: 1.6 }); }));

/* intro */
runIntro({ el: $('#intro'), word: $('#introWord'), count: $('#introCount'), ink: $('#ink'), onReveal: () => { document.body.classList.add('revealed'); heroIn(); } });

/* ---------- sound toggle ---------- */
const snd = $('#sndBtn');
const setSnd = (v) => { snd.classList.toggle('on', v); snd.setAttribute('aria-pressed', v); snd.title = v ? 'Sound on' : 'Sound off'; };
setSnd(false);
snd.addEventListener('click', () => { const v = sfx.toggle(); setSnd(v); if (v) sfx.good(); });
// gentle paper rustle on any button press
document.addEventListener('pointerdown', (e) => { if (e.target.closest('button,.chip')) sfx.paper(); });

/* ---------- GSAP: headings rise out of masks, letter by letter ---------- */
document.fonts.ready.then(() => {
  document.querySelectorAll('h2.split').forEach((h) => {
    const st = SplitText.create(h, { type: 'lines,words,chars', mask: 'lines', linesClass: 'sl' });
    gsap.from(st.chars, { yPercent: 120, rotate: 8, opacity: 0, duration: 1.05, ease: 'expo.out', stagger: { each: .012, from: 'start' },
      scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
  });
  ScrollTrigger.refresh();
});

/* dark sections open out of a rounded card as they arrive (zoom-through) */
if (!reduced) ['#moves', '#practice', '#breathe'].forEach((id) => {
  const el = $(id);
  gsap.fromTo(el, { clipPath: 'inset(4% 5% 0% 5% round 36px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
    scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 15%', scrub: true } });
});

/* ---------- nav: liquid glass pill, sliding blob, light/dark awareness ---------- */
const nav = $('.nav'), pill = $('#navPill'), blob = $('#navBlob');
glassify(pill, { radius: 'pill', strength: 46, edge: 6, blur: .8 });
glassify($('#navCta'), { radius: 'pill', strength: 36, edge: 5 });
const links = [...pill.querySelectorAll('a')];
const sections = links.map((a) => $(a.getAttribute('href')));
const DARK = ['moves', 'practice', 'breathe'];
const DARK_EL = DARK.map((id) => document.getElementById(id)).filter(Boolean);
let lastY = 0, curSec = null;
function moveBlob(a) {
  if (!a) { blob.style.opacity = 0; return; }
  const r = a.getBoundingClientRect(), pr = pill.getBoundingClientRect();
  blob.style.left = r.left - pr.left + 'px'; blob.style.width = r.width + 'px'; blob.style.opacity = 1;
}
function navTick() {
  const y = scrollY, mid = innerHeight * .45;
  let on = null;
  sections.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) on = i; });
  if (on !== curSec) {
    curSec = on; links.forEach((a, i) => a.classList.toggle('on', i === on)); moveBlob(links[on]);
    const c = $('#carry'); if (matchMedia('(hover: hover)').matches) c.classList.add('peek'); clearTimeout(c._pk); c._pk = setTimeout(() => c.classList.remove('peek'), 2600);
  }
  // which section sits under the nav? cheap rect checks instead of a hit-test every frame
  const overDark = DARK_EL.some((d) => { const r = d.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
  nav.classList.toggle('dark', overDark);
  nav.classList.toggle('hide', y > lastY + 4 && y > innerHeight * .8 && !nav.matches(':hover'));
  if (y < lastY - 4) nav.classList.remove('hide');
  lastY = y;
  $('#progress').style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - innerHeight))})`;
  carryTick();
}
lenis.on('scroll', navTick); addEventListener('resize', () => moveBlob(links[curSec]));

/* ---------- hero: flowers, scroll-out, glass lens ---------- */
const sprites = buildSprites();
createField({ back: $('#flBack'), front: $('#flFront'), sprites, count: innerWidth < 700 ? 40 : 74, layout: 'hero', interactEl: $('#top') });
const heroTitle = $('#heroTitle');
if (!reduced) {
  // as you leave, the title rushes towards you and dissolves; the flower layers split apart
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: .6 } });
  tl.to(heroTitle, { scale: 1.9, yPercent: 30, filter: 'blur(14px)', opacity: 0, ease: 'power1.in' }, 0)
    .to('#flFront', { yPercent: -35, scale: 1.25, ease: 'none' }, 0)
    .to('#flBack', { yPercent: 18, scale: .9, opacity: .5, ease: 'none' }, 0)
    .to('.hero-foot', { y: -60, opacity: 0, ease: 'none' }, 0);
}
function heroIn() {
  if (reduced) return;
  gsap.from('.hero-title span', { yPercent: 60, scaleY: 1.6, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .12 });
  gsap.from('.hero-foot > *', { y: 30, opacity: 0, duration: 1, ease: 'power3.out', stagger: .1, delay: .35 });
}
const lens = $('#lens');
if (matchMedia('(hover:hover)').matches && !reduced) {
  glassify(lens, { radius: 'circle', strength: 70, edge: 3.2, magnify: .6, blur: .4, saturate: 1.25 });
  let lx = 0, ly = 0, tx = 0, ty = 0, on = false;
  $('#top').addEventListener('pointermove', (e) => { const r = $('#top').getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!on) { lx = tx; ly = ty; } on = true; lens.classList.add('on'); });
  $('#top').addEventListener('pointerleave', () => { on = false; lens.classList.remove('on'); });
  gsap.ticker.add(() => { lx += (tx - lx) * .18; ly += (ty - ly) * .18; lens.style.translate = `${lx}px ${ly}px`; });
}

/* React Bits islands load once the intro is out of the way */
const islands = import('./islands.jsx');
islands.then((m) => {
  m.mountRotating($('#heroRot'), ['Mum', 'your best friend', 'Dad', 'your boss', 'your partner', 'your sister', 'yourself']);
  m.mountTypePh($('#beginPh'), ["I don't want to be a doctor.", "I miss how we used to be.", "I need you to listen, not fix it.", "I'm not okay, and I haven't been for a while.", "I'm proud of you. I never said it."]);
  m.mountVelocity($('#velocity'), ["I'm sorry  ✿  I miss you  ✿  I need help  ✿  That hurt  ✿  I love you", "I was wrong  ✿  I'm not okay  ✿  Thank you  ✿  I forgive you  ✿  Please stay"]);
  lazy($('#fall'), () => m.mountFalling($('#fallMount')));
  lazy($('#manifesto'), () => m.mountReveal($('#manifestoMount'), "Most hard conversations don't go wrong because of what we feel. They go wrong in how it comes out: too late, too loud, or not at all. Here are four moves that help."));
});

/* ---------- 00 yours: the sentence you carry ---------- */
const people = $('#beginPeople'), bInput = $('#beginInput'), bPh = $('#beginPh');
let pickedTo = story.get().to || '';
const chip = (label, val) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('role', 'radio'); b.textContent = label; b.dataset.v = val; return b; };
PEOPLE.forEach((p) => people.append(chip(p.label.replace(/^my /, ''), p.label)));
const other = chip('someone else…', ''); other.classList.add('other'); people.append(other);
function pick(v) {
  pickedTo = v;
  [...people.children].forEach((b) => { const on = b.dataset.v === v && v; b.classList.toggle('on', !!on); b.setAttribute('aria-checked', !!on); });
  if (v && ![...people.children].some((b) => b.dataset.v === v)) { other.textContent = v; other.dataset.v = v; other.classList.add('on'); }
  $('#beginQ').innerHTML = v ? `What haven't you said to <em>${esc(v.replace(/^my /, ''))}</em>?` : "Who haven't you said it to?";
}
people.addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return;
  if (b === other && !other.classList.contains('editing')) {
    other.classList.add('editing'); other.innerHTML = '<input aria-label="Their name" maxlength="24" placeholder="their name">';
    const i = other.querySelector('input'); i.focus();
    const done = () => { other.classList.remove('editing'); const v = i.value.trim(); other.textContent = v || 'someone else…'; other.dataset.v = v; if (v) pick(v); };
    i.addEventListener('keydown', (k) => { if (k.key === 'Enter') { k.preventDefault(); done(); bInput.focus(); } });
    i.addEventListener('blur', done, { once: true });
    return;
  }
  if (b.dataset.v) { pick(b.dataset.v); bInput.focus(); }
});
const grow = () => { bInput.style.height = 'auto'; bInput.style.height = bInput.scrollHeight + 'px'; };
const phSync = () => { bPh.classList.toggle('off', !!bInput.value || document.activeElement === bInput); grow(); };
bInput.addEventListener('input', phSync); bInput.addEventListener('focus', phSync); bInput.addEventListener('blur', phSync);
$('#beginGo').addEventListener('click', () => {
  const s = bInput.value.trim();
  if (!pickedTo) { people.classList.remove('nudge'); void people.offsetWidth; people.classList.add('nudge'); return; }
  if (s.length < 3) { $('#beginWrite').classList.remove('nudge'); void $('#beginWrite').offsetWidth; $('#beginWrite').classList.add('nudge'); bInput.focus(); return; }
  const changed = s !== story.get().s || pickedTo !== story.get().to;
  story.set({ to: pickedTo, s, ...(changed ? { cooled: '' } : {}) });
  sfx.win(); burstAt($('#beginGo'), { petals: true, n: 22, speed: 9 });
  $('#beginGo').textContent = 'It\'s coming with you ↓';
  setTimeout(() => lenis.scrollTo('#weight', { duration: 2 }), 700);
});
story.on((st) => {
  if (st.to) pick(st.to);
  if (st.s && !bInput.value) bInput.value = st.s;
  phSync();
  // the note that follows you
  const c = $('#carry');
  c.hidden = !(st.to && st.s);
  $('#carryTo').textContent = 'To ' + story.name();
  $('#carryText').textContent = story.line();
  // breathe + outro speak to the person
  if (st.to) {
    $('#brTitle').textContent = `Before you talk to ${story.name()}, breathe.`;
    $('#brNextTxt').textContent = `You're ready. Say it to ${story.name()}`;
    $('#outroQ').textContent = `So. What will you do with it?`;
  }
});
$('#carry').addEventListener('click', () => lenis.scrollTo('#begin', { duration: 1.6 }));
function carryTick() {
  const c = $('#carry'); if (c.hidden) return;
  const b = $('#begin').getBoundingClientRect(), o = $('#outro').getBoundingClientRect();
  const w = $('#wall').getBoundingClientRect();
  const inWall = w.top < innerHeight * .5 && w.bottom > innerHeight * .5;   // the wall has its own input down there
  c.classList.toggle('show', b.bottom < innerHeight * .4 && o.top > innerHeight * .6 && !inWall);
}
$('#restart').addEventListener('click', () => { story.clear(); bInput.value = ''; pick(''); $('#beginGo').textContent = 'Carry it with you'; lenis.scrollTo('#begin', { duration: 2 }); });

/* 01 collage */
createCollage({ grid: $('#collage'), say: $('#sayText'), cred: $('#collageCred') });

/* ---------- 02 wall (react-three-fiber, loaded when close) ---------- */
const wallSec = $('#wall'), wallForm = $('#wallForm'), wallInput = $('#wallInput');
glassify(wallForm, { radius: 'pill', strength: 40, edge: 5, tint: 'rgba(255,255,255,.4)' });
const wallApi = {};
const wallProgress = () => { const r = wallSec.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
let wallCounted = false;
lazy(wallSec, async () => {
  const { mountWall } = await import('./wall/mount.jsx');
  await Promise.all([document.fonts.load('600 40px Switzer'), document.fonts.load('700 20px Switzer'), document.fonts.load('500 30px Switzer')]);
  mountWall($('#wallMount'), {
    progress: wallProgress, api: wallApi,
    onReady: () => { $('#wallLoading').classList.add('done'); setTimeout(wallNote, 600); },
    onCount: (n) => { if (wallCounted) $('#wallCount').textContent = n; else { wallCounted = true; countUp($('#wallCount'), n, { ms: 1600 }); } },
    onLand: (fx, fy) => { sfx.paper(); const r = $('#wallMount').getBoundingClientRect(); burst(r.left + fx * r.width, r.top + fy * r.height, { n: 26, speed: 10 }); },
    onFlip: () => sfx.flip(),
  });
});
// your own note folds itself onto the wall the first time you arrive
function wallNote() {
  const st = story.get(), r = wallSec.getBoundingClientRect();
  if (!st.s || !wallApi.add || wallApi.busy || r.top > innerHeight * .2 || r.bottom < innerHeight) return;
  try { if (JSON.parse(localStorage.getItem('unsaid-wall') || '[]').some((n) => n.s === st.s)) return; } catch (e) { /* ignore */ }
  wallApi.busy = true; wallApi.add(st.s, 'To ' + story.name()); sfx.whoosh();
  setTimeout(() => { wallApi.busy = false; }, 2500);
}
ScrollTrigger.create({ trigger: wallSec, start: 'top 20%', end: 'bottom bottom', onEnter: wallNote, onEnterBack: wallNote, onUpdate: wallNote });
wallForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = wallInput.value.trim();
  if (v.length < 3 || !wallApi.add) { wallForm.classList.remove('nudge'); void wallForm.offsetWidth; wallForm.classList.add('nudge'); wallInput.focus(); return; }
  wallApi.add(v); sfx.whoosh(); wallInput.value = ''; wallInput.blur();
});

/* 03 moves */
createMoves({ section: $('#moves'), canvas: $('#warp'), stage: $('#moveStage'), dots: $('#moveDots'), count: $('#moveCount') });

/* 04 rewrite */
glassify($('#rwCool'), { radius: 'pill', strength: 30, edge: 5 });
createRewrite({ input: $('#rwInput'), mirror: $('#rwMirror'), bar: $('#rwTempBar'), lbl: $('#rwTempLbl'), flags: $('#rwFlags'), when: $('#bWhen'), feel: $('#bFeel'), need: $('#bNeed'), ask: $('#bAsk'), out: $('#rwOut'), copy: $('#rwCopy'), cool: $('#rwCool'), box: $('#rwBox'), card: $('#rwCard'), use: $('#rwUse') });

/* 05 practice */
createPractice({ scenBar: $('#prScen'), face: $('#face'), log: $('#prLog'), opts: $('#prOpts'), mTrust: $('#mTrust'), mDef: $('#mDef'), who: $('#prWho'), stage: $('#prStage'), onWin: showBadge });

/* ---------- 06 breathe (shader-gradient, loaded when close) ---------- */
const brSec = $('#breathe'), brApi = {};
glassify($('#brControls'), { radius: 28, strength: 44, edge: 5, tint: 'rgba(255,255,255,.08)' });
const brPhase = (p) => { brApi.setPhase?.(p); sfx.breath(p); };
import('./breathe/pacer.js').then(({ createPacer }) => createPacer({ root: brSec, phaseEl: $('#brPhase'), numEl: $('#brNum'), goBtn: $('#brGo'), countEl: $('#brCount'), nextEl: $('#brNext'), api: { setPhase: brPhase } }));
lazy(brSec, async () => {
  try { const { mountBreathe } = await import('./breathe/mount.jsx'); mountBreathe($('#breatheMount'), brApi); }
  catch (e) { $('#breatheMount').innerHTML = '<div class="br-fallback"></div>'; }
});

/* ---------- outro: what will you do with it? ---------- */
const outro = createField({ back: $('#flOutro'), sprites, count: innerWidth < 700 ? 8 : 16, layout: 'field', interactEl: $('#outro') });
const outroTitle = $('#outroTitle');
outroTitle.innerHTML = outroTitle.innerHTML.split('<br>').map((l) => `<span class="ln">${l}</span>`).join('<br>');
outroTitle.querySelectorAll('.ln').forEach((ln, k) => { letters(ln); ln.querySelectorAll('.kl').forEach((s) => s.style.setProperty('--i', +s.style.getPropertyValue('--i') + k * 14)); });
new IntersectionObserver(([e]) => { if (e.isIntersecting) outroTitle.classList.add('in'); }, { threshold: .4 }).observe(outroTitle);
gsap.fromTo('.choice', { y: 80, rotate: (i) => (i - 1) * 4, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 1.1, ease: 'back.out(1.6)', stagger: .12, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#choices', start: 'top 85%', once: true } });
lazy($('#outro'), async () => {
  const { mountFinale } = await import('./finale.jsx');
  mountFinale({ send: $('#mSend'), ticket: $('#mTicket'), shred: $('#mShred'), splash: $('#splash') }, (kind) => {
    const card = { send: '#chSend', promise: '#chPromise', letgo: '#chLet' }[kind];
    $(card).classList.add('done');
    const r = $('#flOutro').getBoundingClientRect(), cr = $(card).getBoundingClientRect();
    plant(cr.left + cr.width / 2 - r.left, cr.top - r.top - 20, kind === 'letgo' ? 6 : 18);
  });
});
let planted = +(localStorage.getItem('unsaid-planted') || 0);
$('#plantCount').textContent = planted;
const plant = (x, y, n, from) => {
  outro.plant(x, y, n); planted++; localStorage.setItem('unsaid-planted', planted);
  countUp($('#plantCount'), planted, { from: planted - 1, ms: 500 }); sfx.pop();
  if (from) burstAt(from, { petals: true, n: 16, speed: 8 });
};
$('#bloomBtn').addEventListener('click', (e) => { e.stopPropagation(); const r = $('#flOutro').getBoundingClientRect(); plant(r.width * (0.2 + Math.random() * 0.6), r.height * (0.25 + Math.random() * 0.35), 18, e.currentTarget); });
$('#outro').addEventListener('pointerdown', (e) => { if (e.target.closest('button,a,.choice,input')) return; const r = $('#flOutro').getBoundingClientRect(); plant(e.clientX - r.left, e.clientY - r.top, 8); });
magnetic($('#bloomBtn'), .2); magnetic($('#brGo'), .15); magnetic($('#beginGo'), .18);

/* liquid-metal badge for a well-handled practice conversation */
let badgeMounted = false;
async function showBadge(who, mine) {
  localStorage.setItem('unsaid-badge', who);
  $('#badgeSlot').hidden = false;
  $('#badgeTxt').textContent = mine ? `Your conversation with ${who} went well here. The real one can too.` : `Your conversation with ${who} went well. The real one can too.`;
  if (!badgeMounted) {
    badgeMounted = true;
    const [{ metalBadge }, m] = await Promise.all([import('./metal.js'), islands]);
    metalBadge($('#badge')); m.mountRing($('#badgeRing'), 'YOU PRACTISED IT ✿ THE REAL ONE CAN GO WELL ✿ ');
  }
}
if (localStorage.getItem('unsaid-badge')) showBadge(localStorage.getItem('unsaid-badge'));

observePops();
navTick();
// lazy sections change the page height; keep every ScrollTrigger measured against the real layout
let rfT = 0, lastH = 0;
new ResizeObserver(() => {
  const h = document.body.scrollHeight; if (Math.abs(h - lastH) < 2) return; lastH = h;
  clearTimeout(rfT); rfT = setTimeout(() => ScrollTrigger.refresh(), 250);
}).observe(document.body);

/* load heavy things just before they scroll into view */
function lazy(el, fn) {
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: '120% 0px' });
  o.observe(el);
}
