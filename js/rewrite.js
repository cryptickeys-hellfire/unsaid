// Rewrite: live "temperature" of a sentence. Phrases that tend to escalate an argument are
// highlighted in place (mirror layer behind the textarea), explained, and scored.
// A builder on the right assembles a calmer version: when … I felt … because I need … would you …?
import { burstAt, typewriter } from './fx.js';
import { sfx } from './sound.js';
import { story } from './story.js';
const RULES = [
  { re: /\byou (always|never)\b/gi, tag: 'Absolute', heat: 22, c: '#ffb199', tip: 'Absolutes invite a counter-example, and then you argue about the example. Name one specific time instead.' },
  { re: /\b(always|never|every single time|constantly)\b/gi, tag: 'Absolute', heat: 10, c: '#ffb199', tip: 'Is it really every time? One concrete example is harder to dismiss.' },
  { re: /\byou make me( feel)?\b|\byou made me( feel)?\b/gi, tag: 'Blame', heat: 18, c: '#ff8a7a', tip: 'Hands them responsibility for your feelings. Try "I felt … when …".' },
  { re: /\bwhy (can't|cant|don't|dont|won't|wont|do) you\b/gi, tag: 'Accusing question', heat: 16, c: '#ffc56b', tip: 'Sounds like a question, works like an accusation. Make it a request: "Could you…?"' },
  { re: /\b(your fault|you ruined|because of you|thanks to you)\b/gi, tag: 'Blame', heat: 22, c: '#ff8a7a', tip: 'Fault-finding makes people defend, not listen. Describe what happened and how it affected you.' },
  { re: /\b(calm down|you're overreacting|youre overreacting|overreacting|too sensitive|relax)\b/gi, tag: 'Dismissive', heat: 24, c: '#d6b4ff', tip: 'Telling someone how to feel almost always makes them feel it more.' },
  { re: /\b(whatever|i don'?t care)\b|\bfine\.(?=\s|$)/gi, tag: 'Shutting down', heat: 14, c: '#a9d4ff', tip: 'Ends the conversation without ending the problem. If you need a break, say so: "Can we pick this up tonight?"' },
  { re: /\b(obviously|clearly|of course you)\b/gi, tag: 'Condescending', heat: 12, c: '#ffe08a', tip: 'Implies they\'re slow for not seeing it. Drop it; the sentence works without it.' },
  { re: /\byou('re| are) (so |such an? |being )?(lazy|selfish|useless|stupid|careless|rude|annoying|impossible|ridiculous|childish|immature|crazy|toxic|dramatic)\b/gi, tag: 'Label', heat: 28, c: '#ff7a6b', tip: 'Labels a person, not an action. Nobody agrees to be "lazy", but they can agree the dishes stayed in the sink.' },
  { re: /\byou should(n't| not)?\b/gi, tag: 'Should', heat: 8, c: '#c8e6a0', tip: '"Should" sounds like a verdict. "I\'d like…" or "Would you…" lands as a wish.' },
  { re: /\b(everyone|nobody|no one) (thinks|says|agrees|likes)\b/gi, tag: 'Generalising', heat: 10, c: '#b6e3d4', tip: 'Recruiting an invisible crowd makes it feel like an ambush. Speak for yourself.' },
  { re: /,? but\b/gi, tag: '"But"', heat: 4, c: '#e8e2d6', tip: '"But" erases whatever came before it. Try "and".' },
  { re: /!{2,}|\b[A-Z]{4,}\b/g, tag: 'Shouting', heat: 10, c: '#ffb199', tip: 'Capitals and !!! read as raised voices.' },
];
const FEEL = [['hurt', '#f6b8c2'], ['frustrated', '#ff8a3d'], ['left out', '#b9a5e8'], ['anxious', '#9cc6e8'], ['embarrassed', '#f7d046'], ['taken for granted', '#ffb199'], ['overwhelmed', '#b6e3d4'], ['sad', '#a9c7f0']];
const NEED = [['to be consulted', '#f7d046'], ['some reliability', '#9cc6e8'], ['to feel respected', '#f6b8c2'], ['a bit of help', '#b6e3d4'], ['honesty', '#b9a5e8'], ['time together', '#ffb199'], ['some space', '#c8e6a0']];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// "Cool it down": swap each heated pattern for a calmer phrasing (order matters: longest first)
const COOL = [
  [/\bwhy do you always\b/gi, "can we talk about why you often"],
  [/\byou('re| are) (so |such an? |being )?(lazy|selfish|useless|stupid|careless|rude|annoying|impossible|ridiculous|childish|immature|crazy|toxic|dramatic)\b/gi, 'I felt let down'],
  [/\byou (always |never |constantly )?make me feel\b/gi, 'I feel'], [/\byou (always |never )?made me feel\b/gi, 'I felt'], [/\byou (always )?make me\b|\byou made me\b/gi, 'I end up'],
  [/\bwhy (can't|cant|don't|dont) you\b/gi, 'could you'], [/\bwhy (won't|wont) you\b/gi, 'would you'], [/\bwhy do you\b/gi, 'I wonder why you'],
  // past tense: "you never asked" -> "I wish you had asked"
  [/\byou never (came|saw|did|went|gave|took|knew|wrote|ate|said|told|heard|felt|thought|meant|made|kept|let|put|got|forgot|spoke|stood|\w+ed)\b/gi,
    (m, v) => 'I wish you had ' + ({ came: 'come', saw: 'seen', did: 'done', went: 'gone', gave: 'given', took: 'taken', knew: 'known', wrote: 'written', ate: 'eaten', forgot: 'remembered', spoke: 'spoken' }[v.toLowerCase()] || v)],
  [/\byou never\b/gi, "sometimes it feels like you don't"], [/\byou always\b/gi, 'it often feels like you'],
  [/\bevery single time\b/gi, 'a few times'], [/\bconstantly\b/gi, 'often'], [/\balways\b/gi, 'often'], [/\bnever\b/gi, 'rarely'],
  [/\b(your fault)\b/gi, 'been hard for me'], [/\byou ruined\b/gi, 'I was upset about'], [/\bbecause of you\b/gi, 'after what happened'], [/\bthanks to you\b/gi, 'after what happened'],
  [/\bcalm down\b/gi, "let's slow down"], [/\byou're overreacting\b|\byoure overreacting\b|\boverreacting\b/gi, 'seeing this differently'], [/\btoo sensitive\b/gi, 'upset'], [/\brelax\b/gi, "let's take a breath"],
  [/\bwhatever\b/gi, 'I need a minute'], [/\bi don'?t care\b/gi, "I'm frustrated"], [/\bfine\.(?=\s|$)/gi, 'okay, but I need a minute.'],
  [/\b(obviously|clearly) /gi, ''], [/\bof course you\b/gi, 'you'],
  [/\byou should(n't| not)\b/gi, "I'd rather you didn't"], [/\byou should\b/gi, "I'd like it if you"],
  [/\b(everyone|nobody|no one) (thinks|says|agrees|likes)\b/gi, 'I think'], [/,? but\b/gi, ', and'], [/!{2,}/g, '.'],
];
function coolText(t) {
  let s = t.replace(/[‘’ʼ]/g, "'");
  for (const [re, rep] of COOL) s = s.replace(re, rep);
  s = s.replace(/\b[A-Z]{4,}\b/g, (w) => w.toLowerCase());
  // tidy capitals at sentence starts
  return s.replace(/(^|[.?!]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\s{2,}/g, ' ');
}

export function createRewrite(els) {
  const { input, mirror, bar, lbl, flags, when, feel, need, ask, out, copy, cool, box, card } = els;
  let lastLbl = '';
  function analyse() {
    // phone keyboards type curly apostrophes; match on a same-length copy with straight ones
    const text = input.value, norm = text.replace(/[‘’ʼ]/g, "'"), marks = [];
    for (const r of RULES) { r.re.lastIndex = 0; let m; while ((m = r.re.exec(norm))) { if (!marks.some((k) => m.index < k.e && m.index + m[0].length > k.s)) marks.push({ s: m.index, e: m.index + m[0].length, r, txt: text.slice(m.index, m.index + m[0].length) }); } }
    marks.sort((a, b) => a.s - b.s);
    let html = '', at = 0;
    for (const k of marks) { html += esc(text.slice(at, k.s)) + `<mark style="--mk:${k.r.c}">${esc(text.slice(k.s, k.e))}</mark>`; at = k.e; }
    mirror.innerHTML = html + esc(text.slice(at)) + '\n';
    const heat = Math.min(100, marks.reduce((s, k) => s + k.r.heat, 0));
    bar.style.left = heat + '%';
    const L = text.trim().length < 3 ? '--' : heat < 12 ? 'Cool' : heat < 35 ? 'Warm' : heat < 65 ? 'Heated' : 'Explosive';
    if (L !== lastLbl) {
      lbl.textContent = L;
      if (L === 'Explosive' && lastLbl) { box.classList.remove('flare'); void box.offsetWidth; box.classList.add('flare'); sfx.sting(); }
      else if (lastLbl && L === 'Cool') burstAt(lbl, { n: 14, speed: 6, colors: ['#9cc6e8', '#c8e6a0', '#fff'] });
      lastLbl = L;
    }
    if (cool) cool.disabled = !marks.length;
    const groups = new Map();
    for (const k of marks) { const g = groups.get(k.r.tag) || { r: k.r, words: new Set() }; g.words.add(k.txt.trim()); groups.set(k.r.tag, g); }
    flags.innerHTML = [...groups.values()].slice(0, 5)
      .map((g) => `<li style="--mk:${g.r.c}"><b>${g.r.tag}</b><span>${[...g.words].slice(0, 3).map((w) => `<q>${esc(w)}</q>`).join(', ')}</span><span>${g.r.tip}</span></li>`).join('') ||
      (text.trim().length > 3 ? '<li style="--mk:#c8e6a0"><b>Clear</b><span>Nothing here that usually starts a fight. Read it out loud once before you send it.</span></li>' : '');
  }
  input.addEventListener('input', analyse);
  // your sentence arrives here from the start of the page
  let seeded = '';
  story.on((st) => {
    if (!st.s || st.s === seeded) return; seeded = st.s;
    input.value = st.cooled || st.s; analyse();
    els.mine && (els.mine.hidden = false);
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
  [when, ask].forEach((i) => i.addEventListener('input', () => { animate = false; build(); }));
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
