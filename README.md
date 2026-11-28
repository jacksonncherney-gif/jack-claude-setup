# jack-claude-setup

My Claude Code setup as a plugin: core build rules, client onboarding, handoff docs, SMS compliance checks.

## What's in it
- `rules/core.md`: rules loaded at the start of every session (through the SessionStart hook)
- `skills/new-client`: sets up a client repo from the template
- `skills/client-handoff`: writes HANDOFF.md for the client + notes for me
- `skills/sms-compliance`: A2P 10DLC checklist before anything sends texts
- `skills/home-services-design`: design rules, process, and critique checklist for client sites
- `templates/home-services/`: starter CLAUDE.md + `.claude/settings.json` for client repos

## Install on a computer (once)
```
/plugin marketplace add jacksonncherney-gif/jack-claude-setup
/plugin install jack-claude-setup@jack-setup
/plugin install superpowers@claude-plugins-official
/plugin install frontend-design@claude-plugins-official
```

## Client repos
All work runs locally on the PC (directly or through Remote Control), where this plugin loads the core rules into every session. Client repos don't carry their own copy. Cloud sessions can't load plugins, so they won't have these rules.

Start a client repo with the `new-client` skill.

## Updating
- **Rules (`rules/core.md`):** edit and push. The SessionStart hook pulls this repo at the start of every session and loads the newest rules, so no update step is needed (works through Remote Control too).
- **Skills, hooks, plugin.json:** bump `version`, push, then on the PC: pull `~/.claude/plugins/marketplaces/jack-setup` and click Update in Settings → Plugins (or remove and reinstall).

## Credits
`rules/core.md` merges my own rules with the Karpathy-inspired guidelines from [forrestchang/andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) (MIT).
