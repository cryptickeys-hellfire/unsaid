import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { buildSprites, createField } from './flowers.js';
import { createCollage } from './collage.js';
import { createMoves } from './moves.js';
import { createRewrite } from './rewrite.js';
import { createPractice } from './practice.js';
import { runIntro } from './intro.js';
import { glassify } from './glass.js';
import { letters, countUp, burst, burstAt, observePops, magnetic, reduced } from './fx.js';

const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* smooth scroll */
const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
window.lenis = lenis;
(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { duration: 1.6 }); }));

/* intro */
runIntro({ el: $('#intro'), word: $('#introWord'), count: $('#introCount'), ink: $('#ink'), onReveal: () => document.body.classList.add('revealed') });

/* split headings */
document.querySelectorAll('.split').forEach((el) => { el.innerHTML = el.textContent.split(' ').map((w, i) => `<span class="w"><span style="transition-delay:${i * 45}ms">${w}</span></span>`).join(' '); });
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.3 });
document.querySelectorAll('.split').forEach((el) => io.observe(el));
observePops();

/* ---------- nav: liquid glass pill, sliding blob, light/dark awareness ---------- */
const nav = $('.nav'), pill = $('#navPill'), blob = $('#navBlob');
glassify(pill, { radius: 'pill', strength: 46, edge: 6, blur: .8 });
glassify($('#navCta'), { radius: 'pill', strength: 36, edge: 5 });
const links = [...pill.querySelectorAll('a')];
const sections = links.map((a) => $(a.getAttribute('href')));
const DARK = ['moves', 'practice', 'breathe'];
let lastY = 0, curSec = null;
function moveBlob(a) {
  if (!a) { blob.style.opacity = 0; return; }
  const r = a.getBoundingClientRect(), pr = pill.getBoundingClientRect();
  blob.style.left = r.left - pr.left + 'px'; blob.style.width = r.width + 'px'; blob.style.opacity = 1;
}
function navTick() {
  const y = scrollY, mid = innerHeight * .45;
  // which section sits under the nav line?
  let on = null;
  sections.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) on = i; });
  if (on !== curSec) { curSec = on; links.forEach((a, i) => a.classList.toggle('on', i === on)); moveBlob(links[on]); }
  const under = document.elementsFromPoint(innerWidth / 2, 40).find((el) => el.closest && el.closest('section,footer'));
  const sec = under?.closest('section,footer');
  nav.classList.toggle('dark', !!sec && DARK.includes(sec.id));
  nav.classList.toggle('hide', y > lastY + 4 && y > innerHeight * .8 && !nav.matches(':hover'));
  if (y < lastY - 4) nav.classList.remove('hide');
  lastY = y;
  $('#progress').style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - innerHeight))})`;
}
lenis.on('scroll', navTick); addEventListener('resize', () => moveBlob(links[curSec])); navTick();

/* ---------- hero: flowers, parallax, glass lens ---------- */
const sprites = buildSprites();
createField({ back: $('#flBack'), front: $('#flFront'), sprites, count: innerWidth < 700 ? 40 : 74, layout: 'hero', interactEl: $('#top') });
const heroTitle = $('#heroTitle'), flFront = $('#flFront'), flBack = $('#flBack');
lenis.on('scroll', ({ scroll }) => {
  if (reduced || scroll > innerHeight * 1.2) return;
  // near layers move faster than far ones
  flBack.style.transform = `translateY(${scroll * .12}px)`;
  heroTitle.style.transform = `translateY(${scroll * .32}px) scale(${1 - scroll / innerHeight * .08})`;
  flFront.style.transform = `translateY(${scroll * -.18}px)`;
});
const lens = $('#lens');
if (matchMedia('(hover:hover)').matches && !reduced) {
  glassify(lens, { radius: 'circle', strength: 70, edge: 3.2, magnify: .6, blur: .4, saturate: 1.25 });
  let lx = 0, ly = 0, tx = 0, ty = 0, on = false;
  $('#top').addEventListener('pointermove', (e) => { const r = $('#top').getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!on) { lx = tx; ly = ty; } on = true; lens.classList.add('on'); });
  $('#top').addEventListener('pointerleave', () => { on = false; lens.classList.remove('on'); });
  (function follow() { lx += (tx - lx) * .18; ly += (ty - ly) * .18; lens.style.translate = `${lx}px ${ly}px`; requestAnimationFrame(follow); })();
}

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
    onReady: () => $('#wallLoading').classList.add('done'),
    onCount: (n) => { if (wallCounted) $('#wallCount').textContent = n; else { wallCounted = true; countUp($('#wallCount'), n, { ms: 1600 }); } },
    onLand: (fx, fy) => { const r = $('#wallMount').getBoundingClientRect(); burst(r.left + fx * r.width, r.top + fy * r.height, { n: 26, speed: 10 }); },
  });
});
wallForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = wallInput.value.trim();
  if (v.length < 3 || !wallApi.add) { wallForm.classList.remove('nudge'); void wallForm.offsetWidth; wallForm.classList.add('nudge'); wallInput.focus(); return; }
  wallApi.add(v); wallInput.value = ''; wallInput.blur();
});

/* 03 moves */
createMoves({ section: $('#moves'), canvas: $('#warp'), stage: $('#moveStage'), dots: $('#moveDots'), count: $('#moveCount') });

/* 04 rewrite */
glassify($('#rwCool'), { radius: 'pill', strength: 30, edge: 5 });
createRewrite({ input: $('#rwInput'), mirror: $('#rwMirror'), bar: $('#rwTempBar'), lbl: $('#rwTempLbl'), flags: $('#rwFlags'), when: $('#bWhen'), feel: $('#bFeel'), need: $('#bNeed'), ask: $('#bAsk'), out: $('#rwOut'), copy: $('#rwCopy'), cool: $('#rwCool'), box: $('#rwBox'), card: $('#rwCard') });

/* 05 practice */
createPractice({ scenBar: $('#prScen'), face: $('#face'), log: $('#prLog'), opts: $('#prOpts'), mTrust: $('#mTrust'), mDef: $('#mDef'), who: $('#prWho'), stage: $('#prStage'), onWin: showBadge });

/* ---------- 06 breathe (shader-gradient, loaded when close) ---------- */
const brSec = $('#breathe'), brApi = {};
glassify($('#brControls'), { radius: 28, strength: 44, edge: 5, tint: 'rgba(255,255,255,.08)' });
import('./breathe/pacer.js').then(({ createPacer }) => createPacer({ root: brSec, phaseEl: $('#brPhase'), numEl: $('#brNum'), goBtn: $('#brGo'), countEl: $('#brCount'), nextEl: $('#brNext'), api: brApi }));
lazy(brSec, async () => {
  try { const { mountBreathe } = await import('./breathe/mount.jsx'); mountBreathe($('#breatheMount'), brApi); }
  catch (e) { $('#breatheMount').innerHTML = '<div class="br-fallback"></div>'; }
});

/* ---------- outro ---------- */
const outro = createField({ back: $('#flOutro'), sprites, count: innerWidth < 700 ? 8 : 16, layout: 'field', interactEl: $('#outro') });
const outroTitle = $('#outroTitle');
outroTitle.innerHTML = outroTitle.innerHTML.split('<br>').map((l) => `<span class="ln">${l}</span>`).join('<br>');
outroTitle.querySelectorAll('.ln').forEach((ln, k) => { letters(ln); ln.querySelectorAll('.kl').forEach((s) => s.style.setProperty('--i', +s.style.getPropertyValue('--i') + k * 14)); });
new IntersectionObserver(([e]) => { if (e.isIntersecting) outroTitle.classList.add('in'); }, { threshold: .4 }).observe(outroTitle);
let planted = +(localStorage.getItem('unsaid-planted') || 0);
$('#plantCount').textContent = planted;
const plant = (x, y, n, from) => {
  outro.plant(x, y, n); planted++; localStorage.setItem('unsaid-planted', planted);
  countUp($('#plantCount'), planted, { from: planted - 1, ms: 500 });
  if (from) burstAt(from, { petals: true, n: 16, speed: 8 });
};
$('#bloomBtn').addEventListener('click', (e) => { e.stopPropagation(); const r = $('#flOutro').getBoundingClientRect(); plant(r.width * (0.2 + Math.random() * 0.6), r.height * (0.25 + Math.random() * 0.35), 18, e.currentTarget); });
$('#outro').addEventListener('pointerdown', (e) => { if (e.target.closest('button,a')) return; const r = $('#flOutro').getBoundingClientRect(); plant(e.clientX - r.left, e.clientY - r.top, 8); });
magnetic($('#bloomBtn'), .2); magnetic($('#brGo'), .15);

/* liquid-metal badge for a well-handled practice conversation */
let badgeMounted = false;
async function showBadge(who) {
  localStorage.setItem('unsaid-badge', who);
  $('#badgeSlot').hidden = false; $('#badgeTxt').textContent = `Your conversation with ${who} went well. The real one can too.`;
  if (!badgeMounted) { badgeMounted = true; const { metalBadge } = await import('./metal.js'); metalBadge($('#badge')); }
}
if (localStorage.getItem('unsaid-badge')) showBadge(localStorage.getItem('unsaid-badge'));

/* load heavy things just before they scroll into view */
function lazy(el, fn) {
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: '120% 0px' });
  o.observe(el);
}
