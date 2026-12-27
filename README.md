# How it works

A platform where people learn a topic by going inside it and seeing how it really works, step by step. Physics, chemistry, biology and computer.

The plan and the rules are in [CLAUDE.md](CLAUDE.md). The build phases are in [PROMPTS.md](PROMPTS.md).

## Run it

Needs Node 24 and pnpm.

```bash
pnpm install
pnpm dev         # work on the site
pnpm check       # lint, types and unit tests
pnpm test:e2e    # browser tests on the finished site
pnpm generate    # build the static site into .output/public
```

## Progress

- [x] Phase 1: Foundation
- [x] Phase 2: The engine
- [x] Phase 3: The first lesson
- [x] Phase 4: The home page
- [x] Phase 5: Launch
- [x] Subjects: a home page about the platform, then subject, main topic and subtopic

## Launch on Vercel

1. Open vercel.com/new, choose this repository and press Deploy. No settings are needed.
2. Every push to `main` updates the site.
3. With your own domain, add it in Vercel, then deploy again so share pictures and the site map use it.
4. On another host, set `NUXT_SITE_URL` to the site's address before building.
