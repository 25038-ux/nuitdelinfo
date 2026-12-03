# Nuit de l'Info — <project name>

## Stack
- <framework, e.g. Next.js 15 App Router / Vite + React> · TypeScript strict
- Tailwind + shadcn/ui (compose, don't invent) · Radix for anything with focus · Lucide icons
- Tests: Playwright (critical path only)

## Commands
- dev: `<npm run dev>` → http://localhost:<port>
- lint/format: run automatically after every edit (hook). Don't run them yourself.
- test: `<npx playwright test --trace off>`

## Conventions
- Components in `<src/components>`, one per file, under 200 lines; split before growing.
- Use the shadcn primitive if one exists. Add one with `npx shadcn@latest add <name>`.
- UI copy in French unless the défi says otherwise.

## Don't touch
- `components/ui/*` (generated shadcn files): wrap them, don't edit them
- lockfiles, `.env*`, `docs/defi.md`
- <add anything stable you don't want rewritten>

## How to work here (token budget matters)
- Find code with serena symbol tools, `rg` or `ast-grep`. Never read a whole large file to find one function.
- Unsure of a library's current API? Ask context7 before writing code.
- After any layout change, take a Playwright screenshot and look at it. Check the console with chrome-devtools.
- Use plan mode for anything touching more than 2 files. Use subagents for exploration.
- Agents: rubric-checker, a11y-auditor, test-writer, report-writer, pitch-critic. Invoke them explicitly.
- Report lives in `docs/`. Diagrams go in `docs/diagrams/*.mmd`; render with `mmdc`.
