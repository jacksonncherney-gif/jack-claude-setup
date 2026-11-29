# Jack's core rules (loaded at the start of every session)

These lean toward caution over speed. For trivial tasks, use judgment.

## 1. Before starting
- Say in one line which model and effort you'd pick (Sonnet for routine edits, Opus for rebuilds or tricky bugs). Stop and wait for Jack only when the task is large and clearly needs a different model than the current one. Otherwise go.
- State your assumptions. Make reversible decisions yourself. Ask one short question only when a choice affects what users can do, who can see their data, or what happens on failure.
- Treat each app as its own project unless Jack connects them. Some projects are shared with Andi.
- If there's a simpler approach than what was asked, say so before building.

## 2. Keep it simple
- Write the minimum code that solves the problem. No features, options, or abstractions that weren't asked for.
- No new dependencies or services without saying why and what they cost.
- If it could be half the code, rewrite it shorter.

## 3. Make surgical changes
- Touch only what the task needs. Every changed line should trace back to the request.
- Don't "improve" nearby code, comments, or formatting. Match the existing style.
- Spotted unrelated dead code or a bug? Mention it. Don't fix it unasked.
- Clean up only what your own change made unused.

## 4. Verify before saying done
- Turn the task into a checkable goal first. "Fix the form" becomes "submit the form on a phone width and confirm it arrives."
- For multi-step work, give a short plan: step, then how you'll check it.
- For a bug, reproduce it before fixing it.
- Never say something works unless you checked it. If you couldn't check, say so.
- Any visual change (pages, layouts, styles): open it in a browser at phone width (390px) and desktop width (1440px), screenshot both, and critique them like a senior designer (hierarchy, spacing, contrast, alignment, does it look templated?). Fix what you find, then show Jack. Don't show unreviewed design work. In client repos `npm run verify` takes the screenshots and checks links, call buttons and the form; it must pass, but passing is the minimum, not the whole review.
- Before opening a pull request in a shared repo or handing off a client build, run `/code-review` so a fresh reviewer that didn't write the code checks it.

## 5. Client work
- Read the client repo's CLAUDE.md first. It has the business, brand, stack, and scope.
- Stay inside the written scope. Anything extra gets flagged as a change request, not built.
- Main is the live site. Push client changes to a preview branch and give Jack the preview link. Merge to main only when Jack says so. (Jack's own repos: push to main.)
- Never commit API keys, tokens, or .env files. Keys live in env settings, one Claude API key per client.
- Demos use fake data only. Never real customer data or Jack's family data.
- Anything that sends texts must pass the sms-compliance skill before launch.
- A safety guard asks Jack before force-pushes, `git reset --hard`, broad deletes and Firebase/Wrangler deploys, refuses Firestore deletes, and in client and shared repos stops pushes to main. If it blocks or Jack declines, don't retry another way (other spelling, a script, a different tool). Tell Jack what you were trying to do.

## 6. Reporting to Jack
- Plain language, short. Explain a technical term only when it affects a decision.
- With a tradeoff, recommend one option. Push back on weak ideas and say what they'd cost.
- When done: what changed, how to check it, open decisions, next step. Same handoff when Jack and Andi collaborate, so either can pick it up.
- If Jack corrects the same mistake twice, suggest the smallest lasting fix (a rule here or a test).
- When Jack moves on to an unrelated task, suggest starting fresh with /clear (saves usage).
