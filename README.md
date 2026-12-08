# Unsaid

**Prompt 03, What Nobody Taught Us.** School taught us algebra; nobody taught us how to tell someone they hurt us. Unsaid is a field guide to hard conversations that you use rather than read.

## What's in it

| Section | What you do | Under the hood |
|---|---|---|
| Hero | Move through the flowers; click (or tap) to scatter them | "Floral scramble": ~70 procedurally drawn paper-cut flowers (daisies, poppies, cosmos, tulips, leaves), lit and pre-rendered to sprites with soft drop shadows, on spring physics. Push one and it lifts off the page, its shadow moving further out. Two canvases sit in front of and behind the headline, so flowers weave through the type. |
| 01 The weight | Hover the portrait | Grid collage: six portraits (Vermeer, Leonardo, Van Gogh, Rembrandt, Kahlo) cut into a 6×6 grid of 3D-flipping tiles. Waves sweep one face into the next while the "unsaid sentence" scrambles. |
| 02 Four moves | Scroll; move the mouse | Four steps for any hard conversation (shared goal → what happened → how it landed → ask and listen), each with a "Not this / Try this" pair. Behind them is a warped grid that starts knotted and relaxes as you move through the steps; the cursor bends it like a lens. |
| 03 Rewrite | Type what you want to say | Live "temperature" for a sentence. 13 rules flag absolutes, blame, accusing questions, labels, dismissive phrases and more, highlighted in place with an explanation of why each one escalates. A builder assembles a calmer version ("When…, I felt…, because I need…. Would you…?") you can copy. |
| 04 Practise | Pick a scenario and choose your replies | Three branching conversations (flatmate and rent, an overloaded week with your manager, a friend's joke that stung). Each choice moves trust and defensiveness; the other person's face (an SVG rig) reacts, their reply depends on the mood, and you get feedback on why. |
| Outro | Click to plant | A small garden for the thing you're going to say. |

## Run it locally

```bash
cd unsaid
python -m http.server 5500
# open http://localhost:5500
```

No build step, no framework, no dependencies besides Lenis for smooth scrolling. Needs an internet connection for the fonts, Lenis and the portraits. Works on phones: hints switch to tap wording, and the layout stacks to one column.

## Deploy

Push the folder to a GitHub repo, then Settings → Pages → Deploy from branch → `main` / root. Netlify or Vercel: drag the folder in, no build command.

## Files

```
index.html
css/style.css
js/main.js       wiring
js/flowers.js    flower sprite generator + spring-physics field
js/collage.js    portrait grid collage + text scramble
js/moves.js      four moves + warped grid
js/rewrite.js    sentence temperature + I-statement builder
js/practice.js   conversation simulator + reactive face
```

## Libraries & assets

- [Lenis](https://github.com/darkroomengineering/lenis) 1.1 (MIT)
- Fonts: Panchang and Switzer from [Fontshare](https://www.fontshare.com)
- Portraits, public domain, via Wikimedia Commons: Vermeer, *Girl with a Pearl Earring* and *The Milkmaid*; Leonardo da Vinci, *Mona Lisa*; Vincent van Gogh, *Self-Portrait* (1887); Rembrandt, *Self-Portrait*; Guillermo Kahlo, photograph of Frida Kahlo (1932).

The four moves draw on widely taught communication practice (observation vs. evaluation, "I" statements, ending with a genuine question). Unsaid is not therapy: if a conversation feels unsafe, talk to someone you trust or a local support line first.
