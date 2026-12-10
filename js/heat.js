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
const INSULTS = 'idiot|moron|loser|pathetic|worthless|useless|stupid|dumb|disgusting|liar|selfish|lazy|narcissist|psycho|joke|failure|clown|jerk|coward|hypocrite|manipulative|toxic|crazy|insane|childish|immature|ridiculous|annoying|impossible|careless|rude|dramatic|embarrassing|horrible|terrible|awful|the worst|a nightmare|heartless|cold|fake|ungrateful|spoiled|needy|clingy|controlling';

const HARM_VERB = "(?:kill|murder|hurt|punch|hit|slap|stab|strangle|choke|beat\\s+(?:up\\s+)?|smack|shoot|end|destroy|break\\s+your\\s+\\w+|ruin\\s+your\\s+life)";
const TARGET = "(?:you|u|ya|him|her|them)";
export const RULES = [
  // ---- violence: always the top of the scale
  { tag: 'Violence', heat: 100, c: '#e8321e', re: new RegExp(`\\b(?:i\\s*(?:'?ll|\\s+will|'?m\\s+(?:going\\s+to|gonna)|\\s+want\\s+to|\\s+wanna|\\s+could|\\s+swear\\s+i'?ll|\\s+should|\\s+feel\\s+like\\s+i\\s+could)|let\\s+me|i'?d\\s+love\\s+to)\\s+(?:just\\s+|literally\\s+|really\\s+|fucking\\s+)?${HARM_VERB}\\s*${TARGET}\\b|\\b(?:kill|murder|stab|strangle|shoot)\\s+(?:you|u)\\b|\\bi\\s+hope\\s+you\\s+(?:die|get\\s+hurt|suffer|rot)\\b|\\b(?:go|just)\\s+die\\b|\\byou\\s+(?:should|deserve\\s+to)\\s+(?:die|suffer|be\\s+dead)\\b|\\bi\\s+wish\\s+you\\s+(?:were|was)\\s+dead\\b|\\bkys\\b|\\byou'?re\\s+(?:so\\s+)?dead\\b(?!\\s+to\\b)`, 'gi'),
    tip: 'This is a threat of harm, even if it comes from anger and you would never act on it. The other person will hear danger, not your hurt. Say how angry you are, and step away until you can.' },
  // ---- self-harm: not heat, care
  { tag: 'Please pause', heat: 0, c: '#9cc6e8', care: true, re: /\b(?:kill\s+myself|kms|end\s+(?:it\s+all|my\s+life)|i\s+(?:want|wanna)\s+to\s+die|i\s+don'?t\s+want\s+to\s+(?:live|be\s+here|exist)|hurt\s+myself|better\s+off\s+without\s+me|no\s+reason\s+to\s+live)\b/gi,
    tip: "This sounds like you might be in real pain. That matters more than any wording. Please talk to someone you trust today, or call a local crisis line. If you're in danger right now, call your local emergency number." },
  // ---- hostility & rejection: aimed straight at the person
  { tag: 'Hostility', heat: 48, c: '#ff5a3c', re: new RegExp(`\\bi\\s+(?:really\\s+|just\\s+|honestly\\s+|fucking\\s+|f\\*+ing\\s+|so\\s+much\\s+)?(?:hate|despise|loathe|detest|can'?t\\s+stand|cannot\\s+stand)\\s+${NAME}\\b`, 'gi'),
    tip: "\"I hate you\" ends the conversation before it starts. The feeling underneath is usually hurt or exhaustion. Say that: \"I'm really hurt and angry right now.\"" },
  { tag: 'Rejection', heat: 40, c: '#ff5a3c', re: /\b(?:i'?m\s+done\s+with\s+you|you'?re\s+dead\s+to\s+me|i\s+wish\s+i'?d?\s+(?:had\s+)?never\s+met\s+you|i\s+wish\s+you\s+(?:were|weren'?t|would)\s+\w+|get\s+out\s+of\s+my\s+life|never\s+(?:speak|talk)\s+to\s+me\s+again|go\s+to\s+hell|drop\s+dead|i\s+don'?t\s+(?:love|need|want)\s+you(?:\s+anymore)?)\b/gi,
    tip: 'Pushing them away protects you for a minute and costs a lot afterwards. If you need distance, ask for it: "I need some space tonight."' },
  { tag: 'Silencing', heat: 30, c: '#ff7a6b', re: /\b(?:shut\s+up|stfu|be\s+quiet|shut\s+it|nobody\s+asked\s+you|no\s+one\s+asked\s+you|leave\s+me\s+alone|go\s+away|get\s+lost|piss\s+off)\b/gi,
    tip: 'Shutting someone up makes them louder. Ask for what you need instead: "Can I finish?" or "I need a few minutes."' },
  { tag: 'Hostility', heat: 18, c: '#ff7a6b', re: /\bi\s+(?:really\s+|just\s+)?(?:hate|despise|can'?t\s+stand)\s+(?:it|this|that|when|how|the\s+way|everything)\b/gi,
    tip: '"Hate" turns up the volume. Name exactly what you find hard: "It really upsets me when…"' },

  // ---- insults and labels
  { tag: 'Insult', heat: 32, c: '#ff7a6b', re: new RegExp(`\\b(?:you'?re|you\\s+are|ur|you\\s+(?:were|are\\s+being|'re\\s+being)|you\\s+(?:sound|look|act)\\s+(?:like\\s+)?)\\s+(?:an?\\s+|such\\s+an?\\s+|so\\s+|a\\s+total\\s+|a\\s+complete\\s+|the\\s+most\\s+|being\\s+|really\\s+|just\\s+|literally\\s+)*(?:${INSULTS})\\b`, 'gi'),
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
  { tag: 'Should', heat: 8, c: '#c8e6a0', re: /\byou\s+(?:should(?:n'?t|\s+not)?|need\s+to|have\s+to|better)\b/gi,
    tip: '"Should" sounds like a verdict. "I\'d like…" or "Would you…" lands as a wish.' },
  { tag: 'Generalising', heat: 10, c: '#b6e3d4', re: /\b(?:everyone|everybody|nobody|no\s+one)\s+(?:thinks|says|agrees|likes|knows)\b/gi,
    tip: 'Recruiting an invisible crowd makes it feel like an ambush. Speak for yourself.' },
  { tag: '"But"', heat: 4, c: '#e8e2d6', re: /,?\s+but\b/gi, tip: '"But" erases whatever came before it. Try "and".' },
];

// words that are fine in capitals
const CAPS_OK = new Set(['I', 'OK', 'TV', 'UK', 'US', 'USA', 'ID', 'AM', 'PM', 'NHS', 'GP', 'PS', 'UI', 'AI', 'PC', 'CV', 'DM', 'IT', 'HR', 'LOL']);
const SOFTENERS = /\b(?:i\s+feel|i\s+felt|i'?m\s+feeling|i\s+need|i'?d\s+(?:like|love)|could\s+we|can\s+we|would\s+you|could\s+you|please|sorry|i\s+understand|thank\s+you|i\s+appreciate|i\s+love\s+you|i\s+miss\s+you)\b/gi;
const SEVERE = new Set(['Violence', 'Hostility', 'Rejection', 'Insult', 'Swearing', 'Threat', 'Contempt', 'Silencing']);
const INTENS = /\b(?:ever|literally|completely|totally|absolutely|so|fucking|f\*+ing|at\s+all|whole|entire|really)\b/gi;

export function analyseHeat(text) {
  const norm = text.replace(/[‘’ʼ]/g, "'");
  const marks = [], notes = [];
  const free = (s, e) => !marks.some((k) => s < k.e && e > k.s);
  for (const r of RULES) {
    r.re.lastIndex = 0; let m;
    while ((m = r.re.exec(norm))) {
      const s = m.index, e = s + m[0].length;
      if (e > s && free(s, e)) marks.push({ s, e, r, txt: text.slice(s, e) });
      if (m[0].length === 0) r.re.lastIndex++;
    }
  }
  let heat = marks.reduce((a, k) => a + k.r.heat, 0);

  // ---- shouting: every all-caps word of 2+ letters counts ("TO ME", "YOU")
  const words = norm.match(/[A-Za-z']+/g) || [];
  const letterWords = words.filter((w) => w.replace(/'/g, '').length >= 2);
  const shoutRule = { tag: 'Shouting', heat: 0, c: '#ffb199', tip: 'Capitals read as a raised voice, whatever the words say. Lower-case it and let the words do the work.' };
  let shouted = 0;
  for (const m of norm.matchAll(/\b[A-Z][A-Z']+\b/g)) {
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
  const bangs = (norm.match(/!/g) || []).length;
  if (/!{2,}|\?!|!\?/.test(norm)) heat += 8; else heat += Math.min(6, bangs * 3);
  if (/\b\w*([a-z])\1{2,}\w*\b/i.test(norm)) heat += 3;

  // ---- intensifiers next to something already hot ("never EVER", "literally always")
  INTENS.lastIndex = 0; let im, boosts = 0;
  while ((im = INTENS.exec(norm))) { const p = im.index; if (marks.some((k) => k.s >= 0 && (Math.abs(p - k.e) < 14 || Math.abs(k.s - (p + im[0].length)) < 14))) boosts++; }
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
  if (tags.has('Rejection') || tags.has('Threat')) heat = Math.max(heat, 55);

  // ---- softeners help, but they can't rescue an insult
  SOFTENERS.lastIndex = 0;
  const soft = (norm.match(SOFTENERS) || []).length;
  if (soft && !severe) heat -= Math.min(18, soft * 6);
  else if (soft && severe) notes.push(['Mixed signals', 'Kind words next to an attack tend to get ignored. The attack is what they hear.']);

  if (tags.has('Violence')) heat = 100;
  heat = Math.max(0, Math.min(100, Math.round(heat)));
  const label = text.trim().length < 3 ? '--' : heat < 12 ? 'Cool' : heat < 35 ? 'Warm' : heat < 65 ? 'Heated' : 'Explosive';
  const care = marks.some((k) => k.r.care);
  const shown = care && heat < 35 ? 'Pause' : label;
  return { care, heat, label: shown, marks: marks.filter((k) => k.s >= 0).sort((a, b) => a.s - b.s), flagMarks: marks, notes, you, iStatements };
}

/* ---------------- Cool it down ---------------- */
const CALMER = {
  hate: "I'm really hurt and angry right now",
};
export const COOL = [
  // intensifiers on absolutes first
  [/\bnever\s+ever\b/gi, 'never'], [/\balways,?\s+always\b/gi, 'always'], [/\bnot\s+once\b/gi, 'rarely'],
  // violence first: say the anger, not the threat
  [/\b(?:i\s*(?:'?ll|\s+will|'?m\s+(?:going\s+to|gonna)|\s+want\s+to|\s+wanna|\s+could|\s+swear\s+i'?ll|\s+should|\s+feel\s+like\s+i\s+could)|let\s+me|i'?d\s+love\s+to)\s+(?:just\s+|literally\s+|really\s+|fucking\s+)?(?:kill|murder|hurt|punch|hit|slap|stab|strangle|choke|beat\s+(?:up\s+)?|smack|shoot|end|destroy|break\s+your\s+\w+|ruin\s+your\s+life)\s*(?:you|u|ya|him|her|them)\b/gi, "I'm so angry I can't think straight, and I need to step away before I say something I regret"],
  [/\bi\s+hope\s+you\s+(?:die|get\s+hurt|suffer|rot)\b|\b(?:go|just)\s+die\b|\byou\s+(?:should|deserve\s+to)\s+(?:die|suffer|be\s+dead)\b|\bi\s+wish\s+you\s+(?:were|was)\s+dead\b|\bkys\b/gi, "I'm hurting so much right now that I'm saying things I don't mean"],
  [/\byou'?re\s+(?:so\s+)?dead\b(?!\s+to\b)|\b(?:kill|murder|stab|strangle|shoot)\s+(?:you|u)\b/gi, "I'm furious with you"],
  // hostility & rejection
  [new RegExp(`\\bi\\s+(?:really\\s+|just\\s+|honestly\\s+|fucking\\s+|f\\*+ing\\s+|so\\s+much\\s+)?(?:hate|despise|loathe|detest|can'?t\\s+stand|cannot\\s+stand)\\s+${NAME}(?:\\s+so\\s+much)?\\b`, 'gi'), CALMER.hate],
  [/\bi\s+(?:really\s+|just\s+)?(?:hate|can'?t\s+stand)\s+(?:it\s+)?(?:when|how)\b/gi, 'it really upsets me when'],
  [/\bi\s+(?:really\s+|just\s+)?(?:hate|can'?t\s+stand)\s+(?:this|that|it|everything)\b/gi, 'this is really hard for me'],
  [/\b(?:you'?re\s+dead\s+to\s+me|i\s+wish\s+i'?d?\s+(?:had\s+)?never\s+met\s+you|get\s+out\s+of\s+my\s+life|never\s+(?:speak|talk)\s+to\s+me\s+again|go\s+to\s+hell|drop\s+dead)\b/gi, "I'm hurt enough that I need some distance"],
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
  [new RegExp(`\\b(?:you'?re|you\\s+are|ur|you\\s+(?:were|are\\s+being)|you\\s+(?:sound|look|act)\\s+(?:like\\s+)?)\\s+(?:an?\\s+|such\\s+an?\\s+|so\\s+|a\\s+total\\s+|a\\s+complete\\s+|the\\s+most\\s+|being\\s+|really\\s+|just\\s+|literally\\s+)*(?:${INSULTS})\\b`, 'gi'), "I'm really frustrated with what happened"],
  [new RegExp(`,?\\s*\\b(?:you|what\\s+an?|such\\s+an?)\\s+(?:${INSULTS})\\b`, 'gi'), ''],
  [/,?\s*\b(?:idiot|moron|loser|jerk|clown|psycho|narcissist|hypocrite|coward)s?\b/gi, ''],
  [/\b(?:fucking|f\*+ing|bloody|damn|freaking)\s+/gi, ''], [/,?\s*\b(?:fuck\w*|f+[*#@]+k?\w*|shit|bullshit|wtf|ffs|bloody\s+hell|crap|damn)\b[!.]?/gi, ''],
  // contempt & sarcasm
  [/\bwhat(?:'s|\s+is)\s+wrong\s+with\s+you\b/gi, "what's going on for you"], [/\bwhat(?:'s|\s+is)\s+your\s+problem\b/gi, "what's going on"],
  [/\bare\s+you\s+(?:kidding|serious|joking)(?:\s+me)?\b\??/gi, "I'm really surprised."], [/\bhow\s+dare\s+you\b/gi, 'that really hurt'],
  [/\b(?:grow\s+up|get\s+a\s+grip|get\s+over\s+it|real\s+mature)\b/gi, 'I need us to handle this better'],
  [/\bunbelievable\b|\btypical\b/gi, "I'm really frustrated"], [/\b(?:ugh+|pfft+|smh)\b[.!,]?\s*/gi, ''], [/\bseriously\?+/gi, 'really?'],
  [/\bthanks\s+(?:a\s+lot|for\s+nothing)\b/gi, "I'm disappointed"], [/\boh,?\s+(?:great|wonderful|perfect|brilliant|lovely|fantastic)\b/gi, 'oh no'],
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
  [/\b(?:(?:it'?s|this\s+is|that'?s)\s+(?:all\s+)?)?your\s+fault\b/gi, 'this has been hard for me'], [/\byou\s+(?:ruined|destroyed)\b/gi, 'I was upset about'], [/\b(?:because\s+of|thanks\s+to)\s+you\b/gi, 'after what happened'],
  [/\bcalm\s+down\b/gi, "let's slow down"], [/\byou'?re\s+overreacting\b|\boverreacting\b/gi, 'seeing this differently'], [/\btoo\s+sensitive\b/gi, 'upset'], [/\brelax\b/gi, "let's take a breath"], [/\bit'?s\s+not\s+a\s+big\s+deal\b/gi, 'I see it differently'],
  [/\bwhatever\b|\bforget\s+it\b|\bdo\s+what\s+you\s+want\b/gi, 'I need a minute'], [/\bi\s+don'?t\s+care\b/gi, "I'm frustrated"], [/\bfine\.(?=\s|$)/gi, 'okay, but I need a minute.'],
  [/\b(?:obviously|clearly)\s+/gi, ''], [/\bof\s+course\s+you\b/gi, 'you'],
  [/\byou\s+should(?:n'?t|\s+not)\b/gi, "I'd rather you didn't"], [/\byou\s+(?:should|need\s+to|have\s+to|better)\b/gi, "I'd like it if you"],
  [/\b(?:everyone|everybody|nobody|no\s+one)\s+(?:thinks|says|agrees|likes|knows)\b/gi, 'I think'], [/,?\s+but\b/gi, ', and'],
];

export function coolText(t) {
  let s = t.replace(/[‘’ʼ]/g, "'");
  // lower the volume first: any shouted word (keeps "I", "OK", "TV"…)
  s = s.replace(/\b[A-Z][A-Z']+\b/g, (w) => (CAPS_OK.has(w) ? w : w.toLowerCase()));
  for (const [re, rep] of COOL) s = s.replace(re, rep);
  s = s.replace(/[!]+/g, '.').replace(/\?{2,}/g, '?').replace(/\?\./g, '?').replace(/([a-z])(\1{2,})/gi, '$1$1');
  s = s.replace(/\bi\b/g, 'I').replace(/\bu\b/g, 'you').replace(/\bur\b/g, 'your');
  // tidy: spaces, doubled punctuation, empty sentences, capitals
  s = s.replace(/\s+([,.?])/g, '$1').replace(/([,.?])\1+/g, '$1').replace(/,\s*([.?])/g, '$1').replace(/(^|[.?]\s*)[,.]\s*/g, '$1')
       .replace(/\s{2,}/g, ' ').trim();
  if (s && !/[.?]$/.test(s)) s += '.';
  // a sentence that starts as a request should end as a question
  s = s.replace(/(^|[.?]\s+)((?:can|could|would|will)\s+(?:we|you|I)\b[^.?]*)\./gi, '$1$2?');
  return s.replace(/(^|[.?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
}
