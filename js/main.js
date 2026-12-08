import { buildSprites, createField } from './flowers.js';
import { createCollage } from './collage.js';
import { createMoves } from './moves.js';
import { createRewrite } from './rewrite.js';
import { createPractice } from './practice.js';

const $ = (s) => document.querySelector(s);

/* smooth scroll */
const lenis = window.Lenis ? new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.9 }) : null;
window.lenis = lenis;
if (lenis) (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { if (!lenis) return; e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { duration: 1.6 }); }));

/* split headings */
document.querySelectorAll('.split').forEach((el) => { el.innerHTML = el.textContent.split(' ').map((w, i) => `<span class="w"><span style="transition-delay:${i * 45}ms">${w}</span></span>`).join(' '); });
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.3 });
document.querySelectorAll('.split').forEach((el) => io.observe(el));

/* hero: floral scramble */
const sprites = buildSprites();
createField({ back: $('#flBack'), front: $('#flFront'), sprites, count: innerWidth < 700 ? 40 : 74, layout: 'hero', interactEl: $('#top') });

/* 01 collage */
createCollage({ grid: $('#collage'), say: $('#sayText'), cred: $('#collageCred') });

/* 02 moves */
createMoves({ section: $('#moves'), canvas: $('#warp'), stage: $('#moveStage'), dots: $('#moveDots'), count: $('#moveCount') });

/* 03 rewrite */
createRewrite({ input: $('#rwInput'), mirror: $('#rwMirror'), bar: $('#rwTempBar'), lbl: $('#rwTempLbl'), flags: $('#rwFlags'), when: $('#bWhen'), feel: $('#bFeel'), need: $('#bNeed'), ask: $('#bAsk'), out: $('#rwOut'), copy: $('#rwCopy') });

/* 04 practice */
createPractice({ scenBar: $('#prScen'), face: $('#face'), log: $('#prLog'), opts: $('#prOpts'), mTrust: $('#mTrust'), mDef: $('#mDef'), who: $('#prWho') });

/* outro: plant flowers */
const outro = createField({ back: $('#flOutro'), sprites, count: innerWidth < 700 ? 8 : 16, layout: 'field', interactEl: $('#outro') });
$('#bloomBtn').addEventListener('click', (e) => { e.stopPropagation(); const r = $('#flOutro').getBoundingClientRect(); outro.plant(r.width * (0.2 + Math.random() * 0.6), r.height * (0.25 + Math.random() * 0.35), 18); });
$('#outro').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; const r = $('#flOutro').getBoundingClientRect(); outro.plant(e.clientX - r.left, e.clientY - r.top, 8); });
