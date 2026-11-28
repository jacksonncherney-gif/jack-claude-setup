# jack-claude-setup

My Claude Code setup as a plugin: core build rules, client onboarding, handoff docs, SMS compliance checks.

## What's in it
- `rules/core.md`: rules loaded at the start of every session (through the SessionStart hook)
- `skills/new-client`: sets up a client repo from the template
- `skills/client-handoff`: writes HANDOFF.md for the client + notes for me
- `skills/sms-compliance`: A2P 10DLC checklist before anything sends texts
- `templates/home-services/`: starter CLAUDE.md + `.claude/settings.json` for client repos

## Install on a computer (once)
```
/plugin marketplace add jacksonncherney-gif/jack-claude-setup
/plugin install jack-claude-setup@jack-setup
/plugin install superpowers@claude-plugins-official
/plugin install frontend-design@claude-plugins-official
```

## Client repos
Cloud sessions (phone/web Code tab) can't load plugins. So every client repo gets its own copy of the rules at `.claude/core-rules.md`, linked from its CLAUDE.md with `@.claude/core-rules.md`. That works everywhere. The `.claude/settings.json` plugin entries still help on the PC.

Start a client repo by copying `templates/home-services/` (or ask Claude to "set up a new client from my jack-claude-setup template").

## Updating
1. Edit `rules/core.md` here and push.
2. Copy it into `templates/home-services/.claude/core-rules.md`.
3. Copy it into each active client repo's `.claude/core-rules.md` (ask Claude to do this in one pass).
4. On the PC, run `/plugin marketplace update jack-setup`.

## Credits
`rules/core.md` merges my own rules with the Karpathy-inspired guidelines from [forrestchang/andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) (MIT).
