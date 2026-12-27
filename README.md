# How it works

Learn how deep learning really works by going inside a real neural network, step by step.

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
- [ ] Phase 5: Launch
