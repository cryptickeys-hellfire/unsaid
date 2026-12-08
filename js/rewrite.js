// Rewrite: live "temperature" of a sentence. Phrases that tend to escalate an argument are
// highlighted in place (mirror layer behind the textarea), explained, and scored.
// A builder on the right assembles a calmer version: when … I felt … because I need … would you …?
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

export function createRewrite(els) {
  const { input, mirror, bar, lbl, flags, when, feel, need, ask, out, copy } = els;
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
    lbl.textContent = text.trim().length < 3 ? '--' : heat < 12 ? 'Cool' : heat < 35 ? 'Warm' : heat < 65 ? 'Heated' : 'Explosive';
    const groups = new Map();
    for (const k of marks) { const g = groups.get(k.r.tag) || { r: k.r, words: new Set() }; g.words.add(k.txt.trim()); groups.set(k.r.tag, g); }
    flags.innerHTML = [...groups.values()].slice(0, 5)
      .map((g) => `<li style="--mk:${g.r.c}"><b>${g.r.tag}</b><span>${[...g.words].slice(0, 3).map((w) => `<q>${esc(w)}</q>`).join(', ')}</span><span>${g.r.tip}</span></li>`).join('') ||
      (text.trim().length > 3 ? '<li style="--mk:#c8e6a0"><b>Clear</b><span>Nothing here that usually starts a fight. Read it out loud once before you send it.</span></li>' : '');
  }
  input.addEventListener('input', analyse);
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
    out.textContent = `When ${w || '…'}, I felt ${f}, because I need ${n}. Would you ${a || '…'}?`;
    out.dataset.ready = w && a ? '1' : '';
  }
  [when, ask].forEach((i) => i.addEventListener('input', build));
  build();
  copy.addEventListener('click', async () => {
    if (!out.dataset.ready) { const miss = !when.value.trim() ? when : ask; miss.focus(); miss.classList.add('nudge'); setTimeout(() => miss.classList.remove('nudge'), 700); copy.textContent = 'Fill in the blanks first'; setTimeout(() => { copy.textContent = 'Copy it'; }, 1600); return; }
    try { await navigator.clipboard.writeText(out.textContent); copy.textContent = 'Copied'; } catch (e) { copy.textContent = 'Select and copy it'; } setTimeout(() => { copy.textContent = 'Copy it'; }, 1600); });
}
