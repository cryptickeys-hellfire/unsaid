// The ending: what will you do with it? Say it now (SlideCommit), promise a day (TearTicket),
// or let it go (Shredder). Behind it, red ink follows the cursor (SplashCursor).
import { createRoot } from 'react-dom/client';
import { useEffect, useMemo, useRef, useState } from 'react';
import SlideCommit from './rb/SlideCommit.jsx';
import TearTicket from './rb/TearTicket.jsx';
import Shredder from './rb/Shredder.jsx';
import SplashCursor from './rb/SplashCursor.jsx';
import { story } from './story.js';
import { sfx } from './sound.js';

const useStory = () => { const [s, set] = useState(story.get()); useEffect(() => { const f = (e) => set({ ...e.detail }); addEventListener('story', f); return () => removeEventListener('story', f); }, []); return s; };
const DEFAULT = "I've been meaning to tell you something, and I'd rather say it than keep carrying it.";
const fit = () => Math.min(290, Math.round(innerWidth - 80));

// the next Sunday at least two days away, 6pm
function promiseDay() {
  const d = new Date(); d.setDate(d.getDate() + 2); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); d.setHours(18, 0, 0, 0); return d;
}
function ics(who, line, d) {
  const z = (n) => String(n).padStart(2, '0');
  const f = (x) => `${x.getFullYear()}${z(x.getMonth() + 1)}${z(x.getDate())}T${z(x.getHours())}${z(x.getMinutes())}00`;
  const end = new Date(d.getTime() + 30 * 60000), esc = (t) => t.replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Unsaid//EN', 'BEGIN:VEVENT', `UID:${Date.now()}@unsaid`, `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(d)}`, `DTEND:${f(end)}`, `SUMMARY:${esc('Talk to ' + who)}`, `DESCRIPTION:${esc('What you want to say: ' + line + '\n\nBreathe first. Ask if it\'s a good time. Say it plainly. Then listen.')}`,
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', `DESCRIPTION:${esc('Talk to ' + who)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'unsaid-promise.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function Send({ onDone }) {
  const s = useStory(), line = s.cooled || s.s || DEFAULT, who = story.name('them');
  const [msg, setMsg] = useState('');
  const quote = useRef(null);
  // older copy route for browsers that refuse the clipboard API (and in-app webviews)
  const legacyCopy = () => {
    const ta = document.createElement('textarea'); ta.value = line; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
    document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
  };
  const go = async () => {
    sfx.send();
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      try { await navigator.share({ text: line }); setMsg(`It's in your share sheet's hands now. Press send to ${who} when you're ready.`); onDone?.('send'); }
      catch (e) {
        if (e && e.name === 'AbortError') { setMsg("No rush. Slide again whenever you're ready."); throw e; }
        if (legacyCopy()) { setMsg(`Copied. Paste it wherever you talk to ${who}, and press send yourself.`); onDone?.('send'); }
        else { setMsg("Sharing didn't open here. Press and hold the words above to copy them."); throw e; }
      }
      return;
    }
    let ok = false;
    try { await navigator.clipboard.writeText(line); ok = true; } catch (e) { ok = legacyCopy(); }
    if (ok) { setMsg(`Copied. Paste it wherever you talk to ${who}, and press send yourself.`); onDone?.('send'); return; }
    // last resort: select the words for them
    const r = document.createRange(); r.selectNodeContents(quote.current); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    setMsg('Your browser blocked copying, so the words are selected for you. Press Ctrl+C (or ⌘C) to copy.');
    onDone?.('send');
  };
  return (
    <div className="ch-body">
      <blockquote className="ch-quote" ref={quote}>“{line}”</blockquote>
      <SlideCommit label={`Slide to say it to ${who}`} doneLabel="Over to you" errorLabel="Not yet" width={fit()} height={58} trackColor="#171412" handleColor="#f3efe8" successColor="#ff4a1c" onConfirm={go} />
      <p className="ch-msg" aria-live="polite">{msg || (navigator.share ? 'Opens your share sheet with these words in it.' : 'Copies your words, ready to paste.')}</p>
    </div>
  );
}

function Promise_({ onDone }) {
  const s = useStory(), who = story.name('them'), line = s.cooled || s.s || DEFAULT;
  const d = useMemo(promiseDay, []);
  const day = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
  const [torn, setTorn] = useState(false);
  return (
    <div className="ch-body">
      <TearTicket width={fit()} height={170} stubSize={86} background="#fbf6ec" color="#171412" borderColor="rgba(23,20,18,.15)" radius={14}
        stub={<div className="tk-stub"><b>ADMIT ONE</b><span>brave talk</span></div>}
        onTear={() => { setTorn(true); sfx.tear(); ics(who.replace(/^your /, 'your '), line, d); onDone?.('promise'); }}>
        <div className="tk-main"><span>A promise to myself</span><b>Talk to {who}</b><em>by {day}, 6pm</em></div>
      </TearTicket>
      <p className="ch-msg" aria-live="polite">{torn ? 'Saved unsaid-promise.ics. Open it to add the reminder to your calendar.' : 'Tear off the stub to save a reminder to your calendar.'}</p>
    </div>
  );
}

function LetGo({ onDone }) {
  const s = useStory(), line = s.s || DEFAULT;
  const [gone, setGone] = useState(false);
  const items = useMemo(() => [{ id: 'mine', text: line }], [line]);
  return (
    <div className="ch-body">
      {!gone ? (
        <Shredder key={line} items={items} width={fit()} height={330} fallHeight={120} color="#171412" slitColor="#171412" autoFeed={false}
          renderItem={(it) => <div className="sh-note"><small>{s.to ? 'To ' + story.name() : 'Unsent'}</small><p>{it.text}</p></div>}
          onShred={() => { sfx.shred(); setTimeout(() => setGone(true), 1600); onDone?.('letgo'); }} />
      ) : <div className="sh-gone">Some things are yours to keep unsaid.<br />That's allowed too.</div>}
      <p className="ch-msg">{gone ? '' : 'Drag the note into the slot. Not every sentence needs sending.'}</p>
    </div>
  );
}

export function mountFinale({ send, ticket, shred, splash }, onDone) {
  createRoot(send).render(<Send onDone={onDone} />);
  createRoot(ticket).render(<Promise_ onDone={onDone} />);
  createRoot(shred).render(<LetGo onDone={onDone} />);
  if (splash && matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) createRoot(splash).render(<Ink el={splash} />);
}

// the fluid sim only exists while the ending is on screen
function Ink({ el }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: .05 }); io.observe(el); return () => io.disconnect(); }, [el]);
  return on ? <SplashCursor contained theme="light" colors={['#ff4a1c', '#f6b8c2', '#f7d046']} rainbow={false} intensity={0.5} size={0.75} swirl={2} quality="medium" intro={false} zIndex={0} /> : null;
}
