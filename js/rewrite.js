// Rewrite: live "temperature" of a sentence. Phrases that tend to escalate an argument are
// highlighted in place (mirror layer behind the textarea), explained, and scored.
// A builder on the right assembles a calmer version: when … I felt … because I need … would you …?
import { burstAt, typewriter } from './fx.js';
import { sfx } from './sound.js';
import { story } from './story.js';
import { analyseHeat, coolText } from './heat.js';
const FEEL = [['hurt', '#f6b8c2'], ['frustrated', '#ff8a3d'], ['left out', '#b9a5e8'], ['anxious', '#9cc6e8'], ['embarrassed', '#f7d046'], ['taken for granted', '#ffb199'], ['overwhelmed', '#b6e3d4'], ['sad', '#a9c7f0']];
const NEED = [['to know you care', '#f6b8c2'], ['to be consulted', '#f7d046'], ['some reliability', '#9cc6e8'], ['to feel respected', '#f6b8c2'], ['a bit of help', '#b6e3d4'], ['honesty', '#b9a5e8'], ['time together', '#ffb199'], ['some space', '#c8e6a0']];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// "You never asked if I was okay after Dad left, and it still hurts." -> "you didn't ask if I was okay after Dad left"
const BASE = { asked: 'ask', called: 'call', came: 'come', said: 'say', told: 'tell', listened: 'listen', helped: 'help', visited: 'visit', noticed: 'notice', cared: 'care', tried: 'try', thanked: 'thank', apologised: 'apologise', apologized: 'apologize', showed: 'show', checked: 'check', texted: 'text', wrote: 'write', gave: 'give', saw: 'see', heard: 'hear', knew: 'know', meant: 'mean', stood: 'stand', supported: 'support', believed: 'believe', remembered: 'remember', defended: 'defend' };
function whenFrom(sentence) {
  if (!sentence || analyseHeat(sentence).heat >= 65) return '';
  let c = sentence.replace(/[‘’]/g, "'").split(/(?:,\s*(?:and|but|so)\b|[.;!?]|\s+-\s+)/i)[0].trim();
  c = c.replace(/\byou\s+never\s+(\w+)/i, (m, v) => "you didn't " + (BASE[v.toLowerCase()] || v));
  c = c.replace(/\byou\s+always\s+/i, 'you ').replace(/\b[A-Z]{2,}\b/g, (w) => (w === 'I' ? w : w.toLowerCase()));
  // only a sentence about what they did makes a good "When…"; anything else, leave the field for the visitor
  if (!/^you\b/i.test(c) || c.split(/\s+/).length < 3 || c.length > 110) return '';
  return c[0].toLowerCase() + c.slice(1);
}
export function createRewrite(els) {
  const { input, mirror, bar, lbl, flags, when, feel, need, ask, out, copy, cool, box, card } = els;
  let lastLbl = '';
  function analyse() {
    const text = input.value;
    const { heat, label: L, marks, flagMarks, notes } = analyseHeat(text);
    let html = '', at = 0;
    for (const k of marks) { html += esc(text.slice(at, k.s)) + `<mark style="--mk:${k.r.c}">${esc(text.slice(k.s, k.e))}</mark>`; at = k.e; }
    mirror.innerHTML = html + esc(text.slice(at)) + '\n';
    bar.style.left = heat + '%';
    if (L !== lastLbl) {
      lbl.textContent = L;
      if (L === 'Explosive' && lastLbl) { box.classList.remove('flare'); void box.offsetWidth; box.classList.add('flare'); sfx.sting(); }
      else if (lastLbl && L === 'Cool') burstAt(lbl, { n: 14, speed: 6, colors: ['#9cc6e8', '#c8e6a0', '#fff'] });
      lastLbl = L;
    }
    if (cool) cool.disabled = heat < 12;
    const groups = new Map();
    for (const k of flagMarks) { const g = groups.get(k.r.tag) || { r: k.r, words: new Set() }; k.txt.trim() && g.words.add(k.txt.trim()); groups.set(k.r.tag, g); }
    const ctx = notes.filter(([t]) => !groups.has(t)).slice(0, 2)
      .map(([t, d]) => `<li class="ctx" style="--mk:#e8e2d6"><b>${t}</b><span>${esc(d)}</span></li>`).join('');
    flags.innerHTML = ([...groups.values()].sort((a, b) => (b.r.care ? 1 : 0) - (a.r.care ? 1 : 0)).slice(0, 5)
      .map((g) => `<li style="--mk:${g.r.c}"><b>${g.r.tag}</b><span>${[...g.words].slice(0, 3).map((w) => `<q>${esc(w)}</q>`).join(', ')}</span><span>${g.r.tip}</span></li>`).join('') + ctx) ||
      (text.trim().length > 3 ? '<li style="--mk:#c8e6a0"><b>No flags</b><span>Nothing I recognise as heated. I only know common phrases, so read it out loud once and trust your own ear too.</span></li>' : '');
  }
  input.addEventListener('input', analyse);
  // your sentence arrives here from the start of the page
  let seeded = '';
  story.on((st) => {
    if (!st.s || st.s === seeded) return; seeded = st.s;
    input.value = st.cooled || st.s; analyse();
    els.mine && (els.mine.hidden = false);
    // the builder starts from your sentence too, not from a stranger's example
    // (deferred: this can fire during setup, before the builder exists)
    setTimeout(() => {
      if (when.dataset.touched) return;
      when.value = whenFrom(st.s); when.placeholder = 'what happened, just the facts';
      ask.value = ''; ask.placeholder = 'e.g. ask me how I am sometimes';
      build();
    }, 0);
  });
  input.addEventListener('scroll', () => { mirror.scrollTop = input.scrollTop; });
  analyse();

  const pick = { feel: new Set([0]), need: new Set([0]) };
  function chips(el, list, key) {
    list.forEach(([t, c], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.setProperty('--c', c); b.classList.toggle('on', pick[key].has(i));
      b.onclick = () => { if (pick[key].has(i)) { if (pick[key].size > 1) pick[key].delete(i); } else { if (pick[key].size >= 2) pick[key].delete([...pick[key]][0]); pick[key].add(i); } [...el.children].forEach((x, k) => x.classList.toggle('on', pick[key].has(k))); build(); };
      el.append(b); });
  }
  chips(feel, FEEL, 'feel'); chips(need, NEED, 'need');
  const join = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '');
  function build() {
    // forgive people typing the frame words themselves: "when you…", "could you…"
    const tidy = (v) => { v = v.trim().replace(/[.?!]+$/, ''); return /^(When|You|Your|The|My|We|It|There|This|That|Our|Please|Could|Would|Can|Will|Maybe|Just|Let|Tell|Ask|Give|Take|Try|Talk|Text|Call|Help|Check)\b/.test(v) ? v[0].toLowerCase() + v.slice(1) : v; };
    const w = tidy(when.value).replace(/^when\s+/i, ''), a = tidy(ask.value).replace(/^(would|could|can|will) you\s+/i, '').replace(/^please\s+/i, '');
    const f = join([...pick.feel].sort().map((i) => FEEL[i][0])), n = join([...pick.need].sort().map((i) => NEED[i][0]));
    const txt = `When ${w || '…'}, I felt ${f}, because I need ${n}. Would you ${a || '…'}?`;
    if (animate) typewriter(out, txt, { cps: 140 }); else out.textContent = txt;
    out.dataset.full = txt;
    out.dataset.ready = w && a ? '1' : '';
  }
  let animate = false;
  [when, ask].forEach((i) => i.addEventListener('input', () => { when.dataset.touched = '1'; animate = false; build(); }));
  [feel, need].forEach((el) => el.addEventListener('click', () => { animate = true; }, true));
  build();

  /* one-tap cool down: marks turn green, then the sentence retypes itself, temperature falling */
  cool?.addEventListener('click', () => {
    const from = input.value, to = coolText(from);
    if (to === from) return;
    box.classList.add('cooling'); cool.disabled = true;
    setTimeout(() => {
      box.classList.remove('cooling');
      let i = 0; const step = Math.max(1, Math.round(to.length / 70));
      const id = setInterval(() => {
        i = Math.min(to.length, i + step);
        // the cool version overwrites the hot one from left to right
        input.value = to.slice(0, i) + from.slice(Math.round(i * from.length / to.length));
        analyse();
        if (i >= to.length) { clearInterval(id); input.value = to; analyse(); sfx.cool(); if (story.has()) story.set({ cooled: to }); }
      }, 16);
    }, 650);
  });

  /* save the built sentence as a shareable card */
  /* keep the built version as the line you'll actually say */
  els.use?.addEventListener('click', () => {
    if (!out.dataset.ready) { [when, ask].find((i) => !i.value.trim())?.focus(); return; }
    story.set({ cooled: out.dataset.full });
    els.use.textContent = 'Kept. It goes with you'; sfx.good(); burstAt(els.use, { n: 14, speed: 6 });
    setTimeout(() => { els.use.textContent = 'Keep this version'; }, 1800);
  });

  card?.addEventListener('click', async () => {
    if (!out.dataset.ready) { copy.click(); return; }
    await document.fonts.load('800 60px Panchang'); await document.fonts.load('600 40px Switzer');
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 1080, 1350); bg.addColorStop(0, '#fbf7ef'); bg.addColorStop(1, '#efe6d6'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
    const flower = (x, y, r, col, n = 6) => { g.save(); g.translate(x, y); g.fillStyle = col; for (let k = 0; k < n; k++) { g.rotate(Math.PI * 2 / n); g.beginPath(); g.ellipse(0, -r * .55, r * .3, r * .55, 0, 0, 7); g.fill(); } g.fillStyle = '#f7d046'; g.beginPath(); g.arc(0, 0, r * .22, 0, 7); g.fill(); g.restore(); };
    g.save(); g.shadowColor = 'rgba(60,30,10,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 14;
    flower(930, 160, 120, '#ff4a1c', 7); flower(150, 1200, 110, '#f6b8c2'); flower(1010, 1150, 70, '#b9a5e8', 5); flower(70, 240, 60, '#9cc6e8', 5); g.restore();
    g.fillStyle = '#171412'; g.font = '800 54px Panchang'; g.fillText('UNSAID', 90, 150);
    g.fillStyle = '#6e675e'; g.font = '500 28px Switzer'; g.fillText('Something I want to say, kindly', 92, 200);
    g.font = '600 58px Switzer'; g.fillStyle = '#171412';
    const words = out.dataset.full.split(' '); const lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > 860 && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line);
    const y0 = 675 - lines.length * 40;
    g.fillStyle = '#ff4a1c'; g.font = '800 180px Panchang'; g.fillText('“', 76, y0 - 10);
    g.fillStyle = '#171412'; g.font = '600 58px Switzer'; lines.forEach((l, k) => g.fillText(l, 92, y0 + 60 + k * 80));
    g.fillStyle = '#6e675e'; g.font = '500 26px Switzer'; g.fillText('unsaid-orcin.vercel.app', 92, 1270);
    const a = document.createElement('a'); a.download = 'unsaid-card.png'; a.href = c.toDataURL('image/png'); a.click();
    card.textContent = 'Saved'; burstAt(card, { n: 16, speed: 7 }); setTimeout(() => { card.textContent = 'Save as a card'; }, 1600);
  });
  copy.addEventListener('click', async () => {
    if (!out.dataset.ready) { const miss = !when.value.trim() ? when : ask; miss.focus(); miss.classList.add('nudge'); setTimeout(() => miss.classList.remove('nudge'), 700); copy.textContent = 'Fill in the blanks first'; setTimeout(() => { copy.textContent = 'Copy it'; }, 1600); return; }
    try { await navigator.clipboard.writeText(out.dataset.full || out.textContent); copy.textContent = 'Copied'; burstAt(copy, { n: 12, speed: 6 }); } catch (e) { copy.textContent = 'Select and copy it'; } setTimeout(() => { copy.textContent = 'Copy it'; }, 1600); });
}
