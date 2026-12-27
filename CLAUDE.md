# Project rules

Read this whole file before doing anything. It is the plan and the rulebook.

## 1. What we are building

A platform where people learn a topic by going **inside** it and seeing it happen, step by step.

Why it exists: many of us were given the theory in school and never shown how the thing really works, so simple topics felt hard. Here, people experience a topic first-hand.

People move like this: **subject → main topic → subtopic**. A subtopic is one lesson, and it always asks a question. For example: Physics → Light and optics → How does light bend?

The subjects are physics, chemistry, biology and computer. The topics follow what WAEC and JAMB cover, but we never claim to be connected to them. Deep learning lives in Computer → Artificial intelligence.

- Promise: "School told you how it works. Here, you go inside and see it."
- Audience: complete beginners, mostly on phones, often on slow and expensive data.
- The simulation IS the lesson. Text only guides people through it.
- Everything is free for now. A paywall comes later. Do not build it yet.
- The site name is not chosen. It is set in `shared/site.ts`. Read it from there or from `app/app.config.ts`.

The first lesson is finished. It is in `prototype/index.html`. Open it in a browser and go through all 23 stops before you write code. It is the source of truth for look, wording, numbers and behaviour.

## 2. Teaching rules (learned from real testing)

1. Never show something before saying what it is.
2. If something can be tapped, show it with a tip or a pulsing ring.
3. A colour has no meaning until it has been explained.
4. One idea per stop. If a stop is crowded, split it.
5. Short sentences, simple words, but never vague. Say what happens AND why.
6. The reason goes behind the "Why?" button. It must answer a real question a beginner would ask.
7. Every number shown must come from something that is really being calculated, such as a running network or a law of physics. Never fake a number or an animation.
8. Say it honestly when a model is wrong, simplified or limited. Chemistry and biology lessons must say what was simplified.
9. Do not reword lesson text while porting it. Copy it exactly.

## 3. Stack

- Nuxt 4, Vue 3, TypeScript in strict mode
- Nuxt UI 4 and Tailwind CSS 4
- three.js (current version)
- `@vite-pwa/nuxt`, `@nuxtjs/sitemap`, `nuxt-security`
- Vitest for the maths, Playwright for the lessons
- pnpm, Node 24

Do not add any other dependency without asking first.

**Phases 1 to 5 have no database, no login and no server API.** Every page is prerendered to static files. This is on purpose: it is fast, free to host, very hard to attack, and easy to move from Vercel to Cloudflare. Learner progress is kept in the browser.

## 4. Folder structure

```
app/
  app.config.ts              site name, links
  assets/css/main.css        design tokens
  components/
    lesson/                  LessonTour (stops, "Why?", Explore), LessonPicture (loads the 3D), LessonPlayer, LessonText, LessonButton, LessonProgress, LessonTapTip, LessonMoreBelow, LessonWritten
    lesson/panels/           shared pieces for panels (bars, columns, sums, grids, timeline)
    subject/                 SubjectHeader, SubjectCards, SubjectTopics, SubjectTryOpen
  composables/               useProgress, useAccess, useReducedMotion, useMoreBelow, usePageMeta, useOffline
  layouts/                   default, lesson (full screen)
  pages/
    index.vue
    subjects/index.vue                 all subjects, as cards
    subjects/[subject]/index.vue       main topics
    subjects/[subject]/[topic].vue     subtopics, and the topic's demo if it has one
    lessons/[slug].vue       finds the lesson's sim and written text by folder name
  sims/
    core/                    shared by every sim: stage (the renderer), frames (the frame loop), camera, view (screen and taps), gestures, labels,
                             world (all of these together, for a lesson in one 3D scene), builder and looks (shapes, materials, the site's colours in 3D),
                             depths (zoom levels), explorer (free exploring), tour (where the visitor is), written (the lesson as text), text helpers,
                             SceneLesson.vue (LessonTour with one 3D scene in it, and the time that runs in both)
    neural-network/
      engine.ts              the maths. No DOM, no three.js, no Vue
      data.ts                handwriting data
      lab.ts                 everything that can change while a visitor plays. Panels and scene read from it
      facts.ts               questions the lesson asks the network
      scene.ts               three.js only, with meshes, shaders, layout and strengths. No lesson text
      stops.ts               lesson text and what each stop shows
      explore.ts             free exploring
      panels/                what each stop shows under its text
      written.ts             the lesson as text, made while the site is built
      training.ts            trains one network per visit, shared by the demo and the lesson
      reader.ts              reads one drawing, without 3D, for the demo
      Demo.vue               something to try on the topic's page: draw a digit, a network reads it
      Sim.vue                joins everything, inside LessonTour. Takes `startAt`, tells the page `opened` and `reached`
    electricity/             shared by the electricity lessons. Not a lesson itself:
      engine.ts              the circuit: current, resistance, heat, light, drift, the socket. SI units. No DOM, no three.js, no Vue
      metals.ts              measured values of the metals
      crowd.ts               the moving electrons (Drude model), in picture units. The same rules as engine.ts
      cell.ts                the chemistry of a cell: push, internal resistance, how long it lasts. The same rules as engine.ts
      plates.ts              two plates and the ions between them, few enough to watch, in picture units. The same rules again
      picture.ts             what a lesson tells the scene to draw
      layout.ts              where the parts of the torch are, and the path of the loop
      scene.ts               joins torch.ts (the torch on the table), testWire.ts (the wire being tested), jars.ts (cells in glass, and a torch cell cut open),
                             inside.ts (the inside of a wire) and liquid.ts (the plates and ions)
      looks.ts               the 3D colours and materials
      explore.ts             free exploring, from the circuit down
      TorchLesson.vue        SceneLesson with the 3D torch in it. A lesson's Sim.vue adds words and panels
    electric-current/        "How does electricity flow?". lab, stops, panels and so on, as in neural-network
    resistance/              "How does resistance slow a current?". The same, and heater.ts: a heater and its cable
    battery/                 "How does a battery push electricity?". The same
    magnet/                  "How does a magnet pull?". The same, with its own scene. No DOM, no three.js and no Vue in these five:
      field.ts               the field of bar magnets, exact, in SI units
      nail.ts                how much of a magnet a nail becomes, and its pull
      table.ts               what slides on the table, and when it jumps
      needles.ts             tiny magnets that hold on to their neighbours (Heisenberg model): domains, steel, heat
      earth.ts               the Earth's field, as one small magnet in its middle
      tableTop.ts, grid.ts, globe.ts    the three pictures that scene.ts joins
config/offline.ts            installing and offline use
server/routes/               robots.txt, written while the site is built. No server runs
public/share/                share pictures: site.jpg, and one per lesson named after its slug
shared/
  site.ts                    site name, promise and description
  subjects/                  one file per subject: its topics, and the lessons in them. index.ts finds things in them
  types.ts
tests/
  unit/
  e2e/
scripts/                     serve-static.mjs, a small file server for the tests
prototype/                   reference only. Never import from it
```

Dependencies point one way: `Sim.vue` uses `stops`, `scene` and `engine`. `scene` never imports `stops`. `engine` imports nothing but its data.

A new lesson must only need a new folder in `sims/`, one entry in its subject's file in `shared/subjects/` and a share picture. A new subject only needs a new file there.

## 5. Design tokens

Dark only. Same colours as the prototype.

| Token | Value | Use |
|---|---|---|
| bg | `#040608` | page |
| panel | `#0d1418` | buttons, dialogs |
| line | `#26323b` | borders |
| line-strong | `#40515d` | button borders |
| ink | `#eef4f8` | text |
| dim | `#9fb0bd` | secondary text |
| electric | `#8fdcff` | main action, positive, adds |
| error | `#ff6a4d` | negative, takes away, wrong |
| gold | `#ffc93c` | the thing you are following, tips, labels, corrections, "Why?" |

- Font: Instrument Sans, 400 and 600, self-hosted from `app/assets/fonts`.
- Body text 16px. Nothing below 13px, except the small chart labels already in the prototype.
- Tap targets at least 44px. The 48 small neuron boxes are the one exception, because the neurons can be tapped too.
- Define these once as Tailwind theme tokens and map Nuxt UI's colours to them. Never write a hex value in a component.
- Avoid: purple gradients, glowing cards, emoji icons, text in all capitals, long hero sections.

## 6. Sim rules

- Port `prototype/engine.js` to `engine.ts` first and keep the maths identical, including the seeded random numbers. The lesson text depends on them.
- Sims run in the browser only. Load three.js with a dynamic import, only on lesson pages.
- With current three.js, set `THREE.ColorManagement.enabled = false` and `renderer.outputColorSpace = THREE.LinearSRGBColorSpace`. This was tested and matches the prototype.
- Training must never freeze the page. Run it in a Web Worker, or in slices of at most 14ms.
- Lower the resolution when frames are slow, as the prototype does.
- Pause drawing when the tab is hidden or the sim is off screen.
- Dispose every geometry, material, renderer, observer and worker when leaving the page.
- Respect `prefers-reduced-motion`.
- If WebGL is missing, show a clear message and the written lesson.

## 7. Values the engine tests must check

| Check | Expected |
|---|---|
| Weights and biases | 5,018 (4,928 weights + 90 biases) |
| Copies saved while training | 29 |
| Score before training, on 250 unseen digits | 6.8% |
| Score after training | about 93.6% (accept 91% to 96%) |
| Drawing 1202, label | 3 |
| Its guess before training, and 3's percentage | 6, and 7.9% |
| Its guess after training, and 3's percentage | 3, and about 99% |
| Layer 1 neurons that fire for it before training | 27 of 48 |
| Total of layer 1 neuron 3, before and after | -0.27, then about 2.53 |
| Its gold weight (pixel 4 across, 1 down), before and after | 0.32, then about 0.72 |

Also check that `blame()` agrees with small manual changes to weights.

For the electricity lesson (3 V, 0.30 A bulb, 1 m of 1 mm² copper):

| Check | Expected |
|---|---|
| Current with 2 cells, and with 1 | 0.30 A, and 0.21 A |
| Bulb temperature with 2 cells, and with 1 | about 2,200 °C, and about 1,600 °C |
| Time to heat up | about 45 ms |
| Drift speed | 0.022 mm/s, about 8 cm an hour |
| Once round the loop | more than 12 hours |
| Electrons that pass each second | 1.9 billion billion |
| Atoms passed between bumps | about 150 |
| The push meets itself after | 2.5 ns |
| Swing on the socket's AC, end to end | 0.0002 mm |
| Room in the copper, next to the bulb's wire | about 1,100 times more |
| One cell turned round, and both | 0 A, and 0.30 A the other way |

Also check that the drift from the current agrees with the drift from the push on one electron. In the moving crowd, the heat the atoms gain must equal the work the push does.

For the resistance lesson (a test wire of 0.11 mm², at 20 °C):

| Check | Expected |
|---|---|
| 1 m of nichrome, and of copper | 10 Ω, and 0.15 Ω |
| Twice the length, and twice the area | 20 Ω, and 5 Ω |
| Current through the bulb with copper, and with nichrome, in the loop | 0.30 A, and 0.18 A |
| Copper at 1,000 °C, next to 20 °C | about 4.8 times the resistance |
| Nichrome next to copper | about 65 times. The picture shows about 8 times, and says so |
| Heater of 1,000 W at 230 V | 4.35 A, 52.9 Ω, 8.4 m of wire at about 860 °C |
| Its cable | about 1.7 W |

For the battery lesson (zinc and copper in glass, 10 cm by 10 cm, 4 cm apart, 3 cells):

| Check | Expected |
|---|---|
| Push of zinc and copper, and of zinc and silver | 1.10 V, and 1.56 V |
| Push with half, and with 99%, of the copper ions gone | 1.09 V, and 1.03 V |
| Internal resistance of one cell | 0.95 Ω, with a typical value for how the liquid conducts |
| Current through the bulb, and through a bare wire | 0.27 A, and 1.16 A |
| Hours of light | about 100 |
| Zinc used, and copper grown, in each cell | 32.7 g, and 31.8 g |

The plates up close are never told the 1.10 V. They must find it by themselves, use one zinc atom and one copper ion for every two electrons, stop when ions can't cross the wall, and run backwards on a charger.

For the magnet lesson (a ferrite bar of 50 x 12 x 12 mm, 0.39 T, and an iron nail of 40 x 3 mm):

| Check | Expected |
|---|---|
| Field 1 cm in front of the magnet | 32 mT |
| Pull on the nail at 1 cm, and at 2 cm | 0.062 N, and 0.0074 N |
| The nail jumps at | about 2.1 cm, with a typical friction of 0.3 |
| Aluminium at 1 cm, next to iron | about 1 million times weaker. Copper is pushed away |
| Two magnets 1 cm apart | 1.16 N, a pull or a push |
| Atoms lined up at 20 °C, 700 °C and 900 °C | 99%, about half, and under 25% (chance, in a small block) |
| Iron stops being magnetic at | 770 °C, which sets the needles' hold on each other |
| Lined up after stroking and resting | soft iron under 35%, steel over 80% |
| Earth's field in Lagos | 31 µT, as one small magnet |

The needles are never told to make domains, or to point along a magnet. That must come out by itself.

## 8. Quality

- Mobile first. Check every change at 360x654, 390x844 and 1280x800. No sideways scrolling.
- Lesson text must be in the prerendered HTML, so search engines and screen readers can read it. Put the full written lesson below the sim.
- The home page is about the platform, not about one subject. No page outside a lesson may download three.js.
- Lighthouse on mobile: home page 90 or more for performance, 95 or more for accessibility and SEO.
- Small, readable functions. No copied code. Comments explain why, not what.
- TypeScript, lint and tests must pass before a phase is called done.

## 9. Security

- Strict Content Security Policy and security headers through `nuxt-security`. Do not switch a rule off to make an error go away. Find the cause.
- `v-html` only for lesson text from this repo. Never for anything a visitor typed or drew.
- Drawings and anything people teach the network never leave their device.
- No secrets in the repo. `.env` is ignored by Git, and `.env.example` lists the names only.
- No ads, donations or payments while we are on Vercel's free plan, because it is for non-commercial use.

## 10. Ready for the paywall, without building it

- Every ready lesson in `shared/subjects/` has `access: 'free' | 'pro'`. All are `'free'` today.
- Only `useAccess()` decides if a lesson can be opened. Today it always says yes.
- Say "Free during early access" on the site from day one.
- Later: Better Auth, Neon through Hyperdrive with `pg`, Paystack and Cloudflare Workers. Access will then be decided on the server. Do not add any of this now.

## 11. Credits that must stay visible

Handwriting: UCI Optical Recognition of Handwritten Digits, by E. Alpaydin and C. Kaynak, CC BY 4.0.

## 12. How to work

1. Do only the phase you were asked for. Then stop.
2. Start each phase with a short plan and wait for a yes.
3. If something is unclear, ask. Do not guess.
4. Finish by saying what changed, what you tested and what is still wrong.
5. Do not commit, push or deploy unless asked.
