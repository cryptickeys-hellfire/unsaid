# Unsaid

**Prompt 03, What Nobody Taught Us.** School taught us algebra; nobody taught us how to tell someone they hurt us. Unsaid is a field guide to hard conversations that you use rather than read: see the weight of what goes unsaid, learn four moves, rewrite your own sentence, rehearse the conversation, calm your body, then go and say it.

**Live:** https://unsaid-orcin.vercel.app

## What's in it

| Section | What you do | Under the hood |
|---|---|---|
| Intro | Watch (or tap to skip) | Kinetic letters flip and spin into the word, a count-up runs to 100, then red ink floods the screen and drains away: blobs merged through an SVG "goo" filter. Plays once per visit. |
| Hero | Move through the flowers; click to scatter them | ~70 procedurally drawn paper-cut flowers on spring physics, layered in front of and behind the headline, with scroll parallax. A **liquid-glass lens** follows the cursor and refracts the flowers beneath it. |
| 01 The weight | Hover the portrait | Six public-domain portraits cut into a 6×6 grid of 3D-flipping tiles, with a scrambling "unsaid sentence". |
| 02 The wall | Scroll to fly through; click a note; write your own | A **react-three-fiber** tunnel of 36 curled paper notes: things people never said. Scrolling **zooms through** the tunnel and the mouse adds parallax. Click a note and it **flips** with a spring overshoot to show a kinder way it could have been said. Write your own and it folds into a paper plane that flies in with a **motion trail**, **bursts** and pops onto the wall (saved only on your device). |
| 03 Four moves | Scroll; move the mouse | Four steps for any hard conversation. Each step opens with a **mask transition** from under your pointer, over a warped grid that relaxes as you progress. |
| 04 Rewrite | Type what you want to say | Live "temperature" for a sentence, with 13 rules that flag absolutes, blame, labels and more. It **glitches** and shakes when the sentence turns Explosive. **Cool it down** rewrites hot phrases into calmer ones as you watch. A builder **typewrites** an I-statement you can copy or **save as an image card**. |
| 05 Practise | Pick a scenario and choose replies | Five branching conversations: flatmate, manager, friend, parent and partner. Good replies burst; bad ones **shake** the stage and glitch the note. The ending **counts up** your score, and a well-handled conversation earns a **liquid-metal flower badge**. |
| 06 Breathe | Pick a pattern, press Start | A **ShaderGradient** sphere that swells as you breathe in, ripples while you hold and settles as you breathe out. Patterns: Calm (4·6), Box (4·4·4·4) and Settle (4·7·8). Phase words are kinetic type. Phones get a light vibration on each phase. |
| Outro | Click to plant | The kinetic title assembles letter by letter. Planting flowers bursts petals and counts your garden. If you earned the badge, it's waiting here. |

The nav is a liquid-glass pill whose highlight slides to the current section. It turns dark over dark sections, hides as you scroll down and returns when you scroll up.

### Effects used

Zoom through, pop-in, liquid transition (ink intro), count-up, particles and bursts, mask transition, kinetic typography, shape morph (breathing orb), parallax, glitch, typewriter, motion trail, flip, liquid motion (metal badge, glass), line draw (scroll cue), overshoot springs, light sweep (glass buttons) and impact shake. All of them switch off under `prefers-reduced-motion`.

## Run it locally

```bash
cd unsaid
npm install
npm run dev        # http://localhost:5520
npm run build      # outputs dist/
```

Heavy parts (three.js wall, shader orb, metal badge) are code-split and load only as you scroll near them. The first load is about 30 KB of gzipped JS.

## Deploy

Vercel picks up `vercel.json`: Vite framework, `npm run build`, output `dist`.

## Files

```
index.html
css/style.css, css/v2.css
js/main.js            wiring, nav, hero, lazy loading
js/intro.js           ink-flood intro
js/fx.js              motion kit: burst, shake, glitch, typewriter, count-up, kinetic letters, pop-in
js/glass.js           liquid-glass refraction (SVG displacement map baked from an SDF)
js/wall/              react-three-fiber note wall (Wall.jsx, mount.jsx, notes.js)
js/breathe/           ShaderGradient orb (mount.jsx) + breathing pacer
js/metal.js           liquid-metal badge (Paper Shaders)
js/flowers.js         flower sprites + spring-physics field
js/collage.js         portrait grid collage
js/moves.js           four moves + warped grid
js/rewrite.js         sentence temperature, cool-down, builder, card export
js/practice.js        conversation simulator + reactive face
```

## Libraries & credits

- [react-three-fiber](https://github.com/pmndrs/react-three-fiber) and [drei](https://github.com/pmndrs/drei) (MIT), with [three.js](https://threejs.org): the wall.
- [ShaderGradient](https://github.com/ruucm/shadergradient) (MIT): the breathing orb. A small shim in `js/breathe/mount.jsx` restores shader chunks it expects from older three.js.
- [Paper Shaders](https://github.com/paper-design/shaders) liquid metal, the engine behind [liquid-logo](https://github.com/paper-design/liquid-logo): the badge.
- [liquid-glass-js](https://github.com/dashersw/liquid-glass-js): the rounded-box SDF displacement idea behind `js/glass.js`. Refraction works in Chromium browsers; others get a frosted fallback.
- [Lenis](https://github.com/darkroomengineering/lenis) (MIT): smooth scrolling.
- Fonts: Panchang and Switzer from [Fontshare](https://www.fontshare.com).
- Portraits, public domain, via Wikimedia Commons: Vermeer, *Girl with a Pearl Earring* and *The Milkmaid*; Leonardo da Vinci, *Mona Lisa*; Vincent van Gogh, *Self-Portrait* (1887); Rembrandt, *Self-Portrait*; Guillermo Kahlo, photograph of Frida Kahlo (1932).

The four moves draw on widely taught communication practice (observation vs. evaluation, "I" statements, ending with a genuine question). Unsaid is not therapy: if a conversation feels unsafe, talk to someone you trust or a local support line first.
