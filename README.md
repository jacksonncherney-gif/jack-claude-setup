# jack-claude-setup

My Claude Code setup as a plugin: core build rules, safety guards, a site check, client onboarding, handoff docs, SMS compliance checks.

## What's in it
- `rules/core.md`: rules loaded at the start of every session (through the SessionStart hook)
- `guards/guard.mjs`: safety guard for every project (see Guards below)
- `skills/new-client`: sets up a client repo from the template
- `skills/client-handoff`: writes HANDOFF.md for the client + notes for me
- `skills/sms-compliance`: A2P 10DLC / TCPA checklist before anything sends texts
- `skills/home-services-design`: design rules, process, and critique checklist for client sites
- `skills/site-verify`: runs the scripted site check
- `skills/systematic-debugging`, `skills/verification-before-completion`: copied from superpowers (see THIRD_PARTY_NOTICES.md)
- `templates/home-services/`: starter for client repos: CLAUDE.md, `.claude/settings.json`, the push-to-main guard, `tools/site-verify.mjs`, `package.json`, `.gitignore`

## Install on a computer (once)
```
/plugin marketplace add jacksonncherney-gif/jack-claude-setup
/plugin install jack-claude-setup@jack-setup
/plugin marketplace add pbakaus/impeccable
/plugin install impeccable@impeccable
```
Then turn impeccable off for all projects (client repos turn it back on in their own settings) and add the Guards block below to `~/.claude/settings.json`.

## Guards
`~/.claude/settings.json` needs this (the hook runs the copy of this repo that the SessionStart hook keeps up to date):
```json
"permissions": {
  "deny": ["Read(**/.env)", "Read(**/.env.*)", "Read(**/.dev.vars)", "Read(**/*serviceAccount*.json)", "Read(**/*service-account*.json)", "Read(**/*firebase-adminsdk*.json)", "Bash(firebase firestore:delete *)", "Bash(npx firebase firestore:delete *)"]
},
"hooks": {
  "PreToolUse": [{ "matcher": "Bash|PowerShell", "hooks": [{ "type": "command", "shell": "bash", "command": "node \"$HOME/.claude/plugins/marketplaces/jack-setup/guards/guard.mjs\"", "timeout": 10 }] }]
},
"enabledPlugins": { "impeccable@impeccable": false }
```
- `guard.mjs` refuses Firestore deletes. It asks first before force-push, `--no-verify`, `git reset --hard`, `git clean -f`, discarding all changes, deleting stashes or branches with -D, recursive deletes (except node_modules, dist, build, temp folders), `firebase deploy`, `wrangler deploy` and `gh repo delete`.
- `templates/home-services/.claude/hooks/protect-main.mjs` lives in each repo. `ask` mode (client repos): Jack approves every push to main. `deny` mode (shared repos like the commission tracker): pushes to main are refused; use a PR. `gh pr merge` always asks.
- Limits: these are guardrails, not walls. They read the command text, so a script Claude writes could still do the thing. The rules tell Claude not to work around them. Native Windows has no sandbox. Test after Claude Code updates: ask Claude to `git push origin main` in a client repo and check you get asked.
- Tests: `node tests/guards.test.mjs`.

## Client repos
All work runs locally on the PC (directly or through Remote Control), where this plugin loads the core rules into every session. Cloud sessions don't load plugins from a repo's settings, so they won't have these rules; the repo's own CLAUDE.md and its `.claude/settings.json` hooks still apply.

Start a client repo with the `new-client` skill. Older client repos: run the `site-verify` skill to add the check, and copy `.claude/` from the template.

## Updating
- **Rules (`rules/core.md`) and guards (`guards/`):** edit and push. The SessionStart hook pulls this repo at the start of every session, so no update step is needed.
- **Skills, plugin hooks, plugin.json:** bump `version`, push, then on the PC: pull `~/.claude/plugins/marketplaces/jack-setup` and click Update in Settings → Plugins (or remove and reinstall).
- **Template changes:** bump "Template version" in `templates/home-services/CLAUDE.md`. Client repos show which version they started from.

## Credits
`rules/core.md` merges my own rules with the Karpathy-inspired guidelines from [forrestchang/andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) (MIT). Two debugging/verification skills come from [obra/superpowers](https://github.com/obra/superpowers) (MIT).
