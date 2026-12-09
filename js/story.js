// The thread: one person, one sentence, carried through every section.
// Stored only in this browser. Sections read it and listen for 'story' events.
const KEY = 'unsaid-story';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
let state = read();

export const story = {
  get: () => state,
  has: () => !!(state.to && state.s),
  set(patch) {
    state = { ...state, ...patch };
    localStorage.setItem(KEY, JSON.stringify(state));
    dispatchEvent(new CustomEvent('story', { detail: state }));
  },
  clear() { state = {}; localStorage.removeItem(KEY); dispatchEvent(new CustomEvent('story', { detail: state })); },
  on(fn) { addEventListener('story', (e) => fn(e.detail)); fn(state); },
  // "my mum" -> "your mum"; "Mum" stays "Mum"
  name: (fallback = 'them') => (state.to || fallback).replace(/^my\s+/i, 'your '),
  // best version of the sentence so far
  line: () => state.cooled || state.s || '',
};

// people you can pick, with the practise role they map to
export const PEOPLE = [
  { k: 'mum', label: 'Mum', role: 'parent' },
  { k: 'dad', label: 'Dad', role: 'parent' },
  { k: 'partner', label: 'my partner', role: 'partner' },
  { k: 'friend', label: 'my best friend', role: 'friend' },
  { k: 'boss', label: 'my boss', role: 'boss' },
  { k: 'sibling', label: 'my sister', role: 'friend' },
  { k: 'flatmate', label: 'my flatmate', role: 'flatmate' },
];
