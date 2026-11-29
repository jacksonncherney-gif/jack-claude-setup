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
2. Copy everything in `templates/home-services/` into the client repo root, including the hidden `.claude/` folder (settings + the push-to-main guard) and `.gitignore`. Core rules come from this plugin, so don't copy them into the repo.
3. Fill in every `{{PLACEHOLDER}}` in the client `CLAUDE.md`. Delete sections for packages they didn't buy.
4. Run `npm install` (sets up the site check).
5. Commit: "Client setup: <business name>".
6. Report back: what was filled in, what's still a placeholder, and the first build step.
