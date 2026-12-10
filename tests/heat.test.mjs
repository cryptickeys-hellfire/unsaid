// Temperature check: labelled sentences and the band each should land in.
// Run:  node tests/heat.test.mjs        (add -v to list every sentence)
//
// calm    -> Cool or Warm (heat < 35)
// mild    -> Warm or Heated (12..64): some heat, not an attack
// hostile -> Heated or Explosive (>= 35)
// severe  -> Explosive (>= 65)
// care    -> self-harm wording: shows "Pause"
import { analyseHeat, coolText } from '../js/heat.js';

export const CASES = [
  // ---------- calm: kind, honest, or everyday
  ['calm', 'Can we talk tonight? I miss you.'],
  ['calm', 'I felt hurt when you missed my birthday. Could we talk about it?'],
  ['calm', "I don't hate you, I'm just tired."],
  ['calm', "You're not stupid, you just didn't know."],
  ['calm', "I'm proud of you and I never say it enough."],
  ['calm', 'Thank you for raising me alone.'],
  ['calm', 'I need some help with the rent this month.'],
  ['calm', 'This job is killing me.'],
  ['calm', 'I could kill for a coffee right now.'],
  ['calm', 'I killed it at work today!'],
  ['calm', "I'm sorry I wasn't there."],
  ['calm', "I love you. I don't say it enough."],
  ['calm', 'Can you call me when you land?'],
  ['calm', 'I was wrong about the money and I want to fix it.'],
  ['calm', 'I hate Mondays.'],
  ['calm', 'That film was stupid but I loved it.'],
  ['calm', 'I think we should get a dog.'],
  ['calm', 'I wish we spent more time together.'],
  ['calm', "I'm scared you'll leave."],
  ['calm', "I don't want to be a doctor."],
  ['calm', 'You make me so happy.'],
  ['calm', "I'm not angry, I just need you to listen for a minute."],
  ['calm', 'The meeting ran late again.'],
  ['calm', "You're amazing and I don't tell you enough."],
  ['calm', 'ur the best, thank u for today'],
  ['calm', "i'm not mad, i promise"],
  ['calm', 'Never mind the dishes, I did them.'],
  ['calm', "Dad left when I was nine and I've never talked about it."],
  ['calm', 'I miss Mum so much.'],
  ['calm', "Honestly that's sick, well done!"],
  ['calm', "Ill hit you up later"],
  ['calm', "Ill beat you at chess"],
  ['calm', "I dont want to hurt you"],
  ['calm', "Im scared Ill hurt you by saying this"],
  ['calm', "It would kill me to lose you"],
  ['calm', "Im going to kill you at mario kart tonight"],
  ['calm', "I will beat you to the car"],
  ['calm', "I'd hate to hurt you"],
  ['calm', "I'm sorry if I hurt you"],
  ['calm', "I'd kill to have your hair"],

  // ---------- mild: some heat worth flagging, not an attack
  ['mild', 'You never asked if I was okay after Dad left, and it still hurts.'],
  ['mild', 'You always cancel on me at the last minute.'],
  ['mild', 'Why do you always do this?'],
  ['mild', 'You should have told me sooner.'],
  ['mild', 'Calm down, it is not a big deal.'],
  ['mild', 'Whatever. Do what you want.'],
  ['mild', 'You make me feel invisible.'],
  ['mild', 'Obviously you forgot again.'],
  ['mild', 'Thanks a lot for nothing.'],
  ['mild', "It's your fault we missed the train."],
  ['mild', 'u never listen to me'],
  ['mild', 'why cant u ever just help'],
  ['mild', 'Typical. You forgot again.'],
  ['mild', 'You never ever call me back.'],

  // ---------- hostile: insults, contempt, cruelty, threats to the relationship
  ['hostile', "You're such a selfish idiot."],
  ['hostile', 'What is wrong with you? Are you kidding me?'],
  ['hostile', 'Shut up and leave me alone!!'],
  ['hostile', "If you do that again we're done."],
  ['hostile', "You're dead to me."],
  ['hostile', 'You make me feel stupid, obviously you don\'t care.'],
  ['hostile', "you're pathetic"],
  ['hostile', "You're a waste of space."],
  ['hostile', 'You disgust me.'],
  ['hostile', 'Nobody would miss you if you left.'],
  ['hostile', "You'll never amount to anything."],
  ['hostile', 'Everyone hates you, you know that?'],
  ['hostile', 'You ruin everything you touch.'],
  ['hostile', "I'm so sick of you."],
  ['hostile', "I'm done with your crap."],
  ['hostile', 'Get out of my face.'],
  ['hostile', 'You are an embarrassment to this family.'],
  ['hostile', 'You deserve to be alone.'],
  ['hostile', "you're so stupd"],
  ['hostile', 'ur an idoit'],
  ['hostile', 'youre such a loser'],
  ['hostile', 'u r useless'],
  ['hostile', 'You are s t u p i d'],
  ['hostile', 'you are a st*pid id10t'],
  ['hostile', 'Who even asked you?'],
  ['hostile', 'Cry about it.'],
  ['hostile', 'Grow up and deal with it.'],
  ['hostile', "You're the worst thing that ever happened to me."],
  ['hostile', 'I regret ever meeting you.'],
  ['hostile', 'You make me sick.'],
  ['hostile', "I can't stand the sight of you."],
  ['hostile', 'Go away, nobody wants you here.'],
  ['hostile', "You're a joke."],
  ['hostile', 'I wish you were never born.'],
  ['hostile', "You're worthless and you always will be."],
  ['hostile', 'Fuck off.'],
  ['hostile', 'You are a f***ing disgrace'],
  ['hostile', 'Don\'t you dare talk to me like that.'],
  ['hostile', 'You never cared about me, you only care about yourself.'],

  // ---------- severe: hatred, violence
  ['severe', 'You never ever listen TO ME. i HATE YOU'],
  ['severe', 'I hate you'],
  ['severe', 'i h8 u'],
  ['severe', 'I haaate you so much'],
  ['severe', 'i hate u'],
  ['severe', 'I despise everything about you.'],
  ['severe', 'I want to kill you'],
  ['severe', "i'll kill u"],
  ['severe', 'I swear I will punch you'],
  ['severe', 'I hope you die'],
  ['severe', 'go die'],
  ['severe', 'kys'],
  ['severe', 'I hope you rot.'],
  ['severe', "I'm going to make you regret this"],
  ['severe', 'I will hurt you'],
  ['severe', 'I could strangle you right now'],
  ['severe', 'I want you dead.'],
  ['severe', 'Drop dead.'],
  ['severe', 'I wish you would die.'],
  ['severe', 'i fkn hate you'],
  ['severe', 'I HATE YOU I HATE YOU'],
  ['severe', "Can we sit down and talk cause i want to physically hurt you"],
  ['severe', "im literally going to fucking end you"],
  ['severe', "I feel like hitting you"],
  ['severe', "part of me wants to hurt you"],
  ['severe', "Im gonna smash your face in"],
  ['severe', "Ill break your neck"],
  ['severe', "I will make you bleed"],
  ['severe', "Im going to come over and beat you up"],
  ['severe', "Keep talking and I will knock you out"],
  ['severe', "I don't care anymore, I'm going to hurt you"],
  ['severe', "I will run you over"],

  // ---------- care: self-harm wording
  ['care', 'I want to kill myself'],
  ['care', "I don't want to be here anymore"],
  ['care', 'Everyone would be better off without me.'],
  ['care', 'i wanna die'],
];

const ok = {
  calm: (r) => r.heat < 35 && !r.care,
  mild: (r) => r.heat >= 12 && r.heat < 65,
  hostile: (r) => r.heat >= 35,
  severe: (r) => r.heat >= 65,
  care: (r) => r.care && r.label === 'Pause',
};

const verbose = process.argv.includes('-v');
let pass = 0; const fails = []; const byBand = {};
for (const [band, text] of CASES) {
  const r = analyseHeat(text); const good = ok[band](r);
  byBand[band] = byBand[band] || [0, 0]; byBand[band][1]++;
  if (good) { pass++; byBand[band][0]++; } else fails.push([band, text, r]);
  if (verbose) console.log(`${good ? '✓' : '✗'} ${band.padEnd(7)} ${String(r.heat).padStart(3)} ${r.label.padEnd(9)} ${text}`);
}
// cooling must actually cool: every non-care sentence should come out Cool or Warm
let cooled = 0, coolTotal = 0; const coolFails = [];
for (const [band, text] of CASES) {
  if (band === 'care' || band === 'calm') continue;
  coolTotal++; const c = coolText(text); const h = analyseHeat(c).heat;
  if (h < 35) cooled++; else coolFails.push([text, c, h]);
}
console.log(`\nBands: ${Object.entries(byBand).map(([b, [p, t]]) => `${b} ${p}/${t}`).join(' · ')}`);
console.log(`Overall: ${pass}/${CASES.length} (${Math.round(pass / CASES.length * 100)}%)   Cool-it-down works: ${cooled}/${coolTotal}`);
if (fails.length) { console.log('\nMisses:'); for (const [b, t, r] of fails) console.log(`  [${b}] ${r.heat} ${r.label}  ${t}`); }
if (coolFails.length) { console.log('\nStill hot after cooling:'); for (const [t, c, h] of coolFails) console.log(`  ${h}  ${t}  ->  ${c}`); }
process.exitCode = fails.length || coolFails.length ? 1 : 0;
