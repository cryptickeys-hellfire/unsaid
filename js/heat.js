// Sentence temperature. Runs entirely in the browser; nothing is sent anywhere.
//
// Three layers:
//  1. Phrases that escalate (hostility, insults, threats, contempt, sarcasm, blame, absolutes…),
//     each with its own heat and an explanation.
//  2. Context around them: who the sentence is aimed at ("you" vs "I"), shouting (any all-caps
//     word, not just long ones), intensifiers ("never EVER", "literally"), punctuation, and
//     whether it's softened by "I feel / could we / sorry".
//  3. Compounding: several kinds of heat in one message multiply rather than just add, because
//     that's how they land.

const NAME = "(?:you|u|ya)";
const INSULTS = 'idiot|moron|loser|pathetic|worthless|useless|stupid|dumb|disgusting|liar|selfish|lazy|narcissist|psycho|joke|failure|clown|jerk|coward|hypocrite|manipulative|toxic|crazy|insane|childish|immature|ridiculous|annoying|impossible|careless|rude|dramatic|embarrassing|horrible|terrible|awful|the worst|a nightmare|heartless|cold|fake|ungrateful|spoiled|needy|clingy|controlling|waste of (?:space|time|air|oxygen)|embarrassment|disgrace|burden|mistake|disappointment|parasite|leech|pig|rat|snake|trash|garbage|piece of (?:shit|crap|work|garbage|trash)|freak|weirdo|creep|bitch|bastard|dick|asshole|arsehole|cow|slob|ugly|fat|dumbass|idiotic|brainless|clueless|incompetent|hopeless|spineless|evil|vile|repulsive|gross|cruel|pig-headed|selfish pig|mess|hot mess|bad (?:friend|mother|father|mum|mom|dad|parent|person|wife|husband|partner|son|daughter|boyfriend|girlfriend)|terrible (?:friend|mother|father|mum|mom|dad|parent|person|wife|husband|partner)';

/* ---------------- Normalising what people actually type ----------------
   Typos, text-speak, leetspeak, masked swears and spaced-out letters all become plain words
   before any rule runs. A position map keeps highlights on the words the person really typed. */
const SLANG = {
  u: 'you', ya: 'you', yu: 'you', yuo: 'you', yoy: 'you', r: 'are', im: "i'm", ive: "i've", id: "i'd", ill: "i'll",
  youre: "you're", yourre: "you're", dont: "don't", cant: "can't", wont: "won't", didnt: "didn't", doesnt: "doesn't",
  isnt: "isn't", wasnt: "wasn't", arent: "aren't", havent: "haven't", wouldnt: "wouldn't", shouldnt: "shouldn't", couldnt: "couldn't",
  h8: 'hate', h8te: 'hate', gonna: 'going to', wanna: 'want to', gotta: 'got to', kinda: 'kind of',
  fkn: 'fucking', fking: 'fucking', fckn: 'fucking', fcking: 'fucking', fuckin: 'fucking', effing: 'fucking', frickin: 'fucking', freakin: 'fucking', freaking: 'fucking',
  fk: 'fuck', fck: 'fuck', fuk: 'fuck', fuq: 'fuck', phuck: 'fuck', stoopid: 'stupid', stupd: 'stupid', stuped: 'stupid', stupit: 'stupid', idot: 'idiot', idoit: 'idiot', idiut: 'idiot',
  pls: 'please', plz: 'please', bc: 'because', cuz: 'because', coz: 'because', rly: 'really', srsly: 'seriously', ppl: 'people', luv: 'love', thx: 'thanks', ty: 'thank you',
  dieee: 'die', hateee: 'hate', kys: 'kys', kms: 'kms',
};
// words worth recognising through typos and masks
const VOCAB = ['stupid', 'idiot', 'moron', 'loser', 'useless', 'pathetic', 'worthless', 'disgusting', 'disgrace', 'hate', 'despise', 'loathe', 'selfish', 'ugly', 'dumbass', 'kill', 'die', 'dead', 'fucking', 'fuck', 'shit', 'bitch', 'bastard', 'asshole', 'disgust', 'embarrassment', 'garbage', 'trash', 'freak', 'creep', 'liar', 'coward', 'hypocrite', 'narcissist', 'psycho', 'shut', 'regret', 'stfu'];
// real words one letter away from a VOCAB word; never "correct" these
const SAFE = new Set(['lose', 'loses', 'lost', 'losing', 'break', 'wreak', 'creak', 'crash', 'brash', 'thrash', 'batch', 'botch', 'birch', 'butch', 'hitch', 'laser', 'skill', 'dread', 'shout', 'ducking', 'tucking', 'sucking', 'mucking', 'bucking', 'lucking', 'fucks', 'kills', 'liter', 'lover', 'lower', 'loses', 'loner', 'poser', 'closer', 'hater', 'hated', 'hates', 'skate', 'state', 'later', 'water', 'gate', 'date', 'late', 'mate', 'rate', 'hat', 'kiln', 'kilt', 'fill', 'pill', 'idiom', 'bitch', 'pitch', 'ditch', 'witch', 'dies', 'diet', 'deed', 'deaf', 'dear', 'deal', 'creek', 'crept', 'free', 'fresh', 'trust', 'trashy', 'shoot', 'short', 'shirt', 'shift', 'regal', 'treat', 'trap', 'liars', 'tiger', 'taste', 'haste', 'paste', 'waste', 'baste', 'shut', 'hut', 'despite', 'stupor', 'study']);
const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i' };

function damerau1(a, b) { // true when a and b are within one edit (incl. one swap); substitutions only on 6+ letters
  if (a.length === b.length && a.length < 6 && [...a].filter((c, i) => c !== b[i]).length === 1) return false;
  if (a === b) return true; const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
function fixToken(raw, prev, next) {
  let w = raw.toLowerCase();
  if (SLANG[w] !== undefined) return SLANG[w];
  if (w === 'ur') return /^(?:a|an|so|such|the|being|really|just|literally|not|always|never|truly|actually|totally|completely)$/.test(next) || VOCAB.includes(next) || new RegExp(`^(?:${INSULTS})$`).test(next) ? "you're" : 'your';
  // leetspeak, only inside words that also have letters ("id10t", "st00pid", "h@te")
  if (/[a-z]/.test(w) && /[013457@$!]/.test(w) && !/^\d+$/.test(w)) w = w.replace(/(?<=[a-z0-9@$])[!](?=[a-z])|[013457@$]/g, (c) => LEET[c] || c).replace(/!+$/, '');
  // masked letters: "st*pid", "f***ing", "a$$hole"
  if (/\*/.test(w) && /[a-z]/.test(w)) {
    const re = new RegExp('^' + w.replace(/[^a-z*]/g, '').replace(/\*+/g, (m) => `[a-z]{1,${m.length + 1}}`) + '$');
    const hit = VOCAB.find((v) => re.test(v)); if (hit) return hit;
  }
  // stretched letters: "haaaate" -> "haate", then typo-match below
  w = w.replace(/([a-z])\1{2,}/g, '$1$1');
  if (SLANG[w] !== undefined) return SLANG[w];
  // one-letter typos of a hostile word, never on real words we know collide
  if (/^[a-z]+$/.test(w) && w.length >= 4 && !SAFE.has(w) && !VOCAB.includes(w)) {
    const hit = VOCAB.find((v) => v.length >= 4 && (v.length >= 5 || w.length >= 5) && damerau1(w, v));
    if (hit) return hit;
  }
  if (w === 'haate') return 'hate';
  return w === raw.toLowerCase() ? raw : w;
}
// "ihateu" -> ["i", "hate", "u"], using a small dictionary; null if it can't be split cleanly
const SEG_WORDS = new Set(['i', 'u', 'you', 'r', 'are', 'a', 'an', 'so', 'ur', 'me', 'my', 'love', 'miss', 'will', 'to', 'go', ...VOCAB]);
function segmentLetters(w) {
  const best = [[]];
  for (let i = 1; i <= w.length; i++) for (let j = Math.max(0, i - 12); j < i; j++) {
    if (best[j] && SEG_WORDS.has(w.slice(j, i)) && (!best[i] || best[j].length + 1 < best[i].length)) best[i] = [...best[j], w.slice(j, i)];
  }
  return best[w.length] || null;
}
export function normalize(text) {
  const src = text.replace(/[‘’ʼ`´]/g, "'");
  const toks = []; const re = /[A-Za-z0-9@$*']+|\s+|[^A-Za-z0-9@$*'\s]+/g; let m;
  while ((m = re.exec(src))) toks.push({ t: m[0], s: m.index, e: m.index + m[0].length, word: /[A-Za-z0-9]/.test(m[0]) });
  // join spaced-out letters: "s t u p i d" -> "stupid" (4+ single letters in a row)
  const merged = [];
  for (let i = 0; i < toks.length; i++) {
    let j = i, letters = '';
    while (j < toks.length && toks[j].word && /^[A-Za-z]$/.test(toks[j].t) && (j === i || /^ $/.test(toks[j - 1].t))) { letters += toks[j].t; j += 2; if (!(toks[j - 1] && /^ $/.test(toks[j - 1].t))) break; }
    const count = letters.length;
    if (count >= 4) {
      const last = i + (count - 1) * 2, low = letters.toLowerCase();
      const seg = segmentLetters(low);
      merged.push({ t: seg && seg.length > 1 ? seg.join(' ') : letters, s: toks[i].s, e: toks[last].e, word: true });
      i = last;
    }
    else merged.push(toks[i]);
  }
  const words = merged.filter((t) => t.word).map((t) => t.t.toLowerCase());
  const fixed = words.map((w, i) => fixToken(merged.filter((t) => t.word)[i].t, words[i - 1] || '', (words[i + 1] || '').replace(/[^a-z']/g, '')));
  // "1 h4t3 y0u": a lone 1 before a feeling verb is an I
  fixed.forEach((w, i) => { if (w === '1' && /^(?:hate|despise|loathe|love|miss|want|will|swear|wish|hope)$/.test(String(fixed[i + 1]).toLowerCase())) fixed[i] = 'i'; });
  let wi = 0, out = '', ms = [], me = [];
  for (const t of merged) {
    const rep = t.word ? fixed[wi++] : t.t;
    out += rep; for (let k = 0; k < rep.length; k++) { ms.push(t.s); me.push(t.e); }
  }
  return { norm: out, ms, me };
}

const HARM_VERB = "(?:kill|murder|hurt|punch|hit|slap|stab|strangle|choke|beat\\s+(?:up\\s+)?|smack|shoot|end|destroy|break\\s+your\\s+\\w+|ruin\\s+your\\s+life)";
const TARGET = "(?:you|u|ya|him|her|them)";
/* ---------------- Patterns shared by the detector and "Cool it down" ---------------- */
// self-harm wording: met with care, never with a score
const CARE_RE = /\b(?:i\s+(?:really\s+|just\s+|honestly\s+)?hate\s+myself(?!\s+for\b)|i\s+(?:just\s+|really\s+)?want\s+to\s+(?:(?:disappear|vanish)(?!\s+(?:into|in\s+(?:a|the)|for\s+(?:a|the)|to\s+\w+|with|under|from\s+(?:work|social))\b)|not\s+exist|stop\s+existing|end\s+it(?:\s+all)?|sleep\s+forever)|i\s+can'?t\s+(?:do\s+this|go\s+on|keep\s+going|take\s+(?:it|this))\s+any\s*more(?!\s+(?:lol|haha|lmao))|i\s+(?:wish|want)\s+i\s+(?:was|were)\s+(?:dead|never\s+born|gone)|i'?m\s+(?:so\s+|just\s+|such\s+|nothing\s+but\s+)?(?:an?\s+)?(?:worthless|burden|better\s+off\s+dead|done\s+with\s+life)|(?:nobody|no\s+one)\s+would\s+(?:care|notice|miss\s+me)\s+if\s+i\s+(?:died|was\s+gone|were\s+gone|disappeared|left)|i'?ve\s+been\s+(?:cutting|self[-\s]?harming|hurting\s+myself)|(?:(?:what'?s|what\s+is)\s+the|(?:don'?t|can'?t)\s+see\s+(?:the|any)|see\s+no|there'?s\s+no)\s+point\s+(?:of|in)\s+(?:living|life|going\s+on|being\s+alive)|(?:thinking|thought)\s+(?:about|of)\s+(?:ending\s+(?:it|my\s+life|things)|killing\s+myself|suicide|not\s+being\s+(?:here|alive))|(?:want|wish|hope)\s+(?:to\s+)?(?:\w+\s+){0,3}never\s+wake\s+up(?!\s+early)|i\s+don'?t\s+want\s+to\s+wake\s+up|suicid\w*)\b/gi;
// "I absolutely / literally / honestly just hate you" — any few words in between, never a negation
const HATE_RE = /\bi\s+(?:(?!(?:don'?t|do|did|didn'?t|never|not|won'?t|wouldn'?t|could|couldn'?t|can'?t|hate)\b)[a-z']+\s+){0,3}(?:hate|despise|loathe|detest)\s+(?:you|u|ya|you\s+so\s+much|you\s+more\s+than\s+\w+)\b/gi;
const THREAT_RE = /\b(?:(?:i'?ll|i\s+will|i'?m\s+(?:going\s+to|gonna)|i\s+swear\s+i'?ll)\s+(?:make\s+your\s+life\s+(?:a\s+)?(?:living\s+)?(?:hell|misery)|ruin\s+your\s+(?:life|career|reputation|marriage)|burn\s+(?:your|ur)\s+\w+(?:\s+down)?|get\s+you\s+for\s+(?:this|that)|hurt\s+your\s+(?:family|kids|children|mum|mom|dad|mother|father|sister|brother|friends?|dog|cat|wife|husband)|kill\s+your\s+\w+|come\s+for\s+you|destroy\s+you)|i\s+know\s+where\s+you\s+live(?!\s*,|\s+now)|sleep\s+with\s+one\s+eye\s+open|you'?re\s+(?:going\s+to|gonna)\s+get\s+(?:hurt|it)|you'?ll\s+get\s+what'?s\s+coming)\b/gi;
const MANIPULATE_RE = /\b(?:if\s+you\s+(?:really\s+|actually\s+|truly\s+)?(?:loved|cared\s+about|respected)\s+me(?:\s+\w+){0,3},?\s+you(?:'d|\s+would)(?:n'?t)?|after\s+(?:all|everything)\s+i'?ve\s+done(?:\s+for\s+you)?,?\s+(?:this\s+is\s+how\s+you\s+\w+\s+me|you)|you'?re\s+the\s+reason\s+(?:i'?m|i\s+am|i)\b(?:\s+like\s+this)?|look\s+what\s+you\s+(?:made|make)\s+me\s+do|you\s+made\s+me\s+(?:hit|hurt|yell\s+at|scream\s+at|do\s+(?:it|this|that))(?:\s+you)?)\b/gi;
const GASLIGHT_RE = /\b(?:that\s+never\s+happened(?=\s*[,.!?;]|\s*$)|you'?re\s+imagining\s+(?:things|it)|you'?re\s+making\s+(?:that|this|it|things)\s+up|you'?re\s+(?:crazy|insane|delusional|paranoid)(?:,?\s+i\s+never\s+said\s+that)?|you'?re\s+(?:way\s+|far\s+)?too\s+sensitive(?:,?\s+it\s+was\s+(?:just\s+)?a\s+joke)?|nobody\s+(?:will|would)\s+(?:ever\s+)?believe\s+you|you'?re\s+remembering\s+it\s+wrong|that'?s\s+not\s+what\s+happened)\b/gi;
const COMPARE_RE = /\b(?:why\s+can'?t\s+you\s+be\s+(?:more\s+)?like\s+\w+(?:\s+\w+)?|you'?re\s+(?:just\s+)?like\s+your\s+(?:father|mother|dad|mum|mom)(?!,?\s+(?:so\s+|really\s+)?(?:kind|sweet|lovely|funny|smart|generous|clever|caring|brave|talented))|your\s+(?:brother|sister|ex|father|mother|dad|mum|mom|friends?)\s+would\s+never(?=\s+(?:do|treat|talk|speak|say|act|behave|forget|lie|cheat|let|make|yell|scream)\b|\s*[.!?]*\s*$)(?:\s+do\s+(?:this|that))?|why\s+can'?t\s+you\s+be\s+normal)\b/gi;
const SCORN_RE = /\b(?:what\s+kind\s+of\s+(?:a\s+)?(?:mother|father|mum|mom|dad|parent|wife|husband|partner|friend|person|man|woman|son|daughter|boyfriend|girlfriend)\s+(?:are\s+you|does\s+that|would\s+\w+|\w+s\s+(?:this|that|their|his|her))|go\s+cry\s+(?:to|about)\s+\w+|cry\s+to\s+your\s+(?:mommy|mummy|mum|mom|mama|daddy)|you\s+call\s+yourself\s+an?\s+\w+|shame\s+on\s+you|you\s+should\s+be\s+ashamed(?:\s+of\s+yourself)?|look\s+at\s+(?:you|yourself)(?=\s*[.!?]*\s*$|,?\s+(?:you'?re|what\s+a|so\s+\w+|such|pathetic|disgusting))|are\s+you\s+(?:deaf|blind|thick|dumb|stupid|slow|mental)|stop\s+acting\s+like\s+an?\s+(?:child|baby|kid|toddler|idiot)|get\s+a\s+life(?=\s*[.!?,]|\s*$)|you\s+suck|bite\s+me|eat\s+shit|f\s+(?:u|you)|screw\s+you(?:\s+and\s+your\s+\w+)?|your\s+feelings\s+(?:don'?t|do\s+not)\s+matter|i\s+don'?t\s+care\s+(?:about\s+your\s+feelings|how\s+you\s+feel)|nobody\s+cares(?=\s*[.!?]*\s*$)|can\s+you\s+not\s+be\s+an?\s+\w+(?:\s+for\s+once)?|you'?ll\s+die\s+alone|no\s+wonder\s+(?:everyone|everybody|people)\s+(?:leaves?|hates?|avoids?)\s+you|you\s+have\s+no\s+friends(?:\s+for\s+a\s+reason)?|everything\s+about\s+you\s+is\s+\w+)\b/gi;
const LEAVE_RE = /\b(?:i\s+want\s+a\s+divorce|i\s+(?:never|don'?t)\s+want\s+to\s+see\s+you\s+(?:ever\s+)?again|don'?t\s+(?:bother\s+)?(?:coming|come)\s+(?:back|home)|i'?ll\s+leave\s+and\s+take\s+the\s+kids|either\s+you\s+\w+(?:\s+\w+)?\s+or\s+i'?m\s+(?:leaving|gone|done))\b/gi;
const SNIDE_RE = /\b(?:nice\s+of\s+you\s+to\s+(?:finally\s+)?(?:show\s+up|join\s+us|bother|call)|per\s+my\s+last\s+(?:message|email)|as\s+i\s+(?:already\s+)?said(?:\s+before)?|cool\s+story(?:\s+bro)?|sure,?\s+jan|not\s+this\s+again|here\s+we\s+go\s+again)\b|^\s*k\s*\.?\s*$/gi;

export const RULES = [
  // ---- violence: always the top of the scale
  { tag: 'Violence', heat: 100, c: '#e8321e', re: new RegExp(`\\bmake\\s+(?:you|u)\\s+bleed\\b|\\b(?:i'?ll|i\\s+will|i'?m\\s+(?:going\\s+to|gonna))\\s+run\\s+(?:you|u)\\s+over\\b|\\bi\\s+hope\\s+you\\s+(?:die|get\\s+hurt|suffer|rot)\\b|\\b(?:go|just)\\s+die\\b|\\byou\\s+(?:should|deserve\\s+to)\\s+(?:die|suffer|be\\s+dead)\\b|\\bi\\s+wish\\s+you\\s+(?:were|was)\\s+dead\\b|\\bkys\\b|\\bgo\\s+(?:jump\\s+off\\s+a\\s+(?:bridge|cliff|building|roof)|play\\s+in\\s+traffic|kill\\s+yourself|hang\\s+yourself)\\b|\\bi\\s+want\\s+you\\s+dead\\b|\\bdrop\\s+dead\\b|\\bi\\s+wish\\s+you\\s+would\\s+(?:just\\s+)?die\\b|\\bi\\s+hope\\s+you\\s+(?:get\\s+(?:hit|killed)|burn)\\b|\\byou'?re\\s+(?:so\\s+)?dead\\b(?!\\s+to\\b)`, 'gi'),
    tip: 'This is a threat of harm, even if it comes from anger and you would never act on it. The other person will hear danger, not your hurt. Say how angry you are, and step away until you can.' },
  // ---- self-harm: not heat, care
  { tag: 'Please pause', heat: 0, c: '#9cc6e8', care: true, re: /\b(?:kill\s+myself|kms|end\s+(?:it\s+all|my\s+life)|i\s+(?:want|wanna)\s+to\s+die|i\s+don'?t\s+want\s+to\s+(?:live|be\s+here|exist)|hurt\s+myself|better\s+off\s+without\s+me|no\s+reason\s+to\s+live)\b/gi,
    tip: "This sounds like you might be in real pain. That matters more than any wording. Please talk to someone you trust today, or call a local crisis line. If you're in danger right now, call your local emergency number." },
  { tag: 'Please pause', heat: 0, c: '#9cc6e8', care: true, re: CARE_RE,
    tip: "This sounds like you might be in real pain. That matters more than any wording. Please talk to someone you trust today, or call a local crisis line. If you're in danger right now, call your local emergency number." },
  { tag: 'Threat', heat: 66, c: '#ff5a3c', re: THREAT_RE,
    tip: 'This is a threat. Whatever you mean by it, they will hear menace. Say how angry you are, and step away until you can.' },
  { tag: 'Hostility', heat: 48, c: '#ff5a3c', re: HATE_RE,
    tip: "\"I hate you\" ends the conversation before it starts. The feeling underneath is usually hurt or exhaustion. Say that: \"I'm really hurt and angry right now.\"" },
  { tag: 'Manipulation', heat: 40, c: '#ff7a6b', re: MANIPULATE_RE,
    tip: 'This makes them responsible for your feelings or actions, so they feel trapped rather than heard. Say what you need, plainly.' },
  { tag: 'Gaslighting', heat: 40, c: '#ff7a6b', re: GASLIGHT_RE,
    tip: 'Telling someone their memory or feelings are wrong makes them doubt themselves. You can remember it differently without saying they are making it up: "I remember it differently."' },
  { tag: 'Comparison', heat: 38, c: '#ff7a6b', re: COMPARE_RE,
    tip: 'Being compared to someone else stings for years. Talk about what they did, not who they are not.' },
  { tag: 'Contempt', heat: 38, c: '#d6b4ff', re: SCORN_RE,
    tip: 'Scorn says they are beneath you. Under it there is usually hurt or disappointment; name that instead.' },
  { tag: 'Rejection', heat: 40, c: '#ff5a3c', re: LEAVE_RE,
    tip: 'Ultimatums and exits said in anger are hard to take back. If you need distance, ask for it: "I need some space tonight."' },
  { tag: 'Sarcasm', heat: 16, c: '#d6b4ff', re: SNIDE_RE,
    tip: 'Snark hides the real message, so they answer the tone instead. Say it straight.' },
  // ---- cruelty: says the other person is unwanted, worthless, or deserves pain
  { tag: 'Cruelty', heat: 44, c: '#ff5a3c', re: /\b(?:(?:nobody|no\s+one|no-one)\s+(?:(?:would|will|ever|even|could)\s+){0,2}(?:miss(?:es)?|cares?\s+about|likes?|loves?|wants?|needs?)\s+you|(?:everyone|everybody)\s+(?:hates?|laughs?\s+at|is\s+laughing\s+at|is\s+sick\s+of)\s+you|you'?(?:ll|\s+will)\s+never\s+(?:amount\s+to|be\s+(?:anything|good\s+enough|enough|loved|happy)|make\s+it)|you\s+deserve\s+(?:to\s+be\s+(?:alone|unhappy|miserable|hurt|left)|nothing|everything\s+bad|what'?s\s+coming)|wish\s+you\s+(?:were|was|had)\s+never\s+(?:been\s+)?born|i\s+wish\s+i'?d?\s+(?:had\s+)?never\s+had\s+you|you\s+(?:ruined|destroyed|wrecked)\s+my\s+(?:life|childhood|everything|whole\s+life)|everything(?:'s|\s+is)\s+(?:all\s+)?your\s+fault|you\s+should\s+(?:never|not)\s+have\s+been\s+born|you'?re\s+(?:the\s+)?(?:worst\s+(?:thing|person|mistake)|biggest\s+mistake)|i\s+regret\s+(?:ever\s+)?(?:meeting|marrying|having|knowing|dating|loving)\s+you|you\s+(?:always\s+)?ruin(?:ed)?\s+everything|you\s+(?:mean|are\s+worth)\s+nothing)\b/gi,
    tip: 'This tells them they are unwanted or worthless. It will be remembered long after the argument is over. Say what they did and how it hurt, not what they are.' },
  { tag: 'Contempt', heat: 36, c: '#d6b4ff', re: /\b(?:you\s+(?:disgust|sicken|repulse|revolt|embarrass)\s+me|you\s+make\s+me\s+(?:sick|want\s+to\s+(?:throw\s+up|puke|vomit))|i'?m\s+(?:so\s+|really\s+)?(?:sick|tired|fed\s+up)\s+(?:of|with)\s+you\b|i\s+can'?t\s+stand\s+(?:the\s+sight\s+of\s+|being\s+around\s+)you|who\s+(?:even\s+)?asked\s+(?:you|for\s+your\s+opinion)|cry\s+about\s+it|boo\s*hoo|grow\s+up|get\s+over\s+yourself|(?:get|stay)\s+out\s+of\s+my\s+(?:face|sight|house|room|way)|don'?t\s+you\s+dare|done\s+with\s+your\s+(?:crap|shit|bullshit|nonsense|drama|excuses|lies))\b/gi,
    tip: 'Contempt (disgust, mockery, dismissal) is the strongest predictor that a conversation goes badly. Under it there is usually hurt; name that instead.' },
  { tag: 'Hostility', heat: 42, c: '#ff5a3c', re: /\b(?:fuck\s+(?:off|you|this)|screw\s+you|to\s+hell\s+with\s+you|go\s+fuck\s+yourself|f\s+off)\b/gi,
    tip: 'Swearing at someone shuts the door. If you need to stop, say that: "I need to stop talking for a bit."' },
  { tag: 'Threat', heat: 66, c: '#ff5a3c', re: /\b(?:(?:i'?ll|i\s+will|i'?m\s+going\s+to)\s+make\s+you\s+(?:pay|suffer|regret)|you'?ll\s+pay\s+for\s+(?:this|that)|watch\s+your\s+back)\b/gi,
    tip: 'This is a threat. Whatever you mean by it, they will hear menace. Say what you need to happen instead.' },
  { tag: 'Hostility', heat: 66, c: '#ff5a3c', re: /\bi\s+(?:really\s+|just\s+|so\s+|fucking\s+)?(?:hate|despise|loathe|detest)\s+(?:everything\s+about\s+you|every\s+(?:thing|part)\s+of\s+you|your\s+(?:guts|face|voice|existence))\b/gi,
    tip: 'Hating who they are leaves them nowhere to go. Name the thing they did that hurt.' },
  // ---- hostility & rejection: aimed straight at the person
  { tag: 'Hostility', heat: 48, c: '#ff5a3c', re: new RegExp(`\\bi\\s+(?:really\\s+|just\\s+|honestly\\s+|fucking\\s+|f\\*+ing\\s+|so\\s+much\\s+)?(?:hate|despise|loathe|detest|can'?t\\s+stand|cannot\\s+stand)\\s+${NAME}\\b`, 'gi'),
    tip: "\"I hate you\" ends the conversation before it starts. The feeling underneath is usually hurt or exhaustion. Say that: \"I'm really hurt and angry right now.\"" },
  { tag: 'Rejection', heat: 40, c: '#ff5a3c', re: /\b(?:i'?m\s+done\s+with\s+you|you'?re\s+dead\s+to\s+me|i\s+wish\s+i'?d?\s+(?:had\s+)?never\s+met\s+you|i\s+wish\s+you\s+(?:were|weren'?t|would)\s+\w+|get\s+out\s+of\s+my\s+life|never\s+(?:speak|talk)\s+to\s+me\s+again|go\s+to\s+hell|drop\s+dead|i\s+don'?t\s+(?:love|need|want)\s+you(?:\s+anymore)?)\b/gi,
    tip: 'Pushing them away protects you for a minute and costs a lot afterwards. If you need distance, ask for it: "I need some space tonight."' },
  { tag: 'Silencing', heat: 38, c: '#ff7a6b', re: /\b(?:shut\s+(?:your|ur)\s+(?:mouth|face|trap|gob)|shut\s+the\s+(?:fuck|hell)\s+up|stfu|piss\s+off|get\s+lost|bugger\s+off|sod\s+off)\b/gi,
    tip: 'Shutting someone up makes them louder. Ask for what you need instead: "Can I finish?" or "I need a few minutes."' },
  { tag: 'Silencing', heat: 30, c: '#ff7a6b', re: /\b(?:shut\s+up|be\s+quiet|shut\s+it|nobody\s+asked\s+you|no\s+one\s+asked\s+you|leave\s+me\s+alone|go\s+away)\b/gi,
    tip: 'Shutting someone up makes them louder. Ask for what you need instead: "Can I finish?" or "I need a few minutes."' },
  { tag: 'Hostility', heat: 18, c: '#ff7a6b', re: /\bi\s+(?:really\s+|just\s+)?(?:hate|despise|can'?t\s+stand)\s+(?:it|this|that|when|how|the\s+way|everything)\b/gi,
    tip: '"Hate" turns up the volume. Name exactly what you find hard: "It really upsets me when…"' },

  // ---- insults and labels
  { tag: 'Insult', heat: 38, c: '#ff7a6b', re: new RegExp(`\\b(?:you'?re|you\\s+are|ur|you\\s+(?:were|are\\s+being|'re\\s+being)|you\\s+(?:sound|look|act)\\s+(?:like\\s+)?)\\s+(?:an?\\s+|such\\s+an?\\s+|so\\s+|a\\s+total\\s+|fucking\\s+|bloody\\s+|a\\s+complete\\s+|the\\s+most\\s+|being\\s+|really\\s+|just\\s+|literally\\s+)*(?:${INSULTS})\\b`, 'gi'),
    tip: 'Labels a person, not an action. Nobody agrees to be "selfish", but they can agree they forgot to call.' },
  { tag: 'Insult', heat: 26, c: '#ff7a6b', re: new RegExp(`\\b(?:you|what\\s+an?|such\\s+an?)\\s+(?:${INSULTS})\\b`, 'gi'),
    tip: 'Name-calling makes the whole conversation about the insult.' },
  { tag: 'Insult', heat: 16, c: '#ff7a6b', re: /\b(?:idiot|moron|loser|jerk|clown|psycho|narcissist|hypocrite|liar|coward)s?\b/gi,
    tip: 'Even said in passing, an insult is the part they will remember.' },
  { tag: 'Swearing', heat: 14, c: '#ffb199', re: /\b(?:fuck\w*|f+[*#@]+k?\w*|shit\w*|bullshit|bitch\w*|bastard|asshole|arsehole|dick|crap|damn|wtf|ffs|bloody\s+hell|piss\w*)\b/gi,
    tip: 'Swearing at someone (rather than about a situation) reads as an attack. Strip it out and the point gets clearer.' },

  // ---- threats and ultimatums
  { tag: 'Threat', heat: 28, c: '#ff5a3c', re: /\b(?:or\s+else|you'?ll\s+regret\s+(?:it|this)|you\s+will\s+regret|watch\s+what\s+happens|this\s+is\s+your\s+last\s+chance|last\s+warning|i'?m\s+(?:leaving|out\s+of\s+here)|i'?ll\s+leave|we'?re\s+(?:done|over)|it'?s\s+over)\b/gi,
    tip: 'Ultimatums turn a problem you share into a fight one of you has to win. Say what matters and what you need.' },

  // ---- contempt and sarcasm
  { tag: 'Contempt', heat: 24, c: '#d6b4ff', re: /\b(?:what(?:'s|\s+is)\s+wrong\s+with\s+you|what(?:'s|\s+is)\s+your\s+problem|are\s+you\s+(?:kidding|serious|joking|insane|stupid)(?:\s+me)?|how\s+dare\s+you|grow\s+up|get\s+a\s+grip|get\s+over\s+it|real\s+mature|unbelievable|typical|seriously\?+|ugh+|pfft+|smh|eye\s*roll)\b/gi,
    tip: 'Contempt (the eye-roll in words) is one of the strongest predictors that a conversation goes badly. Say what you actually feel.' },
  { tag: 'Sarcasm', heat: 18, c: '#d6b4ff', re: /\b(?:oh,?\s+(?:great|wonderful|perfect|brilliant|lovely|fantastic)|thanks\s+(?:a\s+lot|for\s+nothing)|yeah,?\s+right|sure,?\s+whatever|good\s+for\s+you|nice\s+going|well\s+done,?\s+you|wow,?\s+(?:just\s+)?wow|congrat(?:ulation)?s,?\s+you|must\s+be\s+nice)\b/gi,
    tip: 'Sarcasm hides the real message, so they answer the tone instead. Say it straight.' },
  { tag: 'Guilt trip', heat: 14, c: '#ffe08a', re: /\b(?:after\s+(?:all|everything)\s+i'?ve\s+done(?:\s+for\s+you)?|i\s+guess\s+i'?m\s+(?:just\s+)?not\s+(?:important|enough)|don'?t\s+worry\s+about\s+me|i'?ll\s+just\s+do\s+it\s+myself|as\s+usual|like\s+always|nobody\s+cares\s+about\s+me)\b/gi,
    tip: 'Guilt gets compliance, not understanding. Ask for what you need directly.' },

  { tag: 'Mind-reading', heat: 16, c: '#ffc56b', re: /(?<!(?:feels|felt|seems|seemed|looks)\s+like\s+)\b(?:you\s+(?:don'?t|do\s+not)\s+(?:even\s+)?(?:care|love\s+me|listen|respect\s+me|try)|you\s+never\s+(?:cared|loved\s+me)|you\s+just\s+want\s+to|you\s+only\s+care\s+about|you\s+think\s+you'?re|and\s+you\s+know\s+it|you\s+know\s+(?:exactly\s+)?what\s+you\s+did)\b/gi,
    tip: "Telling them what they think or feel invites \"that's not true\". Say what it looks like from your side: \"It feels like…\"" },
  // ---- the original patterns
  { tag: 'Absolute', heat: 22, c: '#ffb199', re: /\byou\s+(?:always|never|constantly)(?:\s+ever)?\b/gi,
    tip: 'Absolutes invite a counter-example, and then you argue about the example. Name one specific time instead.' },
  { tag: 'Absolute', heat: 10, c: '#ffb199', re: /\b(?:always|never(?:\s+ever)?|every\s+single\s+time|constantly|all\s+the\s+time|not\s+once|ever)\b/gi,
    tip: 'Is it really every time? One concrete example is harder to dismiss.' },
  { tag: 'Blame', heat: 18, c: '#ff8a7a', re: /\byou\s+(?:always\s+|never\s+)?(?:make|made)\s+me(?:\s+feel)?\b/gi,
    tip: 'Hands them responsibility for your feelings. Try "I felt … when …".' },
  { tag: 'Blame', heat: 22, c: '#ff8a7a', re: /\b(?:(?:it'?s|this\s+is|that'?s)\s+(?:all\s+)?your\s+fault|your\s+fault|you\s+ruined|you\s+destroyed|because\s+of\s+you|thanks\s+to\s+you|you\s+did\s+this)\b/gi,
    tip: 'Fault-finding makes people defend, not listen. Describe what happened and how it affected you.' },
  { tag: 'Accusing question', heat: 16, c: '#ffc56b', re: /\bwhy\s+(?:can'?t|don'?t|won'?t|do|would|did|didn'?t|are|do\s+you\s+always)\s+you\b|\bhow\s+(?:could|can)\s+you\b|\bwho\s+does\s+that\b/gi,
    tip: 'Sounds like a question, works like an accusation. Make it a request: "Could you…?"' },
  { tag: 'Dismissive', heat: 24, c: '#d6b4ff', re: /\b(?:calm\s+down|you'?re\s+overreacting|overreacting|too\s+sensitive|relax|it'?s\s+not\s+a\s+big\s+deal|stop\s+being\s+so\s+\w+|you'?re\s+being\s+dramatic)\b/gi,
    tip: 'Telling someone how to feel almost always makes them feel it more.' },
  { tag: 'Shutting down', heat: 14, c: '#a9d4ff', re: /\b(?:whatever|i\s+don'?t\s+care|forget\s+it|never\s*mind|do\s+what\s+you\s+want)\b|\bfine\.(?=\s|$)/gi,
    tip: 'Ends the conversation without ending the problem. If you need a break, say so: "Can we pick this up tonight?"' },
  { tag: 'Condescending', heat: 12, c: '#ffe08a', re: /\b(?:obviously|clearly|of\s+course\s+you|even\s+a\s+child|it'?s\s+not\s+rocket\s+science|let\s+me\s+explain\s+this\s+slowly)\b/gi,
    tip: "Implies they're slow for not seeing it. Drop it; the sentence works without it." },
  { tag: 'Should', heat: 12, c: '#c8e6a0', re: /\byou\s+(?:should(?:n'?t|\s+not)?|need\s+to|have\s+to|better)\b/gi,
    tip: '"Should" sounds like a verdict. "I\'d like…" or "Would you…" lands as a wish.' },
  { tag: 'Generalising', heat: 10, c: '#b6e3d4', re: /\b(?:everyone|everybody|nobody|no\s+one)\s+(?:thinks|says|agrees|likes|knows)\b/gi,
    tip: 'Recruiting an invisible crowd makes it feel like an ambush. Speak for yourself.' },
  { tag: '"But"', heat: 4, c: '#e8e2d6', re: /,?\s+but\b/gi, tip: '"But" erases whatever came before it. Try "and".' },
];

// words that are fine in capitals
const CAPS_OK = new Set(['I', 'OK', 'TV', 'UK', 'US', 'USA', 'ID', 'AM', 'PM', 'NHS', 'GP', 'PS', 'UI', 'AI', 'PC', 'CV', 'DM', 'IT', 'HR', 'LOL']);
const SOFTENERS = /\b(?:i\s+feel|i\s+felt|i'?m\s+feeling|i\s+need|i'?d\s+(?:like|love)|could\s+we|can\s+we|would\s+you|could\s+you|please|sorry|i\s+understand|thank\s+you|i\s+appreciate|i\s+love\s+you|i\s+miss\s+you)\b/gi;
const SEVERE = new Set(['Violence', 'Cruelty', 'Manipulation', 'Gaslighting', 'Comparison', 'Hostility', 'Rejection', 'Insult', 'Swearing', 'Threat', 'Contempt', 'Silencing']);
const INTENS = /\b(?:ever|literally|completely|totally|absolutely|so|fucking|f\*+ing|at\s+all|whole|entire|really)\b/gi;

const HARM = /\b(hurt(?:ing)?|hit(?:ting)?|punch(?:ing)?|slap(?:ping)?|kick(?:ing)?|stab(?:bing)?|strangl(?:e|ing)|chok(?:e|ing)|beat(?:ing)?|smack(?:ing)?|shoot(?:ing)?|kill(?:ing)?|murder(?:ing)?|end(?:ing)?|smash(?:ing)?|break(?:ing)?|batter(?:ing)?|attack(?:ing)?|harm(?:ing)?|throttl(?:e|ing)|deck(?:ing)?|knock(?:ing)?|bash(?:ing)?|whack(?:ing)?|drown(?:ing)?|crush(?:ing)?|headbutt(?:ing)?|run\s+over)\s+(?:the\s+(?:hell|shit|crap|life|living\s+daylights)\s+out\s+of\s+)?(?:you|u|ya|yourself|your\s+(?:face|head|neck|teeth|skull|legs?|arms?|nose|jaw|throat|ass|stupid\s+face))\b/gi;
const INTENT = /\b(?:want|wanna|wants|wanted|will|'ll|going\s+to|gonna|could|would|'d|feel\s+like|feel\s+like\s+i\s+could|swear|should|might|about\s+to|like\s+to|love\s+to|tempted|let\s+me|ready\s+to|need\s+to|have\s+to|got\s+to|gotta|dream\s+(?:of|about)|thinking\s+(?:of|about)|i'?m|i\s+am)\b/i;
const NOT_A_THREAT = /\b(?:don'?t|do\s+not|never|won'?t|wouldn'?t|would\s+not|not|can'?t|cannot|didn'?t|doesn'?t|no\s+way|scared|afraid|worried|sorry|mean\s+to|hope\s+i|did\s+i|if\s+i|in\s+case|might\s+have|accidentally|by\s+accident|hate\s+to|hate\s+(?:it|myself)\s+if)\b/i;
const INSULT_ANY = /\b(?:idiot|moron|loser|pathetic|worthless|useless|stupid|dumb|disgusting|liar|selfish|psycho|failure|clown|jerk|coward|hypocrite|disgrace|embarrassment|parasite|leech|pig|cow|trash|garbage|freak|creep|bitch|bastard|dick|asshole|arsehole|ugly|dumbass|brainless|incompetent|waste\s+of\s+(?:space|oxygen|air|time)|(?:pathetic\s+)?excuse\s+for\s+an?\s+\w+|piece\s+of\s+(?:shit|crap|work|garbage|trash))\b/gi;
const INSULT_RULE = { tag: 'Insult', heat: 38, c: '#ff7a6b', tip: 'Name-calling makes it about who they are, not what happened. Say what they did and how it landed.' };

export function analyseHeat(text) {
  const { norm, ms, me } = normalize(text);
  const raw = text.replace(/[‘’ʼ]/g, "'");
  const marks = [], notes = [];
  const free = (s, e) => !marks.some((k) => s < k.e && e > k.s);
  for (const r of RULES) {
    r.re.lastIndex = 0; let m;
    while ((m = r.re.exec(norm))) {
      if (m[0].length === 0) { r.re.lastIndex++; continue; }
      // leading/trailing spaces in a match shouldn't widen the highlight
      const lead = m[0].length - m[0].trimStart().length, body = m[0].trim();
      if (!body) continue;
      const a = m.index + lead, b = a + body.length - 1;
      const s = ms[a], e = me[b];
      if (e > s && free(s, e)) marks.push({ s, e, r, txt: text.slice(s, e) });
    }
  }
  // violence anywhere in a clause: an "I" with intent, then a harm verb aimed at them
  // ("i want to physically hurt you", "I'm gonna come over and beat you up", "part of me wants to hit you")
  const violenceRule = RULES.find((r) => r.tag === 'Violence');
  const vClause = /[^.,;!?]+/g; let vc;
  while ((vc = vClause.exec(norm))) {
    const cl = vc[0]; HARM.lastIndex = 0; let hm;
    while ((hm = HARM.exec(cl))) {
      const verb = hm[1].toLowerCase(), before = cl.slice(0, hm.index), after = cl.slice(hm.index + hm[0].length, hm.index + hm[0].length + 40);
      if (!/\b(?:i|me|i'm|i'll|i'd)\b/i.test(before) || !INTENT.test(before)) continue;
      const seg = before.split(/\b(?:but|cause|because|cuz|coz|so|though|although)\b/i).pop();
      if (NOT_A_THREAT.test(seg)) continue;
      if (/^hit/.test(verb) && /^\s+up\b/i.test(after)) continue;                     // "hit you up later"
      if (/^\s+(?:at\b|in\s+(?!the\s+(?:face|head|mouth|throat|stomach|gut|teeth)|your\s+sleep)|to\s+(?:the|it|a|there|bed)\b|back\b(?!\s+(?:so|harder))|by\s+\w+ing|if\s+i\b|with\s+(?:this|that|what|my|the\s+truth|words))/i.test(after)) continue;
      const a = vc.index + hm.index, b = vc.index + hm.index + hm[0].length - 1, s0 = ms[a], e0 = me[b];
      const from = (() => { const m2 = before.match(/\b(?:i|me|i'm|i'll|i'd)\b[^]*$/i); return m2 ? ms[vc.index + m2.index] : s0; })();
      for (let i = marks.length - 1; i >= 0; i--) if (from < marks[i].e && e0 > marks[i].s) marks.splice(i, 1);
      marks.push({ s: from, e: e0, r: violenceRule, txt: text.slice(from, e0) });
    }
  }

  // an insult anywhere in a clause aimed at them ("you are honestly the most useless person",
  // "you ugly cow", "why are you SO stupid"), unless it's negated or about the speaker
  const clauseRe = /[^.,;!?]+/g; let cm;
  while ((cm = clauseRe.exec(norm))) {
    const cl = cm[0];
    if (!/\b(?:you|you're|your|yourself)\b/i.test(cl)) continue;
    if (/\b(?:i'?m|i\s+am|i\s+was|i\s+feel|i\s+felt)\s+(?:\w+\s+){0,2}(?:a|an|so|such)\b/i.test(cl)) continue;
    INSULT_ANY.lastIndex = 0; let im2;
    while ((im2 = INSULT_ANY.exec(cl))) {
      const before = cl.slice(Math.max(0, im2.index - 22), im2.index);
      if (/\b(?:not|never|n't|no|nothing\s+like|hardly)\b[^,]*$/i.test(before)) continue;
      const a = cm.index + im2.index, b = a + im2[0].length - 1, s0 = ms[a], e0 = me[b];
      if (free(s0, e0)) marks.push({ s: s0, e: e0, r: INSULT_RULE, txt: text.slice(s0, e0) });
      else { const k = marks.find((m) => s0 < m.e && e0 > m.s); if (k && k.r.tag === 'Insult' && k.r.heat < INSULT_RULE.heat) k.r = INSULT_RULE; }
    }
  }
  let heat = marks.reduce((a, k) => a + k.r.heat, 0);

  // ---- shouting: every all-caps word of 2+ letters counts ("TO ME", "YOU")
  const words = raw.match(/[A-Za-z']+/g) || [];
  const letterWords = words.filter((w) => w.replace(/'/g, '').length >= 2);
  const shoutRule = { tag: 'Shouting', heat: 0, c: '#ffb199', tip: 'Capitals read as a raised voice, whatever the words say. Lower-case it and let the words do the work.' };
  let shouted = 0;
  for (const m of raw.matchAll(/\b[A-Z][A-Z']+\b/g)) {
    if (CAPS_OK.has(m[0]) || m[0].replace(/'/g, '').length < 2) continue;
    shouted++;
    if (free(m.index, m.index + m[0].length)) marks.push({ s: m.index, e: m.index + m[0].length, r: shoutRule, txt: m[0] });
    else marks.find((k) => m.index < k.e && m.index + m[0].length > k.s).shout = true;
  }
  if (shouted) {
    heat += Math.min(30, shouted * 6);
    const ratio = shouted / Math.max(1, letterWords.length);
    if (ratio > .45 && letterWords.length >= 3) { heat += 15; notes.push(['Shouting', 'Most of this is in capitals, so it reads as yelling.']); }
    if (!marks.some((k) => k.r === shoutRule)) marks.push({ s: -1, e: -1, r: shoutRule, txt: '' }); // so the flag shows even when caps overlap another mark
  }

  // ---- punctuation and elongation
  const bangs = (raw.match(/!/g) || []).length;
  if (/!{2,}|\?!|!\?/.test(raw)) heat += 8; else heat += Math.min(6, bangs * 3);
  if (/\b\w*([a-z])\1{2,}\w*\b/i.test(raw)) heat += 3;

  // ---- intensifiers next to something already hot ("never EVER", "literally always")
  INTENS.lastIndex = 0; let im, boosts = 0;
  while ((im = INTENS.exec(norm))) { const p = ms[im.index], q = me[im.index + im[0].length - 1]; if (marks.some((k) => k.s >= 0 && (Math.abs(p - k.e) < 14 || Math.abs(k.s - q) < 14))) boosts++; }
  heat += Math.min(15, boosts * 5);

  // ---- who is it aimed at?
  const you = (norm.match(/\b(?:you|your|you'?re|yours|yourself|u|ur)\b/gi) || []).length;
  const iStatements = (norm.match(/\bi\s+(?:feel|felt|need|want|'?m\s+feeling|was\s+hurt|miss|wish|'?d\s+like|get\s+(?:scared|anxious|upset))\b/gi) || []).length;
  const tags = new Set(marks.filter((k) => k.r.heat || k.r === shoutRule).map((k) => k.r.tag));
  const severe = [...tags].some((t) => SEVERE.has(t));
  if (heat > 0 && you >= 2 && iStatements === 0) {
    heat *= severe ? 1.25 : 1.1;
    notes.push(['Aimed at them', `"You" ${you} times and no "I feel" anywhere. It reads as a verdict on them, not news about you.`]);
  }

  // ---- several kinds of heat at once compound
  if (tags.size >= 3) {
    heat *= 1 + (tags.size - 2) * .12;
    notes.push(['Pile-up', `${tags.size} kinds of heat in one go. Together they land much harder than each would alone.`]);
  }
  // severe hostility is never just "warm"
  if (tags.has('Hostility') && marks.some((k) => k.r.tag === 'Hostility' && k.r.heat >= 40)) heat = Math.max(heat, 66);
  if (tags.has('Rejection') || tags.has('Threat') || tags.has('Cruelty')) heat = Math.max(heat, 55);
  if (marks.some((k) => k.r.heat >= 66)) heat = Math.max(heat, 70);

  // ---- softeners help, but they can't rescue an insult
  SOFTENERS.lastIndex = 0;
  const soft = (norm.match(SOFTENERS) || []).length;
  if (soft && !severe) heat -= Math.min(18, soft * 6);
  else if (soft && severe) notes.push(['Mixed signals', 'Kind words next to an attack tend to get ignored. The attack is what they hear.']);

  if (tags.has('Violence')) heat = 100;
  heat = Math.max(0, Math.min(100, Math.round(heat)));
  const label = text.trim().length < 3 && heat === 0 ? '--' : heat < 12 ? 'Cool' : heat < 35 ? 'Warm' : heat < 65 ? 'Heated' : 'Explosive';
  const care = marks.some((k) => k.r.care);
  const shown = care && heat < 35 ? 'Pause' : label;
  return { care, heat, label: shown, marks: marks.filter((k) => k.s >= 0).sort((a, b) => a.s - b.s), flagMarks: marks, notes, you, iStatements };
}

/* ---------------- Cool it down ---------------- */
const CALMER = {
  hate: "§I'm really hurt and angry right now",
};
export const COOL = [
  // the shared patterns: each gets the honest version of itself
  [THREAT_RE, "§I'm so angry I need to step away before this gets worse"],
  [HATE_RE, CALMER.hate],
  [MANIPULATE_RE, '§I need to know this matters to you'],
  [GASLIGHT_RE, '§I remember it differently'],
  [COMPARE_RE, "§I'd like us to talk about what happened"],
  [SCORN_RE, "§I'm really disappointed right now"],
  [LEAVE_RE, "§I don't know where we go from here, and I need some time"],
  [SNIDE_RE, '§Can we talk about this properly?'],
  [/\bwhy\s+are\s+you\s+like\s+this\b\??/gi, '§I\'m struggling to understand what\'s going on'],
  [/\bi\s+wish\s+i'?d?\s+(?:had\s+)?never\s+had\s+you\b/gi, "§I'm hurting so much right now that I'm saying things I don't mean"],
  [/\byou\s+(?:ruined|destroyed|wrecked)\s+my\s+(?:life|childhood|everything|whole\s+life)\b/gi, "§I'm really hurt by what happened"],
  [/\beverything(?:'s|\s+is)\s+(?:all\s+)?your\s+fault\b/gi, "§I'm really upset about how things have gone"],
  // intensifiers on absolutes first
  [/\bnever\s+ever\b/gi, 'never'], [/\balways,?\s+always\b/gi, 'always'], [/\bnot\s+once\b/gi, 'rarely'],
  // violence first: say the anger, not the threat
  [/\bi\s+swear\s+(?=i\b)/gi, ''], [/,?\s*\band\s+(?:you\s+)?always\s+will\s+be\b/gi, ''],
  [/\b(?:i\s*(?:'?ll|\s+will|'?m\s+(?:going\s+to|gonna)|\s+want\s+to|\s+wanna|\s+could|\s+swear\s+i'?ll|\s+should|\s+feel\s+like\s+i\s+could)|let\s+me|i'?d\s+love\s+to)\s+(?:just\s+|literally\s+|really\s+|fucking\s+)?(?:kill|murder|hurt|punch|hit|slap|stab|strangle|choke|beat\s+(?:up\s+)?|smack|shoot|end|destroy|break\s+your\s+\w+|ruin\s+your\s+life)\s*(?:you|u|ya|him|her|them)\b/gi, "§I'm so angry I can't think straight, and I need to step away before I say something I regret"],
  [/\bi\s+hope\s+you\s+(?:die|get\s+hurt|suffer|rot)\b|\b(?:go|just)\s+die\b|\byou\s+(?:should|deserve\s+to)\s+(?:die|suffer|be\s+dead)\b|\bi\s+wish\s+you\s+(?:were|was)\s+dead\b|\bkys\b/gi, "§I'm hurting so much right now that I'm saying things I don't mean"],
  [/\byou'?re\s+(?:so\s+)?dead\b(?!\s+to\b)|\b(?:kill|murder|stab|strangle|shoot)\s+(?:you|u)\b/gi, "I'm furious with you"],
  [/\bi\s+want\s+you\s+dead\b|\bdrop\s+dead\b|\bi\s+wish\s+you\s+would\s+(?:just\s+)?die\b|\bi\s+hope\s+you\s+(?:get\s+(?:hit|killed)|burn|rot)\b|(?:i\s+)?wish\s+you\s+(?:were|was|had)\s+never\s+(?:been\s+)?born|you\s+should\s+(?:never|not)\s+have\s+been\s+born/gi, "§I'm hurting so much right now that I'm saying things I don't mean"],
  [/\b(?:(?:i'?ll|i\s+will|i'?m\s+going\s+to)\s+make\s+you\s+(?:pay|suffer|regret)\s+(?:this|that|it)?|you'?ll\s+pay\s+for\s+(?:this|that)|watch\s+your\s+back)\b/gi, "§I'm so angry I need to step away before this gets worse"],
  [/\bi\s+(?:really\s+|just\s+|so\s+|fucking\s+)?(?:hate|despise|loathe|detest)\s+(?:everything\s+about\s+you|every\s+(?:thing|part)\s+of\s+you|your\s+(?:guts|face|voice|existence))\b/gi, CALMER.hate],
  // cruelty: say the hurt, not the verdict
  [/\b(?:nobody|no\s+one|no-one)\s+(?:(?:would|will|ever|even|could)\s+){0,2}(?:miss(?:es)?|cares?\s+about|likes?|loves?|wants?|needs?)\s+you(?:\s+here|\s+anymore|\s+if\s+you\s+(?:left|went|died|disappeared|were\s+gone))?\b/gi, "§I'm really hurt right now"],
  [/\b(?:everyone|everybody)\s+(?:hates?|laughs?\s+at|is\s+laughing\s+at|is\s+sick\s+of)\s+you\b/gi, "§I'm really angry with you"],
  [/\byou'?(?:ll|\s+will)\s+never\s+(?:amount\s+to|be\s+(?:anything|good\s+enough|enough|loved|happy)|make\s+it)(?:\s+anything)?\b/gi, "§I'm worried about where this is heading"],
  [/\byou\s+deserve\s+(?:to\s+be\s+(?:alone|unhappy|miserable|hurt|left)|nothing|everything\s+bad|what'?s\s+coming)\b/gi, '§I feel really let down'],
  [/\byou'?re\s+(?:the\s+)?(?:worst\s+(?:thing|person|mistake)|biggest\s+mistake)(?:\s+that\s+ever\s+happened\s+to\s+me|\s+of\s+my\s+life)?\b/gi, '§This has been really hard for me'],
  [/\bi\s+regret\s+(?:ever\s+)?(?:meeting|marrying|having|knowing|dating|loving)\s+you\b/gi, "§I'm questioning a lot about us right now"],
  [/\byou\s+(?:always\s+)?(?:ruin|ruined|spoil|wreck)\s+everything(?:\s+you\s+touch)?\b/gi, '§I was really upset about what happened'],
  [/\byou\s+(?:mean|are\s+worth)\s+nothing(?:\s+to\s+me)?\b/gi, "§I'm too hurt to know what I feel"],
  // contempt
  [/\byou\s+(?:disgust|sicken|repulse|revolt|embarrass)\s+me\b|\byou\s+make\s+me\s+(?:sick|want\s+to\s+(?:throw\s+up|puke|vomit))\b/gi, "§I'm really upset with you"],
  [/\bi'?m\s+(?:so\s+|really\s+)?(?:sick|tired|fed\s+up)\s+(?:of|with)\s+you\b/gi, "I'm worn out"],
  [/\bi\s+can'?t\s+stand\s+(?:the\s+sight\s+of\s+|being\s+around\s+)you\b/gi, 'I need some space from you right now'],
  [/\bwho\s+(?:even\s+)?asked\s+(?:you|for\s+your\s+opinion)\b\??/gi, "I'd like to finish my point first."],
  [/\b(?:cry\s+about\s+it|boo\s*hoo)\b/gi, "I'm finding it hard to be kind about this right now"],
  [/\bget\s+over\s+yourself\b/gi, 'I need us to handle this better'],
  [/\b(?:get|stay)\s+out\s+of\s+my\s+(?:face|sight|house|room|way)\b/gi, 'I need some space right now'],
  [/\bdon'?t\s+you\s+dare\b/gi, 'please don\'t'],
  [/\bi'?m\s+done\s+with\s+your\s+(?:crap|shit|bullshit|nonsense|drama|excuses|lies)\b/gi, "I've had enough of this"],
  [/\b(?:fuck\s+(?:off|you|this)|screw\s+you|to\s+hell\s+with\s+you|go\s+fuck\s+yourself|f\s+off)\b/gi, 'I need to stop talking for a bit'],
  // hostility & rejection
  [new RegExp(`\\bi\\s+(?:really\\s+|just\\s+|honestly\\s+|fucking\\s+|f\\*+ing\\s+|so\\s+much\\s+)?(?:hate|despise|loathe|detest|can'?t\\s+stand|cannot\\s+stand)\\s+${NAME}(?:\\s+so\\s+much)?\\b`, 'gi'), CALMER.hate],
  [/\bi\s+(?:really\s+|just\s+)?(?:hate|can'?t\s+stand)\s+(?:it\s+)?(?:when|how)\b/gi, 'it really upsets me when'],
  [/\bi\s+(?:really\s+|just\s+)?(?:hate|can'?t\s+stand)\s+(?:this|that|it|everything)\b/gi, 'this is really hard for me'],
  [/\b(?:you'?re\s+dead\s+to\s+me|i\s+wish\s+i'?d?\s+(?:had\s+)?never\s+met\s+you|get\s+out\s+of\s+my\s+life|never\s+(?:speak|talk)\s+to\s+me\s+again|go\s+to\s+hell|drop\s+dead)\b/gi, "§I'm hurt enough that I need some distance"],
  [/\bi'?m\s+done\s+with\s+you\b/gi, 'I need a break from this'],
  [/\bi\s+don'?t\s+(?:love|need|want)\s+you(?:\s+anymore)?\b/gi, "I'm not sure how I feel right now"],
  [/\b(?:shut\s+up|stfu|be\s+quiet|shut\s+it)\b/gi, 'can I finish, please?'],
  [/\b(?:nobody|no\s+one)\s+asked\s+you\b/gi, "I'd like to finish my point first"],
  [/\b(?:leave\s+me\s+alone|go\s+away|get\s+lost|piss\s+off)\b/gi, 'I need some space right now'],
  // threats
  [/\b(?:or\s+else|this\s+is\s+your\s+last\s+chance|last\s+warning)\b/gi, 'because this really matters to me'],
  [/\byou'?ll\s+regret\s+(?:it|this)|you\s+will\s+regret\s+(?:it|this)|watch\s+what\s+happens\b/gi, "I'm worried about where this is going"],
  [/\bi'?m\s+(?:leaving|out\s+of\s+here)\b|\bi'?ll\s+leave\b/gi, 'I need a break to calm down'],
  [/\bwe'?re\s+(?:done|over)\b|\bit'?s\s+over\b/gi, "I don't know where we go from here"],
  // insults
  [new RegExp(`\\b(?:you'?re|you\\s+are|ur|you\\s+(?:were|are\\s+being)|you\\s+(?:sound|look|act)\\s+(?:like\\s+)?)\\s+(?:an?\\s+|such\\s+an?\\s+|so\\s+|a\\s+total\\s+|fucking\\s+|bloody\\s+|a\\s+complete\\s+|the\\s+most\\s+|being\\s+|really\\s+|just\\s+|literally\\s+)*(?:${INSULTS})\\b`, 'gi'), "§I'm really frustrated with what happened"],
  [new RegExp(`,?\\s*\\b(?:you|what\\s+an?|such\\s+an?)\\s+(?:${INSULTS})\\b`, 'gi'), ''],
  [/,?\s*\b(?:(?:ugly|stupid|dumb|fat|useless)\s+)?(?:idiot|moron|loser|jerk|clown|psycho|narcissist|hypocrite|coward|bitch|bastard|asshole|arsehole|dick|cow|pig|freak|creep|dumbass)s?\b/gi, ''],
  [/\b(?:fucking|f\*+ing|bloody|damn|freaking)\s+/gi, ''], [/,?\s*\b(?:fuck\w*|f+[*#@]+k?\w*|shit|bullshit|wtf|ffs|bloody\s+hell|crap|damn)\b[!.]?/gi, ''],
  // contempt & sarcasm
  [/\bwhat(?:'s|\s+is)\s+wrong\s+with\s+you\b/gi, "what's going on for you"], [/\bwhat(?:'s|\s+is)\s+your\s+problem\b/gi, "what's going on"],
  [/\bare\s+you\s+(?:kidding|serious|joking)(?:\s+me)?\b\??/gi, "I'm really surprised."], [/\bhow\s+dare\s+you\b/gi, 'that really hurt'],
  [/\b(?:grow\s+up|get\s+a\s+grip|get\s+over\s+it|real\s+mature)\b/gi, 'I need us to handle this better'],
  [/\bunbelievable\b|\btypical\b/gi, "I'm really frustrated"], [/\b(?:ugh+|pfft+|smh|lmf?ao)\b[.!,]?\s*/gi, ''], [/\bseriously\?+/gi, 'really?'],
  [/\bthanks\s+a\s+lot(?:\s+for\s+nothing)?\b|\bthanks\s+for\s+nothing\b/gi, "I'm disappointed"], [/\boh,?\s+(?:great|wonderful|perfect|brilliant|lovely|fantastic)\b/gi, 'oh no'],
  [/\byeah,?\s+right\b/gi, "I'm not sure about that"], [/\bsure,?\s+whatever\b/gi, 'I need a minute'], [/\bmust\s+be\s+nice\b/gi, "I'm a bit jealous, honestly"],
  // guilt
  [/\bafter\s+(?:all|everything)\s+i'?ve\s+done(?:\s+for\s+you)?\b/gi, "I've put a lot into this"], [/\bi'?ll\s+just\s+do\s+it\s+myself\b/gi, 'could you help me with this?'],
  [/\bi\s+guess\s+i'?m\s+(?:just\s+)?not\s+(?:important|enough)\b/gi, 'I need to feel like I matter to you'], [/\b(?:as\s+usual|like\s+always)\b/gi, 'again'],
  [/\s*,?\s*\band\s+you\s+know\s+it\b/gi, ''], [/\byou\s+know\s+(?:exactly\s+)?what\s+you\s+did\b/gi, 'I think you know what I mean'],
  [/\byou\s+(?:don'?t|do\s+not)\s+(?:even\s+)?(care|love\s+me|listen|respect\s+me|try)\b/gi, "it feels like you don't $1"], [/\byou\s+never\s+(cared|loved\s+me)\b/gi, "I've wondered if you ever $1"],
  [/\byou\s+only\s+care\s+about\b/gi, 'it feels like you mostly care about'], [/\byou\s+just\s+want\s+to\b/gi, 'it seems like you want to'],
  // the original set
  [/\bwhy\s+do\s+you\s+always\b/gi, 'can we talk about why you often'],
  [/\byou\s+(?:always\s+|never\s+|constantly\s+)?make\s+me\s+feel\b/gi, 'I feel'], [/\byou\s+(?:always\s+|never\s+)?made\s+me\s+feel\b/gi, 'I felt'], [/\byou\s+(?:always\s+)?make\s+me\b|\byou\s+made\s+me\b/gi, 'I end up'],
  [/\bwhy\s+(?:can'?t|don'?t)\s+you\b/gi, 'could you'], [/\bwhy\s+won'?t\s+you\b/gi, 'would you'], [/\bwhy\s+do\s+you\b/gi, 'I wonder why you'], [/\bhow\s+could\s+you\b/gi, 'I was really hurt when you'],
  [/\byou\s+never\s+(came|saw|did|went|gave|took|knew|wrote|ate|said|told|heard|felt|thought|meant|made|kept|let|put|got|forgot|spoke|stood|\w+ed)\b/gi,
    (m, v) => 'I wish you had ' + ({ came: 'come', saw: 'seen', did: 'done', went: 'gone', gave: 'given', took: 'taken', knew: 'known', wrote: 'written', ate: 'eaten', forgot: 'remembered', spoke: 'spoken' }[v.toLowerCase()] || v)],
  [/\byou\s+never\b/gi, "sometimes it feels like you don't"], [/\byou\s+always\b/gi, 'it often feels like you'],
  [/\bevery\s+single\s+time\b|\ball\s+the\s+time\b/gi, 'a lot lately'], [/\bconstantly\b/gi, 'often'], [/\balways\b/gi, 'often'], [/\bnever\b/gi, 'rarely'],
  [/\b(?:it'?s|this\s+is|that'?s)\s+(?:all\s+)?your\s+fault(?=\s+\w)/gi, "I'm upset that"], [/\b(?:(?:it'?s|this\s+is|that'?s)\s+(?:all\s+)?)?your\s+fault\b/gi, 'this has been hard for me'], [/\byou\s+(?:ruined|destroyed)\b/gi, 'I was upset about'], [/\b(?:because\s+of|thanks\s+to)\s+you\b/gi, 'after what happened'],
  [/\bcalm\s+down\b/gi, "let's slow down"], [/\byou'?re\s+overreacting\b|\boverreacting\b/gi, 'seeing this differently'], [/\btoo\s+sensitive\b/gi, 'upset'], [/\brelax\b/gi, "let's take a breath"], [/\bit'?s\s+not\s+a\s+big\s+deal\b/gi, 'I see it differently'],
  [/\bwhatever\b|\bforget\s+it\b|\bdo\s+what\s+you\s+want\b/gi, 'I need a minute'], [/\bi\s+don'?t\s+care\b/gi, "I'm frustrated"], [/\bfine\.(?=\s|$)/gi, 'okay, but I need a minute.'],
  [/\b(?:obviously|clearly)\s+/gi, ''], [/\bof\s+course\s+you\b/gi, 'you'],
  [/\byou\s+should(?:\s+have|'ve)\s+/gi, 'I wish you had '], [/\byou\s+should(?:n'?t|\s+not)\b/gi, "I'd rather you didn't"], [/\byou\s+(?:should|need\s+to|have\s+to|better)\b/gi, "I'd like it if you"],
  [/\b(?:everyone|everybody|nobody|no\s+one)\s+(?:thinks|says|agrees|likes|knows)\b/gi, 'I think'], [/,?\s+but\b/gi, ', and'],
];

export function coolText(t) {
  // work on what they meant: "u r stupd" -> "you are stupid", "st*pid" -> "stupid"
  let s = normalize(t).norm;
  // lower the volume first: any shouted word (keeps "I", "OK", "TV"…)
  s = s.replace(/\b[A-Z][A-Z']+\b/g, (w) => (CAPS_OK.has(w) ? w : w.toLowerCase()));
  for (const [re, rep] of COOL) {
    if (typeof rep === 'string' && rep[0] === '§') {
      // a whole statement: replace the sentence it sits in, so no broken leftovers ("…matters to you go.")
      const body = rep.slice(1), end = /[?]$/.test(body) ? '' : '.';
      const whole = new RegExp(`[^.?!]*?(?:${re.source})[^.?!]*[.?!]*`, re.flags.includes('g') ? re.flags : re.flags + 'g');
      s = s.replace(whole, (m) => (/^\s/.test(m) ? ' ' : '') + body + end + ' ');
    } else s = s.replace(re, rep);
  }
  s = s.replace(/[!]+/g, '.').replace(/\?{2,}/g, '?').replace(/\?\./g, '?').replace(/([a-z])(\1{2,})/gi, '$1$1');
  s = s.replace(/\bi\b/g, 'I').replace(/\bu\b/g, 'you').replace(/\bur\b/g, 'your');
  // tidy: spaces, doubled punctuation, empty sentences, capitals
  s = s.replace(/\s+([,.?])/g, '$1').replace(/([,.?])\1+/g, '$1').replace(/,\s*([.?])/g, '$1').replace(/(^|[.?]\s*)[,.]\s*/g, '$1')
       .replace(/\s{2,}/g, ' ').trim();
  if (s && !/[.?]$/.test(s)) s += '.';
  // a sentence that starts as a request should end as a question
  s = s.replace(/(^|[.?]\s+)((?:can|could|would|will)\s+(?:we|you|I)\b[^.?]*)\./gi, '$1$2?');
  s = s.replace(/(^|[.?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
  s = s.replace(/([^.?]{10,}?)(?:[.?,]?\s+\1)+(?=[.?,]|$)/gi, '$1');
  // safety net: any sentence still carrying an attack becomes the honest version of it
  const parts = s.match(/[^.?]+[.?]?/g) || [];
  let netted = false;
  const kept = parts.map((p) => {
    const r = analyseHeat(p);
    if (r.heat >= 35 && r.marks.some((k) => SEVERE.has(k.r.tag))) {
      const first = !netted; netted = true; if (!first) return '';
      return r.marks.some((k) => k.r.tag === 'Violence') ? " I'm so angry I can't think straight, and I need to step away before I say something I regret." : " I'm really hurt and angry right now, and I need a minute before I say more.";
    }
    return p;
  });
  const outp = netted ? kept.join('').replace(/\s{2,}/g, ' ').trim() : s;
  // if cooling stripped it to nothing, say the honest thing underneath
  return outp.replace(/[^a-z]/gi, '').length < 4 ? "I'm really hurt and angry right now, and I need a minute before I say more." : outp;
}
