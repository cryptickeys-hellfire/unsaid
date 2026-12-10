// React Bits components, each mounted into its own spot in the (otherwise vanilla) page.
import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import RotatingText from './rb/RotatingText.jsx';
import TextType from './rb/TextType.jsx';
import ScrollVelocity from './rb/ScrollVelocity.jsx';
import FallingText from './rb/FallingText.jsx';
import ScrollReveal from './rb/ScrollReveal.jsx';
import CircularText from './rb/CircularText.jsx';
import { story } from './story.js';

const roots = new WeakMap();
const render = (el, node) => { let r = roots.get(el); if (!r) { r = createRoot(el); roots.set(el, r); } r.render(node); };
const useStory = () => { const [s, set] = useState(story.get()); useEffect(() => { const f = (e) => set({ ...e.detail }); addEventListener('story', f); return () => removeEventListener('story', f); }, []); return s; };

/* hero: who haven't you told? */
export function mountRotating(el, texts) {
  render(el, <RotatingText texts={texts} mainClassName="rot" splitLevelClassName="rot-split" staggerFrom="last" staggerDuration={0.022}
    initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-120%', opacity: 0 }}
    transition={{ type: 'spring', damping: 30, stiffness: 400 }} rotationInterval={2200} />);
}

/* begin: example sentences type themselves into the empty box */
// only type while the box is on screen; otherwise show the first example, still
function TypeWhenVisible({ el, texts }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '100px 0px' }); o.observe(el); return () => o.disconnect(); }, [el]);
  return on
    ? <TextType text={texts} typingSpeed={42} deletingSpeed={22} pauseDuration={1800} cursorCharacter="▍" className="type-ph" variableSpeed={{ min: 30, max: 80 }} />
    : <span className="type-ph">{texts[0]}</span>;
}
export function mountTypePh(el, texts) {
  render(el, <TypeWhenVisible el={el} texts={texts} />);
}

/* a band of unsaid sentences that speeds up and skews with your scrolling */
export function mountVelocity(el, texts) {
  render(el, <ScrollVelocity texts={texts} velocity={38} className="vel-text" numCopies={4} separator="  ✿  " skewWithVelocity={8} fadeEdges />);
}

/* your sentence, word by word, falls and piles up: unsaid words get heavy */
function Falling() {
  const s = useStory();
  const text = s.s || "I never told you how much that hurt, and I've carried it every day since.";
  const hot = text.split(/\s+/).filter((w) => /^(never|always|hurt|sorry|love|miss|you|need|afraid|scared|tired|help)/i.test(w));
  return <FallingText key={text} text={text} highlightWords={hot} highlightClass="hot" trigger="scroll" gravity={0.7} bounciness={0.3} variant="tiles"
    fontSize="clamp(18px, 2.6vw, 38px)" theme="light" accentColor="#f0400f" cursorPush={0.8} restoreDelay={0} />;
}
export function mountFalling(el) { render(el, <Falling />); }

/* the manifesto, revealed word by word as you scroll */
export function mountReveal(el, text) {
  render(el, <ScrollReveal baseOpacity={0.08} enableBlur baseRotation={4} blurStrength={8} textClassName="manifesto-text" rotationEnd="center 45%" wordAnimationEnd="center 38%">{text}</ScrollReveal>);
}

/* a ring of text that spins around the badge */
export function mountRing(el, text) {
  render(el, <CircularText text={text} size={170} fontSize={11} fontWeight={700} letterSpacing={2} spinDuration={22} onHover="speedUp" color="currentColor" />);
}
