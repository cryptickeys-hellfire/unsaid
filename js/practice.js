// Practice: a short branching conversation. Each choice moves the other person's trust and
// defensiveness; their face (an SVG rig) reacts, and their eyes follow your cursor.
// Replies depend on how the conversation is going, so the same line can land differently.
const SCEN = [
  { k: 'Flatmate', who: 'Sam, your flatmate', title: 'Rent is late again', open: 'Sam is in the kitchen, scrolling. The rent was due four days ago. Again.',
    turns: [
      { them: { warm: 'Hey! What\'s up?', mid: 'Hey. What\'s up?', cold: 'What.' },
        opts: [
          { t: 'Hey, have you got a minute? I want to sort something out so we\'re both okay.', d: [15, -10], n: 'You opened with the shared goal. Their shoulders drop a little.' },
          { t: 'Nothing. Don\'t worry about it.', d: [-5, 0], n: 'Avoiding it keeps the peace for a day, and moves the problem to next month.' },
          { t: 'Seriously? You know what\'s up. The rent. Again.', d: [-15, 25], n: 'Sarcasm opens the door to a fight before you\'ve said anything real.' } ] },
      { them: { warm: 'Sure, go on.', mid: 'Okay…?', cold: 'Is this about the rent? I said I\'d pay it.' },
        opts: [
          { t: 'The rent was due on the 1st, and it\'s the 5th. It\'s the second month that\'s happened.', d: [10, -5], n: 'Facts with dates. Nothing to argue with, nothing insulting.' },
          { t: 'You\'re always late with everything. It\'s so selfish.', d: [-20, 30], n: '"Always" and "selfish": an absolute and a label. Now they\'re defending their character.' },
          { t: 'It\'s fine, it\'s just… the rent, I guess.', d: [0, 0], n: 'Softening is kind, but too vague. They may not realise it matters.' } ] },
      { them: { warm: 'Oh. Yeah. I\'m sorry. Things have been tight.', mid: 'Right. Yeah. I know.', cold: 'It\'s four days. You\'re acting like I stole from you.' },
        opts: [
          { t: 'I get anxious when it\'s late, because the landlord comes to me. What\'s been going on?', d: [20, -20], n: 'Your feeling, your reason, then a real question. This is the whole method in one line.' },
          { t: 'Well, figure it out. Not my problem.', d: [-15, 15], n: 'It is partly your problem, and now you\'ve closed the door on solving it together.' },
          { t: 'Can you just pay it by Friday?', d: [5, 0], n: 'A clear request is good. Without the why, it may happen again.' } ] },
    ],
    end: { good: 'Sam tells you their hours were cut. You agree they\'ll pay half now and half on the 15th, and they\'ll warn you next time. It took six minutes.',
           mid: 'The rent gets paid on Friday. Nobody\'s sure if it\'ll happen again next month.',
           bad: 'Sam pays, slams a cupboard, and the flat is quiet for a week. The real reason never comes up.' } },
  { k: 'Manager', who: 'Priya, your manager', title: 'You\'re overwhelmed at work', open: 'Your 1:1 with Priya. You have three deadlines this week and you\'ve been working until 11pm.',
    turns: [
      { them: { warm: 'So, how are things?', mid: 'So, how are things going?', cold: 'Quick one today, I\'ve got a lot on.' },
        opts: [
          { t: 'Honestly, I want to keep doing good work for you, and I\'m worried I can\'t right now. Can we talk about my load?', d: [15, -10], n: 'You tied the problem to something you both care about: the work.' },
          { t: 'Fine! Busy, but fine.', d: [-5, -5], n: 'The classic. Easy to say, and it guarantees nothing changes.' },
          { t: 'Honestly? This place is a mess and nobody plans anything.', d: [-15, 25], n: 'True or not, it\'s a verdict on everyone, including her.' } ] },
      { them: { warm: 'Of course. What\'s on your plate?', mid: 'Okay. What\'s going on?', cold: 'Everyone\'s busy. What specifically?' },
        opts: [
          { t: 'Three launches land this week. I\'ve worked past 11 four nights running.', d: [12, -5], n: 'Specific and measurable. She can picture it.' },
          { t: 'You keep giving me everything. Why do you always pick me?', d: [-15, 25], n: '"Why do you always": an accusing question. It sounds like you think she\'s doing it on purpose.' },
          { t: 'Just… a lot, you know?', d: [-2, 0], n: 'She can\'t fix "a lot". Give her the numbers.' } ] },
      { them: { warm: 'That\'s not sustainable. I didn\'t realise.', mid: 'Hm. That\'s a lot.', cold: 'Well, launches are launches.' },
        opts: [
          { t: 'I\'m exhausted, and I\'m scared I\'ll drop something. Could we move one of them, or get help on it?', d: [20, -20], n: 'Feeling plus a concrete request. You gave her two easy ways to say yes.' },
          { t: 'I guess I\'ll manage.', d: [-8, 0], n: 'You did the hard part, then took it back.' },
          { t: 'If nothing changes I\'m going to burn out and quit.', d: [-5, 15], n: 'It may be true, but as an opening it sounds like a threat, and people negotiate with threats.' } ] },
    ],
    end: { good: 'Priya moves one launch to next week and asks Dev to pair with you on another. She thanks you for saying something before it broke.',
           mid: 'Priya says she\'ll "keep an eye on it". Something might change.',
           bad: 'The meeting ends early. Your calendar doesn\'t change. Neither does the 11pm finish.' } },
  { k: 'Friend', who: 'Alex, a close friend', title: 'A joke that stung', open: 'At dinner last night, Alex joked about your job in front of everyone. People laughed. You didn\'t.',
    turns: [
      { them: { warm: 'Hey you! Last night was fun, right?', mid: 'Hey. Good night last night?', cold: 'Hey. You were quiet last night.' },
        opts: [
          { t: 'It was, mostly. You matter a lot to me, so I want to mention something small that bugged me.', d: [15, -10], n: 'Reassurance first, so they know the friendship isn\'t on trial.' },
          { t: 'Yeah, great.', d: [-6, 0], n: 'It\'ll come out sideways later, probably at a worse moment.' },
          { t: 'Fun for you, maybe. You made me look like a joke.', d: [-15, 25], n: '"You made me": blame plus a verdict on their intent.' } ] },
      { them: { warm: 'Oh no, what?', mid: 'Okay… what?', cold: 'What did I do now?' },
        opts: [
          { t: 'When you said my job was "basically colouring in", in front of everyone.', d: [12, -5], n: 'You quoted them exactly. Hard to misremember.' },
          { t: 'You\'re always putting me down in front of people.', d: [-18, 25], n: 'An absolute. Now they\'re hunting for the time they didn\'t.' },
          { t: 'Oh, nothing, the thing about my job. It\'s silly.', d: [-2, 0], n: 'You shrank it before they could hear it.' } ] },
      { them: { warm: 'Oh. I was just joking, I didn\'t think…', mid: 'It was a joke though?', cold: 'It was a JOKE. You\'re being sensitive.' },
        opts: [
          { t: 'I know you didn\'t mean it badly. It still stung, because I\'ve been insecure about work. Did you know that?', d: [20, -20], n: 'You gave them the good intention and still held your ground.' },
          { t: 'Whatever. Forget it.', d: [-12, 5], n: '"Whatever" ends the talk but not the hurt.' },
          { t: 'Then maybe stop making jokes.', d: [-8, 15], n: 'A rule, not a conversation. They\'ll comply or rebel; neither is closeness.' } ] },
    ],
    end: { good: 'Alex goes quiet, then says sorry properly. They had no idea. Later they text: "proud of you for telling me".',
           mid: 'Alex says sorry, a bit awkwardly. It\'s okay. Mostly.',
           bad: 'You both pretend it didn\'t happen. It happens again a month later.' } },
];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function faceRig(svg) {
  svg.innerHTML = `
    <defs><radialGradient id="cheek"><stop offset="0" stop-color="#ff8fa3" stop-opacity=".55"/><stop offset="1" stop-color="#ff8fa3" stop-opacity="0"/></radialGradient>
      <radialGradient id="fShade" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".35" stop-color="#fff" stop-opacity=".06"/><stop offset=".75" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#3a1020" stop-opacity=".38"/></radialGradient>
      <radialGradient id="fFloor"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <radialGradient id="fPup" cx=".5" cy=".5" fx=".32" fy=".28" r=".6"><stop offset="0" stop-color="#fff"/><stop offset=".16" stop-color="#fff"/><stop offset=".2" stop-color="#4a3c34"/><stop offset="1" stop-color="#0d0b0a"/></radialGradient>
      <linearGradient id="fEyeSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9cfc6"/><stop offset=".35" stop-color="#fff"/></linearGradient></defs>
    <ellipse cx="150" cy="284" rx="96" ry="12" fill="url(#fFloor)"/>
    <circle id="fHead" cx="150" cy="150" r="118" fill="#f6b8c2"/>
    <circle cx="150" cy="150" r="118" fill="url(#fShade)" pointer-events="none"/>
    <circle cx="92" cy="178" r="26" fill="url(#cheek)" id="fCheekL"/><circle cx="208" cy="178" r="26" fill="url(#cheek)" id="fCheekR"/>
    <g id="fEyes"><ellipse id="fEyeL" cx="108" cy="140" rx="17" ry="19" fill="url(#fEyeSh)"/><ellipse id="fEyeR" cx="192" cy="140" rx="17" ry="19" fill="url(#fEyeSh)"/>
      <circle id="fPupL" cx="108" cy="142" r="8.5" fill="url(#fPup)"/><circle id="fPupR" cx="192" cy="142" r="8.5" fill="url(#fPup)"/>
      <rect id="fLidL" x="86" y="112" width="44" height="0" fill="#f6b8c2"/><rect id="fLidR" x="170" y="112" width="44" height="0" fill="#f6b8c2"/></g>
    <path id="fBrowL" d="M86 108 L130 108" stroke="#171412" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path id="fBrowR" d="M170 108 L214 108" stroke="#171412" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path id="fMouth" d="M112 200 Q150 220 188 200" stroke="#171412" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path id="fSweat" d="M236 96 q8 14 0 20 q-8 -6 0 -20" fill="#9cc6e8" opacity="0"/>`;
  const $ = (id) => svg.querySelector('#' + id);
  const st = { trust: 0.5, def: 0.3, tt: 0.5, td: 0.3, lx: 0, ly: 0, tlx: 0, tly: 0, blink: 0, nextBlink: performance.now() + 2000 };
  addEventListener('pointermove', (e) => { const r = svg.getBoundingClientRect(); st.tlx = clamp((e.clientX - (r.left + r.width / 2)) / 300, -1, 1); st.tly = clamp((e.clientY - (r.top + r.height / 2)) / 300, -1, 1); });
  let vis = true; new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(svg);
  (function frame(now) {
    requestAnimationFrame(frame);
    if (!vis) return;
    st.trust += (st.tt - st.trust) * 0.06; st.def += (st.td - st.def) * 0.06; st.lx += (st.tlx - st.lx) * 0.12; st.ly += (st.tly - st.ly) * 0.12;
    if (now > st.nextBlink) { st.blink = 1; st.nextBlink = now + 2200 + Math.random() * 2600; }
    st.blink = Math.max(0, st.blink - 0.12);
    const T = st.trust, D = st.def;
    const smile = (T - 0.5) * 50 - D * 14;                       // mouth curve
    const browTilt = D * 16 - (T - 0.5) * 6;                     // angry brows tilt in
    const browY = 108 - (T - 0.5) * 6 + D * 4;
    const squint = clamp(D * 0.5 - (T - 0.6) * 0.3, 0, 0.6) + st.blink;
    $('fMouth').setAttribute('d', `M112 ${205 - D * 4} Q150 ${205 + smile} 188 ${205 - D * 4}`);
    $('fBrowL').setAttribute('d', `M86 ${browY - browTilt * 0.4} L130 ${browY + browTilt}`);
    $('fBrowR').setAttribute('d', `M170 ${browY + browTilt} L214 ${browY - browTilt * 0.4}`);
    const lid = clamp(squint, 0, 1) * 38;
    $('fLidL').setAttribute('height', lid); $('fLidR').setAttribute('height', lid);
    $('fLidL').setAttribute('y', 121 - 19); $('fLidR').setAttribute('y', 121 - 19);
    const px = st.lx * 7, py = st.ly * 6;
    $('fPupL').setAttribute('cx', 108 + px); $('fPupL').setAttribute('cy', 142 + py); $('fPupR').setAttribute('cx', 192 + px); $('fPupR').setAttribute('cy', 142 + py);
    const hue = `hsl(${350 - D * 18}, ${70 + D * 20}%, ${84 - D * 10}%)`;
    $('fHead').setAttribute('fill', hue); $('fLidL').setAttribute('fill', hue); $('fLidR').setAttribute('fill', hue);
    $('fCheekL').setAttribute('opacity', 0.3 + T * 0.7); $('fCheekR').setAttribute('opacity', 0.3 + T * 0.7);
    $('fSweat').setAttribute('opacity', clamp((D - 0.45) * 2.5, 0, 1));
    svg.style.transform = `rotate(${st.lx * 4 - (D - 0.3) * Math.sin(now / 90) * 3}deg)`;
  })(0);
  return { set(t, d) { st.tt = t; st.td = d; } };
}

export function createPractice({ scenBar, face, log, opts, mTrust, mDef, who }) {
  const rig = faceRig(face);
  let sc = null, turn = 0, trust = 50, def = 30, score = 0, sid = 0;
  // timers belong to one run of a conversation; switching scenario mid-reply cancels them
  const later = (fn, ms) => { const id = sid; setTimeout(() => { if (id === sid) fn(); }, ms); };
  SCEN.forEach((s, i) => { const b = document.createElement('button'); b.innerHTML = `<b>${s.k}</b> · ${s.title}`; b.onclick = () => start(i); scenBar.append(b); });
  function meters() { mTrust.style.width = trust + '%'; mDef.style.width = def + '%'; rig.set(trust / 100, def / 100); }
  const mood = () => (trust - def > 30 ? 'warm' : trust - def < -5 ? 'cold' : 'mid');
  function msg(cls, html) { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; log.append(d); return d; }
  function start(i) {
    sid++; sc = SCEN[i]; turn = 0; trust = 50; def = 30; score = 0; meters();
    [...scenBar.children].forEach((b, k) => b.classList.toggle('on', k === i));
    who.textContent = sc.who; log.innerHTML = ''; msg('note', sc.open);
    them();
  }
  function them() {
    const t = sc.turns[turn]; opts.innerHTML = '';
    const typing = msg('them typing', '…');
    later(() => { typing.classList.remove('typing'); typing.textContent = t.them[mood()]; showOpts(); }, 700);
  }
  function showOpts() {
    const t = sc.turns[turn];
    const order = t.opts.map((o, i) => i).sort(() => Math.random() - 0.5);
    order.forEach((i) => { const o = t.opts[i]; const b = document.createElement('button'); b.textContent = o.t; b.onclick = () => choose(o); opts.append(b); });
  }
  function choose(o) {
    opts.innerHTML = ''; msg('you', o.t);
    trust = clamp(trust + o.d[0], 0, 100); def = clamp(def + o.d[1], 0, 100); score += o.d[0] - o.d[1] * 0.5; meters();
    const good = o.d[0] >= 10, bad = o.d[1] >= 15;
    msg('note', `<b style="--c:${good ? '#7fd0a0' : bad ? '#ff4a1c' : '#f7d046'}">${good ? 'Landed well.' : bad ? 'That raised the temperature.' : 'Hmm.'}</b> ${o.n}`);
    turn++;
    if (turn < sc.turns.length) later(them, 600);
    else later(end, 700);
  }
  function end() {
    const band = trust - def > 30 ? 'good' : trust - def < -5 ? 'bad' : 'mid';
    const d = document.createElement('div'); d.className = 'pr-end';
    d.innerHTML = `<h4>${band === 'good' ? 'That went well.' : band === 'mid' ? 'It went okay.' : 'That one got away from you.'}</h4><p>${sc.end[band]}</p>`;
    log.append(d);
    const again = document.createElement('button'); again.className = 'again'; again.textContent = 'Try it again'; again.onclick = () => start(SCEN.indexOf(sc));
    const next = document.createElement('button'); next.textContent = 'Try a different conversation →'; next.onclick = () => start((SCEN.indexOf(sc) + 1) % SCEN.length);
    opts.append(again, next);
  }
  start(0);
}
