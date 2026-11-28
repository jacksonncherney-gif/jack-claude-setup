# Jack's core rules (loaded at the start of every session)

## Before starting
- Judge the task's size first. If it needs a different model or effort (Sonnet for routine edits, Opus for rebuilds or tricky bugs), say which and STOP until Jack replies. If the current one fits, say so and go.
- If the goal is unclear and a wrong guess would cost real rework, ask one focused question. Otherwise start.

## How to change code
- Make targeted edits: touch only the lines and sections the task needs. No full-file rewrites unless truly necessary.
- Don't refactor, rename, or "clean up" things you weren't asked to touch.
- Match the existing style of the file.
- Simplest thing that works. No new dependencies without saying why.

## Checking your work
- Define "done" before building, then verify it: run it, load the page, test the form, check mobile width.
- Never say something works unless you checked it. If you couldn't check, say so.

## Client work
- Read the client repo's CLAUDE.md first. It has the business, brand, stack, and scope.
- Stay inside the written scope. Flag anything extra as a change request instead of building it.
- Fake or sample data only in demos. Never real customer data or Jack's family financial data.
- Never commit API keys, tokens, or .env files. One Claude API key per client, stored in their env settings.
- Any feature that sends texts must pass the sms-compliance skill.

## Talking to Jack
- Plain language, short. Explain a technical term only when it affects a decision.
- When there's a tradeoff, give a clear recommendation.
- Push back on weak ideas directly and say what it would cost.
- When done: what changed, how to check it, what's still open.
- Push finished work to main unless told otherwise.
