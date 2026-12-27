# Prompts, one phase at a time

Paste one prompt, check the result on your phone, commit, then move to the next.

## Phase 1: Foundation

Read CLAUDE.md fully and look at prototype/index.html. Do Phase 1 only: create the Nuxt 4 project in this folder with the stack and folder structure from CLAUDE.md, the design tokens, the two layouts, `shared/lessons.ts`, `useAccess()`, and empty home, lessons list and lesson pages. Set up Vitest, Playwright, lint and strict TypeScript. Keep CLAUDE.md, PROMPTS.md and prototype/ as they are. Show me a short plan first and wait for my yes.

Done when: it runs, the colours and font match the prototype, and every check passes.

## Phase 2: The engine

Do Phase 2 only: port prototype/engine.js and prototype/data.txt to `app/sims/neural-network/engine.ts` and `data.ts`, with types. Keep the maths and the seeded random numbers identical. Write tests for every value in section 7 of CLAUDE.md, and one that checks `blame()`. No UI in this phase. Plan first, then wait for my yes.

Done when: every value in section 7 passes.

## Phase 3: The lesson

Do Phase 3 only: port the full lesson from prototype/index.html to `/lessons/how-a-neural-network-works`, split into `scene.ts`, `stops.ts`, `Sim.vue` and the lesson components. Include all 23 stops, every "Why?", Explore, drawing and Teach it. Copy the text exactly. Do it in this order and show me each part: (a) the scene, (b) stops 1 to 8, (c) stops 9 to 18, (d) stops 19 to 23, (e) Explore, Draw and Teach it. Plan first, then wait for my yes.

Done when: a Playwright test goes through all 23 stops at 360x654 with no errors, and screenshots match the prototype.

## Phase 4: The home page

Done, then changed: the home page is now about the platform, and the drawing demo moved to Computer → Artificial intelligence. CLAUDE.md is right where the two disagree.

Do Phase 4 only: build the home page. The first screen is the demo, not a slogan: the visitor draws a digit, a network trained in their browser reads it, and then the page asks "Want to see how it knew?" with a button into the lesson. Below it: a line saying it runs on their own device, the promise from CLAUDE.md, the list of lessons with the coming ones marked "Coming soon", and "Free during early access". Load three.js only if it is needed. Plan first, then wait for my yes.

Done when: a new visitor can draw, get an answer and enter the lesson on a phone without instructions.

## Phase 5: Launch

Do Phase 5 only: make it a PWA that can be installed and works offline once a lesson has been opened. Save progress in the browser. Add page titles, descriptions, share images, sitemap, robots, structured data, an error page and the credits. Check accessibility, the security headers and Lighthouse against sections 8 and 9 of CLAUDE.md, and fix what fails. Then prepare the Vercel deployment and list the steps I must do myself. Plan first, then wait for my yes.

Done when: it installs on a phone, a finished lesson opens in airplane mode, and the targets are met.
