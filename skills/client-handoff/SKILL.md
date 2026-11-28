---
name: client-handoff
description: Write handoff docs for a finished client build. Use when Jack says a client build is done, ready to deliver, or asks for handoff docs or a maintenance guide.
---

# Client handoff

Write `HANDOFF.md` in the client repo, in plain language a business owner can follow:

1. **What you got.** One line per deliverable (site URL, automations, agent).
2. **How it works.** One short paragraph per automation: what triggers it, what it does, who gets alerted.
3. **Accounts and costs.** Every service involved (hosting, n8n, Twilio, CRM, Claude API), who owns the account, and the monthly cost or usage-based billing. Never include passwords or keys.
4. **If something breaks.** Top 3 likely failures and what to check first. Who to contact (Jack + monthly plan).
5. **What's not included.** Scope boundaries from the quote.

Then write a short internal `NOTES.md` section for Jack: where things live, env variable names (not values), known quirks, and what to check during monthly maintenance.

Finish by offering the monthly plan line Jack can paste into his delivery message.
