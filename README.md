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
Every client repo gets `templates/home-services/.claude/settings.json`. Any Claude Code session opened on that repo (phone, web, PC) then offers to load this setup automatically. Run the `new-client` skill to do it for you.

## Updating
Edit, bump `version` in `.claude-plugin/plugin.json`, push. Then run `/plugin marketplace update jack-setup` where it's installed.

## Credits
`rules/core.md` merges my own rules with the Karpathy-inspired guidelines from [forrestchang/andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) (MIT).
