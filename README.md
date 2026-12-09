# Unsaid

**Prompt 03, What Nobody Taught Us.** School taught us algebra; nobody taught us how to tell someone they hurt us. Unsaid is a field guide to hard conversations that you use rather than read: see the weight of what goes unsaid, learn four moves, rewrite your own sentence, rehearse the conversation, calm your body, then go and say it.

**Live:** https://unsaid-orcin.vercel.app

## How it flows

You tell it one thing at the start: who you haven't said something to, and what. That sentence then travels through every section, so the site becomes a rehearsal of *your* conversation.

| Section | What happens to your sentence |
|---|---|
| Hero | "Who haven't you told?" cycles through Mum, your best friend, your boss… (React Bits **RotatingText**). Scrolling away, the title rushes towards you and dissolves (GSAP ScrollTrigger). |
| (00) Yours | Pick a person, write the sentence. Example sentences type themselves into the empty box (React Bits **TextType**). From here on, a small pinned note follows you down the page. |
| (01) The weight | Portrait grid collage. Then a band of unsaid sentences that speeds up and skews with your scrolling (**ScrollVelocity**), and your own sentence falls word by word and piles up, heavy, with physics you can push around (**FallingText**, Matter.js). |
| (02) The wall | Your note folds into a paper plane and flies onto a react-three-fiber wall of 36 things people never said. Flip any note for a kinder way to say it. |
| Manifesto | A paragraph revealed word by word with blur as you scroll (**ScrollReveal**). |
| (03) Four moves | Four steps for any hard conversation, each opening with a mask transition. |
| (04) Rewrite | Your sentence is already here, with its temperature taken. **Cool it down** rewrites the hot phrases ("You never asked…" becomes "I wish you had asked…"). Keep the calmer version and it replaces the one you carry. |
| (05) Practise | A conversation built from your sentence comes first, with your person's name and your calmer line as a reply. Five more scenarios after it. A bad reply stings (a soft red wash and a flinch, no screen shake); a good one blooms. Do well and you earn a liquid-metal badge with a spinning ring (**CircularText**). |
| (06) Breathe | "Before you talk to Mum, breathe." A ShaderGradient orb swells and settles with Calm, Box or Settle breathing. |
| Ending | "So. What will you do with it?" **Say it now**: slide to share or copy your words (**SlideCommit**). **Pick a day**: tear the ticket stub to save a calendar reminder (**TearTicket**). **Let it go**: feed the note through a shredder (**Shredder**). Red ink follows your cursor behind it all (**SplashCursor**). |

Sound is synthesised live with Web Audio (paper rustles, chimes, a breathing drone) and is off until you switch it on in the nav. All motion respects `prefers-reduced-motion`. Everything you type stays in your browser's local storage; nothing is sent anywhere.

## Run it locally

```bash
cd unsaid
npm install
npm run dev        # http://localhost:5520
npm run build      # outputs dist/
```

Heavy parts (three.js wall, shader orb, metal badge) are code-split and load only as you scroll near them. The first load is about 85 KB of gzipped JS (including GSAP).

## Deploy

Vercel picks up `vercel.json`: Vite framework, `npm run build`, output `dist`.

## Files

```
index.html
css/style.css, css/v2.css
js/main.js            wiring, GSAP scroll choreography, nav, hero, lazy loading
js/story.js           the sentence you carry through the site
js/sound.js           Web Audio sound design
js/islands.jsx        React Bits text effects mounted into the page
js/finale.jsx         the ending: say it, pick a day, let it go
js/rb/                React Bits components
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

- [GSAP](https://gsap.com) with ScrollTrigger and SplitText: scroll choreography, heading reveals, the hero exit and section transitions.
- [React Bits](https://reactbits.dev) by David Haz (MIT + Commons Clause): RotatingText, TextType, ScrollVelocity, FallingText, ScrollReveal, CircularText, SlideCommit, TearTicket, Shredder and SplashCursor, kept in `js/rb/`. Built on [Motion](https://motion.dev) and [Matter.js](https://brm.io/matter-js/).
- [react-three-fiber](https://github.com/pmndrs/react-three-fiber) and [drei](https://github.com/pmndrs/drei) (MIT), with [three.js](https://threejs.org): the wall.
- [ShaderGradient](https://github.com/ruucm/shadergradient) (MIT): the breathing orb. A small shim in `js/breathe/mount.jsx` restores shader chunks it expects from older three.js.
- [Paper Shaders](https://github.com/paper-design/shaders) liquid metal, the engine behind [liquid-logo](https://github.com/paper-design/liquid-logo): the badge.
- [liquid-glass-js](https://github.com/dashersw/liquid-glass-js): the rounded-box SDF displacement idea behind `js/glass.js`. Refraction works in Chromium browsers; others get a frosted fallback.
- [Lenis](https://github.com/darkroomengineering/lenis) (MIT): smooth scrolling.
- Fonts: Panchang and Switzer from [Fontshare](https://www.fontshare.com).
- Portraits, public domain, via Wikimedia Commons: Vermeer, *Girl with a Pearl Earring* and *The Milkmaid*; Leonardo da Vinci, *Mona Lisa*; Vincent van Gogh, *Self-Portrait* (1887); Rembrandt, *Self-Portrait*; Guillermo Kahlo, photograph of Frida Kahlo (1932).

The four moves draw on widely taught communication practice (observation vs. evaluation, "I" statements, ending with a genuine question). Unsaid is not therapy: if a conversation feels unsafe, talk to someone you trust or a local support line first.
