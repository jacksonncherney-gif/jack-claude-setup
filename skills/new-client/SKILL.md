---
name: new-client
description: Set up a new client repo from Jack's home-services template. Use when Jack says he signed a new client, is starting a client build, or asks to set up a client project.
---

# New client setup

1. Ask Jack for anything missing (one message, all at once):
   - Business name, trade (HVAC / plumbing / electrical / other), city or service area
   - Phone number, booking method, hours
   - Packages bought: Website, Lead Machine, AI Front Desk, Fix-It
   - Brand colors / logo if they have them
   - Will it send texts? (If yes, SMS compliance applies)
2. Copy `templates/home-services/` into the client repo root, including `.claude/settings.json` and `.claude/core-rules.md`. Copy the latest `rules/core.md` over `.claude/core-rules.md` so the client repo has the current rules. (Cloud sessions can't load plugins, so the rules have to live in each repo.)
3. Fill in every `{{PLACEHOLDER}}` in the client `CLAUDE.md`. Delete sections for packages they didn't buy.
4. Create `.gitignore` with `.env*` and `node_modules/`.
5. Commit: "Client setup: <business name>".
6. Report back: what was filled in, what's still a placeholder, and the first build step.
