---
name: site-verify
description: Run the scripted site check on a client or demo site (screenshots at 390px and 1440px, page errors, links, call buttons, sticky call bar, form test-submit, SMS opt-in, page weight). Use before saying a client site change is done, before pushing, on a preview link, or to add the check to an older client repo that lacks tools/site-verify.mjs.
---

# Site verify

1. If the repo has no `tools/site-verify.mjs`: copy `tools/site-verify.mjs`, `package.json` and `.gitignore` entries (`verify-output/`, `node_modules/`) from this plugin's `templates/home-services/`, then `npm install`. Playwright 1.65.1 reuses the browser already on Jack's PC.
2. Run `npm run verify` (serves `public/` locally). For a preview or live link: `npm run verify -- <url>`. Before launch add `--live`, which fails a form with no endpoint.
3. Read every FAIL and WARN. Fix FAILs before pushing. Explain any WARN you leave, in plain words.
4. Open `verify-output/home-390.png` and `home-1440.png` and do the design critique from rule 4. The script can't judge looks.
5. Report the summary line ("0 fail, 1 warn") and what you checked by hand.

Form submits are intercepted, so nothing reaches n8n, HubSpot or Twilio. To test the real Lead Machine flow, use a fake lead on a preview link and check it arrives, then delete it from the CRM.

## Gotchas
- A form is only test-submitted if it has a phone or email field. Multi-step widgets (like an estimate tool) are skipped.
- Links are checked one level deep from the home page. External links aren't checked.
- Page weight is measured from a local server, so it shows size, not real phone speed.
